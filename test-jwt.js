const jwt = require('jsonwebtoken');
require('dotenv').config();

// Test JWT verification
console.log('JWT_SECRET:', process.env.JWT_SECRET);

// Create a test token for admin user
const testPayload = {
    userId: 1,
    username: 'admin',
    role: 'admin',
    fullName: 'System Administrator'
};

const testToken = jwt.sign(testPayload, process.env.JWT_SECRET, { expiresIn: '24h' });
console.log('Test token:', testToken);

// Verify the test token
try {
    const decoded = jwt.verify(testToken, process.env.JWT_SECRET);
    console.log('Token verification successful:', decoded);
} catch (error) {
    console.error('Token verification failed:', error.message);
}
