const admin = require('firebase-admin');
const { Bot } = require('grammy');
require('dotenv').config();

// Initialize Firebase Admin for standalone use
if (admin.apps.length === 0) {
    const firebaseConfig = {
        projectId: process.env.FIREBASE_PROJECT_ID || 'sakhovat-app'
    };

    // In Vercel, we need a Service Account JSON to authenticate to Firestore
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        try {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
            firebaseConfig.credential = admin.credential.cert(serviceAccount);
        } catch (e) {
            console.error('[ERROR] Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:', e);
        }
    }

    admin.initializeApp(firebaseConfig);
}

const { searchMedicine, createTicket } = require('./data_service');
const { getAIResponse } = require('./ai_service');

const bot = new Bot(process.env.BOT_TOKEN);

// Firestore session store for Vercel Stateless environment
async function getSessionState(userId) {
    try {
        const doc = await admin.firestore().collection('bot_sessions').doc(String(userId)).get();
        return doc.exists ? doc.data().state : null;
    } catch { return null; }
}
async function setSessionState(userId, state) {
    try {
        await admin.firestore().collection('bot_sessions').doc(String(userId)).set({ state, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    } catch (e) { console.error('Set session error:', e); }
}
async function clearSession(userId) {
    try { await admin.firestore().collection('bot_sessions').doc(String(userId)).delete(); } catch { }
}

const defaultMenu = [
    { text: "🔍 Найти лекарство", action: "search", isActive: true, row: 0 },
    { text: "📍 Адреса аптек", action: "addresses", isActive: true, row: 0 },
    { text: "💊 Акции", action: "promo", isActive: true, row: 1 },
    { text: "👨‍⚕️ Задать вопрос (AI)", action: "ask_ai", isActive: true, row: 1 }
];

// --- DYNAMIC MENU LOGIC ---
let dynamicMenu = [...defaultMenu];
let botTexts = {
    welcome: 'Салом! 🌿 Добро пожаловать в сервис поддержки аптек "Саховат".\n\nЯ — ваш умный помощник на базе Gemini AI. Могу найти лекарства или проконсультировать по здоровью.\n\nЧто вас интересует?',
    addresses: '📍 Мы находимся здесь:\n1. Центральный филиал: ул. Навои, 12\n2. Филиал Юнусабад: кв-л 4, д. 2\n\nРаботаем круглосуточно! 🕒',
    promo: '🎁 Сейчас у нас действуют скидки на витамины -20%!',
    textSearchPrompt: 'Введите название лекарства (например: Парацетамол):',
    textAiPrompt: 'Я слушаю! 🧠 Напишите ваш вопрос, и наш искусственный интеллект-фармацевт ответит вам сразу.\n\n(Если вопрос будет слишком сложным, я передам его человеку).',
    textNotFound: '😔 К сожалению, по вашему запросу ничего не найдено. Попробуйте другое название.',
    textOperatorCalled: '✅ Ваша заявка передана дежурному фармацевту. Он свяжется с вами в чате в ближайшее время.',
    textFallback: 'Извините, сейчас я понимаю только текстовые сообщения. Пожалуйста, напишите ваш вопрос текстом или воспользуйтесь кнопками меню. 📝',
    btnCancel: '❌ Отмена',
    btnOperator: '👨‍⚕️ Позвать оператора'
};

async function refreshMenuButtons() {
    try {
        const doc = await admin.firestore().collection('settings').doc('bot').get();
        if (doc.exists) {
            const data = doc.data();
            if (data.menuButtons && data.menuButtons.length > 0) {
                dynamicMenu = data.menuButtons;
            } else {
                dynamicMenu = [...defaultMenu];
            }
            if (data.welcomeMessage) botTexts.welcome = data.welcomeMessage;
            if (data.addressesMessage) botTexts.addresses = data.addressesMessage;
            if (data.promoMessage) botTexts.promo = data.promoMessage;
            if (data.textSearchPrompt) botTexts.textSearchPrompt = data.textSearchPrompt;
            if (data.textAiPrompt) botTexts.textAiPrompt = data.textAiPrompt;
            if (data.textNotFound) botTexts.textNotFound = data.textNotFound;
            if (data.textOperatorCalled) botTexts.textOperatorCalled = data.textOperatorCalled;
            if (data.textFallback) botTexts.textFallback = data.textFallback;
            if (data.btnCancel) botTexts.btnCancel = data.btnCancel;
            if (data.btnOperator) botTexts.btnOperator = data.btnOperator;
        } else {
            dynamicMenu = [...defaultMenu];
        }
    } catch (e) {
        console.error('Error fetching menu buttons:', e);
    }
}

function getReplyMarkup() {
    const activeButtons = dynamicMenu.filter(b => b.isActive);
    const keyboard = [];

    // Group buttons by row
    [0, 1, 2].forEach(rowIdx => {
        const rowBtns = activeButtons.filter(b => b.row === rowIdx).map(b => ({ text: b.text }));
        if (rowBtns.length > 0) keyboard.push(rowBtns);
    });

    if (keyboard.length === 0) {
        // If ALL buttons are disabled by admin, remove the keyboard entirely
        return { remove_keyboard: true };
    }

    return {
        keyboard: keyboard,
        resize_keyboard: true
    };
}

bot.command('start', async (ctx) => {
    await clearSession(ctx.from.id);
    await refreshMenuButtons();
    ctx.reply(botTexts.welcome, {
        reply_markup: getReplyMarkup()
    });
});

// Dynamic Cancel listener (using filter to run on the configured cancel text)
bot.on('message:text', async (ctx, next) => {
    if (ctx.message.text !== botTexts.btnCancel) return next();
    await clearSession(ctx.from.id);
    await refreshMenuButtons();
    await ctx.reply('Возвращаемся в главное меню.', {
        reply_markup: getReplyMarkup()
    });
});

bot.on('message:text', async (ctx, next) => {
    const userId = ctx.from.id;
    const text = ctx.message.text;
    console.log(`[LOG] Received message from ${ctx.from.username || userId}: ${text}`);
    const state = await getSessionState(userId);

    // Refresh menu and check for system buttons
    await refreshMenuButtons();
    const systemButtons = [botTexts.btnCancel, botTexts.btnOperator];
    const dyNames = dynamicMenu.filter(b => b.isActive).map(b => b.text);

    if (text.startsWith('/') || systemButtons.includes(text)) {
        return await next();
    }

    // CHECK IF BOT IS ACTIVE
    try {
        const botSettingsDoc = await admin.firestore().collection('settings').doc('bot').get();
        const isActive = botSettingsDoc.exists ? (botSettingsDoc.data().isActive ?? true) : true;

        if (!isActive) {
            return await ctx.reply('👷‍♂️ *Технические работы*\n\nВ данный момент бот временно отключен администратором. Пожалуйста, попробуйте позже или обратитесь в наши аптеки лично.', {
                parse_mode: 'Markdown'
            });
        }
    } catch (e) {
        console.error('[ERROR] Failed to check bot status:', e);
    }

    // DYNAMIC ACTION ROUTING
    const triggeredBtn = dynamicMenu.find(b => b.text === text && b.isActive);
    if (triggeredBtn) {
        if (triggeredBtn.action === 'search') {
            await setSessionState(userId, 'searching');
            return await ctx.reply(botTexts.textSearchPrompt);
        }
        if (triggeredBtn.action === 'addresses') {
            return await ctx.reply(botTexts.addresses);
        }
        if (triggeredBtn.action === 'promo') {
            return await ctx.reply(botTexts.promo);
        }
        if (triggeredBtn.action === 'ask_ai') {
            await setSessionState(userId, 'asking');
            return await ctx.reply(botTexts.textAiPrompt, {
                reply_markup: {
                    keyboard: [[{ text: botTexts.btnCancel }]],
                    resize_keyboard: true
                }
            });
        }
    }

    if (state === 'searching') {
        const results = await searchMedicine(text);
        if (results.length > 0) {
            let message = '✅ Вот что я нашел:\n\n';
            results.forEach(res => {
                message += `💊 *${res.name}*\n💰 Цена: ${res.price} сум\n📦 Наличие: ${res.stock > 0 ? 'Есть' : 'Нет'}\n\n`;
            });
            await ctx.reply(message, { parse_mode: 'Markdown' });
        } else {
            await ctx.reply(botTexts.textNotFound);
        }
        await clearSession(userId);
    } else if (state === 'asking') {
        try {
            // Inform the user that AI is thinking
            const thinkingMsg = await ctx.reply('🤖 *Думаю...*', { parse_mode: 'Markdown' });

            // Get AI Response from Gemini
            const aiResponse = await getAIResponse(text);

            // In standalone, editMessageText works differently than via API if not handled carefully
            await ctx.api.editMessageText(ctx.chat.id, thinkingMsg.message_id, aiResponse);

            // Additionally save as ticket
            await createTicket(userId, ctx.from.username, text + `\n\n(AI Hint: ${aiResponse.slice(0, 100)}...)`);

            await ctx.reply('Нужна помощь живого специалиста?', {
                reply_markup: {
                    keyboard: [
                        [{ text: botTexts.btnOperator }],
                        ...getReplyMarkup().keyboard
                    ],
                    resize_keyboard: true
                }
            });
            await clearSession(userId);
        } catch (error) {
            console.error('Gemini error:', error);
            await ctx.reply('⚠️ Ошибка при обработке вопроса ИИ. Попробую переслать ваш вопрос человеку.');
            await createTicket(userId, ctx.from.username, text);
        }
    } else {
        await ctx.reply('Используйте кнопки меню для управления ботом.');
    }
});

// Fallback for non-text messages (Voice, Photos, etc.)
bot.on('message', async (ctx, next) => {
    // Check if it's already a text message (handled above)
    if (ctx.message.text) return await next();

    // If it's voice, photo, etc.
    await refreshMenuButtons();
    await ctx.reply(botTexts.textFallback, {
        reply_markup: getReplyMarkup()
    });
});

// Dynamic Operator listener
bot.on('message:text', async (ctx, next) => {
    // Only catch if it exactly matches the operator string, otherwise pass to next handlers
    if (ctx.message.text !== botTexts.btnOperator) return next();
    
    await ctx.reply(botTexts.textOperatorCalled, {
        reply_markup: getReplyMarkup()
    });
});

// --- REAL-TIME ADMIN REPLIES LISTENER ---
const startTime = admin.firestore.Timestamp.now();

const listenForAdminReplies = () => {
    console.log('[LOG] Starting Admin Replies Listener...');

    // Use collectionGroup to listen to all 'replies' subcollections across all tickets
    admin.firestore().collectionGroup('replies')
        .where('sender', '==', 'admin')
        .where('createdAt', '>', startTime)
        .onSnapshot(snapshot => {
            snapshot.docChanges().forEach(async (change) => {
                if (change.type === 'added') {
                    const replyData = change.doc.data();
                    const ticketRef = change.doc.ref.parent.parent;

                    if (!ticketRef) return;

                    try {
                        const ticketDoc = await ticketRef.get();
                        if (ticketDoc.exists) {
                            const { userId, username } = ticketDoc.data();
                            const replyText = replyData.text;

                            console.log(`[REPLY] Sending admin response to ${username} (${userId}): ${replyText}`);

                            await bot.api.sendMessage(userId, `👨‍⚕️ *Ответ фармацевта:*\n\n${replyText}`, {
                                parse_mode: 'Markdown'
                            });
                        }
                    } catch (err) {
                        console.error('[ERROR] Failed to send admin reply:', err);
                    }
                }
            });
        }, err => {
            console.error('[ERROR] Firestore Listener error:', err);
        });
};

// ----------------------------------------

// If running locally (not in serverless environment)
if (require.main === module) {
    listenForAdminReplies();
    bot.start();
    console.log('Sakhovat Support Bot (Standalone) started...');
}

module.exports = bot;
