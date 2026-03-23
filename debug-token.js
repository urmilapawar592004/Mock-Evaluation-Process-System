const jwt = require('jsonwebtoken');
require('dotenv').config();

// Simulate checking a token from localStorage
// This would be the token stored in the browser
const sampleToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInVzZXJuYW1lIjoiYWRtaW4iLCJyb2xlIjoiYWRtaW4iLCJmdWxsTmFtZSI6IlN5c3RlbSBBZG1pbmlzdHJhdG9yIiwiaWF0IjoxNzczMjA5NjI4LCJleHAiOjE3NzMyOTYwMjh9.EV0dFVPtj44WdAvl0iY2PqnRLPdrilgfcPz2u4gEC_Y';

console.log('Testing token verification...');

try {
    const decoded = jwt.verify(sampleToken, process.env.JWT_SECRET);
    console.log('Token is valid:', decoded);
    console.log('User role:', decoded.role);
    console.log('Is admin?', decoded.role === 'admin');
} catch (error) {
    console.error('Token verification failed:', error.message);
    console.error('Error name:', error.name);
}
