const admin = require('firebase-admin');
const fs = require('fs');

const serviceAccountKeyPath = 'C:/Users/SALOM/sakhovat_app/backend/functions/serviceAccountKey.json';
const serviceAccount = require(serviceAccountKeyPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'sakhovat-12345.appspot.com'
});

async function upload() {
  try {
    const bucket = admin.storage().bucket();
    const file = bucket.file('categories/vitamins_custom_' + Date.now() + '.jpg');
    
    console.log('Uploading file...');
    await bucket.upload('c:/Users/SALOM/.gemini/antigravity/brain/2607704b-f389-4209-990c-d63543759d2d/uploaded_media_1772740595567.img', {
      destination: file,
      metadata: { contentType: 'image/jpeg' }
    });
    
    console.log('Making public...');
    await file.makePublic();
    const url = file.publicUrl();
    console.log('Media URL:', url);
    
    console.log('Updating Firestore...');
    const db = admin.firestore();
    const snapshot = await db.collection('categories').where('name', '==', 'Витамины и БАДы').get();
    
    if (snapshot.empty) {
      console.log('Category not found');
      process.exit(1);
    }
    
    await snapshot.docs[0].ref.update({ imageUrl: url });
    console.log('Successfully updated Firestore category with exact custom URL');
    
  } catch (e) {
    console.error('Fatal Error:', e);
  }
  process.exit(0);
}

upload();
