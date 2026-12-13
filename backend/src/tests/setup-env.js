jest.setTimeout(30000);

require('dotenv').config({
  path: require('path').resolve(__dirname, '../../.env')
});

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret';

// Remove stray spaces and quotes around the value
const testUri = (process.env.MONGO_URI_TEST || '').trim().replace(/^["']|["']$/g, '');

if (!testUri) {
  throw new Error(
    'MONGO_URI_TEST is not set in .env (example: mongodb://127.0.0.1:27017/school_management_test)'
  );
}

// Safety: never run the tests against a real database
const dbName = testUri.split('?')[0].replace(/\/+$/, '').split('/').pop();
if (!dbName.endsWith('_test')) {
  throw new Error(
    `Refusing to run: the database name in MONGO_URI_TEST must end with "_test". Detected: "${dbName}"`
  );
}

process.env.MONGO_URI = testUri; // the app's connectDB() will now use the test database