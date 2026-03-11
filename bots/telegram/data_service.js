const admin = require('firebase-admin');
const getDb = () => admin.firestore();

/**
 * Syncs products from 1C to Firestore.
 */
async function syncProductsFrom1C(products) {
    const batch = getDb().batch();

    products.forEach(product => {
        const productRef = getDb().collection('products').doc(product.id || product.name);
        batch.set(productRef, {
            name: product.name,
            nameLowercase: product.name.toLowerCase(),
            price: product.price,
            stock: product.stock,
            pharmacyId: product.pharmacyId || 'main',
            lastSync: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
    });

    await batch.commit();
    console.log(`Synced ${products.length} products to Firestore.`);
}

/**
 * Searches for a medicine by name in Firestore.
 */
async function searchMedicine(query) {
    const term = query.toLowerCase();
    const snapshot = await getDb().collection('products')
        .where('nameLowercase', '>=', term)
        .where('nameLowercase', '<=', term + '\uf8ff')
        .limit(5)
        .get();

    if (snapshot.empty) return [];

    return snapshot.docs.map(doc => doc.data());
}

/**
 * Creates a support ticket from a customer question.
 */
async function createTicket(userId, username, question) {
    const ticketRef = getDb().collection('tickets').doc();
    const ticketData = {
        id: ticketRef.id,
        userId: userId,
        username: username || 'Anonymous',
        question: question,
        status: 'open',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    await ticketRef.set(ticketData);
    return ticketRef.id;
}

module.exports = { syncProductsFrom1C, searchMedicine, createTicket };
