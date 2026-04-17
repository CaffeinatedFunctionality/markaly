let initializeApp: any;
let cert: any;
let getFirestore: any;

if (process.env.NEXT_PHASE === 'phase-production-build') {
  // Mock Firebase Admin for build time
  initializeApp = (options: any) => {
    return {
      getFirestore: () => {
        return {
          collection: () => ({
            doc: () => ({
              set: () => Promise.resolve(),
            }),
          }),
          firestoreService: {
            getDatabase: () => { return {}; },
          },
        };
      },
    };
  };
  cert = () => {};
  getFirestore = (app: any) => {
    return app.getFirestore();
  };
} else {
  const admin = require('firebase-admin');
  initializeApp = admin.initializeApp;
  cert = admin.credential.cert;
  getFirestore = admin.getFirestore;
}

let adminApp: any;

if (!adminApp) {
  // Check if we have service account credentials in environment
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (serviceAccount) {
    const parsed = JSON.parse(serviceAccount);
    adminApp = initializeApp({
      credential: cert(parsed),
    });
  } else {
    // Fallback to default app (works if initialized elsewhere)
    adminApp = initializeApp();
  }
}

export const adminDb = getFirestore(adminApp);