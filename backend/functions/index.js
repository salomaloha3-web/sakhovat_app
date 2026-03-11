const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Initialize only if not already initialized
if (admin.apps.length === 0) {
    admin.initializeApp();
}

/**
 * Helper function to send push notifications to all registered admin devices.
 * Reads FCM tokens from `settings/notifications/admin_tokens/{tokenDoc}`
 */
async function notifyAdmins(title, body, data = {}) {
    try {
        const tokensSnapshot = await admin.firestore()
            .collection('settings')
            .doc('notifications')
            .collection('admin_tokens')
            .get();

        if (tokensSnapshot.empty) {
            console.log('No admin device tokens found.');
            return;
        }

        const tokens = [];
        tokensSnapshot.forEach(doc => {
            const tokenData = doc.data();
            if (tokenData && tokenData.token) {
                tokens.push(tokenData.token);
            }
        });

        if (tokens.length === 0) {
            console.log('Admin tokens collection exists but contains no valid tokens.');
            return;
        }

        const payload = {
            notification: {
                title: title,
                body: body,
            },
            data: {
                click_action: 'FLUTTER_NOTIFICATION_CLICK',
                ...data
            }
        };

        const response = await admin.messaging().sendToDevice(tokens, payload);
        console.log(`Successfully sent message to ${response.successCount} devices. Failed: ${response.failureCount}`);
        
        // Clean up invalid tokens
        if (response.failureCount > 0) {
            const failedTokensToRemove = [];
            response.results.forEach((result, index) => {
                const error = result.error;
                if (error) {
                    console.error('Failure error fetching token:', error);
                    // If token is not registered, delete it
                    if (error.code === 'messaging/invalid-registration-token' ||
                        error.code === 'messaging/registration-token-not-registered') {
                        failedTokensToRemove.push(
                            admin.firestore()
                                .collection('settings')
                                .doc('notifications')
                                .collection('admin_tokens')
                                .doc(tokens[index])
                                .delete()
                        );
                    }
                }
            });
            await Promise.all(failedTokensToRemove);
        }
    } catch (error) {
        console.error('Error notifying admins:', error);
    }
}

/**
 * Triggered when a new document is added to the 'orders' collection.
 */
exports.onNewOrder = functions.firestore
    .document('orders/{orderId}')
    .onCreate(async (snap, context) => {
        const orderData = snap.data();
        const orderId = context.params.orderId;
        
        const customerName = orderData.customerName || 'Клиент';
        const totalAmount = orderData.totalAmount || 0;
        
        const title = `🛍️ Новый заказ!`;
        const body = `${customerName} оформил(а) заказ на сумму ${totalAmount} сум.`;
        
        await notifyAdmins(title, body, { type: 'order', orderId: orderId });
    });

/**
 * Triggered when a new document is added to the 'tickets' collection.
 */
exports.onNewTicket = functions.firestore
    .document('tickets/{ticketId}')
    .onCreate(async (snap, context) => {
        const ticketData = snap.data();
        const ticketId = context.params.ticketId;
        
        const username = ticketData.username || 'Пользователь';
        
        const title = `👨‍⚕️ Новое обращение!`;
        const body = `Пользователь ${username} задал вопрос.`;
        
        await notifyAdmins(title, body, { type: 'ticket', ticketId: ticketId });
    });
