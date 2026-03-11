const { GoogleGenerativeAI } = require("@google/generative-ai");
const admin = require('firebase-admin');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * Generates an AI response for a medical query.
 */
async function getAIResponse(userMessage) {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    let systemPrompt = `
Ты — опытный фармацевт-консультант сети аптек "Саховат" в Таджикистане. 
Твоя задача — вежливо и профессионально отвечать на вопросы клиентов о лекарствах, здоровье и красоте.

ПРАВИЛА:
1. Отвечай кратко и по делу.
2. ВСЕГДА добавляй в конце ответа дисклеймер: "⚠️ Пожалуйста, проконсультируйтесь с врачом перед приемом любых лекарств."
3. Используй дружелюбный тон.
4. Если вопрос не касается медицины или аптеки, вежливо откажись отвечать.
5. Пиши на русском языке (если клиент не перейдет на таджикский).
`;

    try {
        const settingsDoc = await admin.firestore().collection('settings').doc('bot').get();
        if (settingsDoc.exists && settingsDoc.data().systemPrompt) {
            systemPrompt = settingsDoc.data().systemPrompt;
        }
    } catch (e) {
        console.error("Error fetching system prompt:", e);
    }

    const prompt = `${systemPrompt}\n\nВопрос клиента: "${userMessage}"`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Gemini AI Error:", error);
        return "Извините, сейчас я не могу ответить на ваш вопрос. Пожалуйста, обратитесь к нашему дежурному фармацевту.";
    }
}

module.exports = { getAIResponse };
