import admin from '../config/firebase.js';

export const firebaseInfo = async (req, res) => {
  const { email } = req.query || {};
  const info = {
    projectId: admin?.app?.().options?.projectId || null,
    authAvailable: false,
    testResult: null,
  };

  try {
    // Try a harmless lookup if an email was supplied (or use a made-up address)
    if (email) {
      try {
        const user = await admin.auth().getUserByEmail(email);
        info.authAvailable = true;
        info.testResult = { found: true, uid: user.uid, email: user.email };
      } catch (err) {
        // Return the error code and message for diagnosis
        info.authAvailable = err.code !== 'auth/not-found';
        info.testResult = { found: false, code: err.code, message: err.message };
      }
    } else {
      // If no email provided, do a minimal check to see if auth service responds
      try {
        // listUsers with maxResults=1 is harmless and shows whether API responds
        const list = await admin.auth().listUsers(1);
        info.authAvailable = true;
        info.testResult = { usersReturned: list.users.length };
      } catch (err) {
        info.authAvailable = false;
        info.testResult = { code: err.code, message: err.message };
      }
    }

    return res.json(info);
  } catch (error) {
    console.error('firebaseInfo error', error);
    return res.status(500).json({ message: 'Unable to query Firebase', error: String(error) });
  }
};
