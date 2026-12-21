// Public web config (safe to ship). Security comes from firestore.rules, not from hiding this.
window.FIREBASE_CONFIG={
  apiKey:"AIzaSyAZIsedAwPdjUhZph_8R3of_kz2qJcHZ9Y",
  authDomain:"globo-ng.firebaseapp.com",
  projectId:"globo-ng",
  storageBucket:"globo-ng.firebasestorage.app",
  messagingSenderId:"549291103687",
  appId:"1:549291103687:web:697bc3f38a44c9b27d75e2"
};
// CHANGE THIS to the Google email that approves listings. Also change it in firestore.rules.
window.ADMIN_EMAILS=['PUT_ADMIN_GMAIL_HERE@gmail.com'];
window.SHOW_SAMPLES=true; // set false once you have real listings
