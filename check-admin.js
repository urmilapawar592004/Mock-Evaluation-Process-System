const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'urmila@123',
    database: process.env.DB_NAME || 'evaluation_system'
};

async function checkAdminUsers() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database');
        
        const [users] = await connection.execute('SELECT id, username, full_name, role, is_active FROM users WHERE role = "admin"');
        console.log('Admin users:', JSON.stringify(users, null, 2));
        
        // Check all users
        const [allUsers] = await connection.execute('SELECT id, username, full_name, role, is_active FROM users');
        console.log('All users:', JSON.stringify(allUsers, null, 2));
        
        await connection.end();
    } catch (error) {
        console.error('Database error:', error.message);
    }
}

checkAdminUsers();
