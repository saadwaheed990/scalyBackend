import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

const envRaw = process.env.FIREBASE_SERVICE_ACCOUNT || '';
const googleCredsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || '';

let serviceAccount = null;

if (envRaw) {
  try {
    serviceAccount = JSON.parse(envRaw);
  } catch (err) {
    console.warn('FIREBASE_SERVICE_ACCOUNT provided but failed to parse JSON:', err.message);
  }
}

// If a GOOGLE_APPLICATION_CREDENTIALS env var is set, prefer ADC (application default credentials)
const hasGoogleCredsEnv = Boolean(googleCredsPath);

// If no inline JSON and a path was provided, try to read the file
if (!serviceAccount && googleCredsPath) {
  try {
    const raw = fs.readFileSync(path.resolve(googleCredsPath), 'utf8');
    serviceAccount = JSON.parse(raw);
  } catch (err) {
    console.warn('Could not read/parse GOOGLE_APPLICATION_CREDENTIALS file:', err.message);
  }
}

// As a convenience for local development: look for serviceAccount.json in the project root
if (!serviceAccount) {
  const localPath = path.resolve(process.cwd(), 'serviceAccount.json');
  if (fs.existsSync(localPath)) {
    try {
      const raw = fs.readFileSync(localPath, 'utf8');
      serviceAccount = JSON.parse(raw);
    } catch (err) {
      console.warn('Found serviceAccount.json but failed to parse:', err.message);
    }
  }
}

if (serviceAccount) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: serviceAccount.project_id || undefined,
  });
  console.log('Firebase initialized with service account projectId=', serviceAccount.project_id);
} else if (hasGoogleCredsEnv) {
  // If GOOGLE_APPLICATION_CREDENTIALS is set but we couldn't read it above, fall back to applicationDefault
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
  console.log('Firebase initialized using applicationDefault credentials');
} else {
  throw new Error(
    'Firebase credentials not found. Set FIREBASE_SERVICE_ACCOUNT (JSON), set GOOGLE_APPLICATION_CREDENTIALS to the file path, or place serviceAccount.json in the project root',
  );
}

console.log('Firebase app options:', admin.app().options);

export default admin;
