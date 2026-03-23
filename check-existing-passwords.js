const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'urmila@123',
    database: 'evaluation_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function checkExistingPasswords() {
    console.log('🔍 Checking Existing Password Hashes...');
    
    try {
        // Check all users with password hashes
        const [users] = await pool.execute(`
            SELECT id, username, password_hash, role 
            FROM users 
            WHERE password_hash IS NOT NULL
            LIMIT 5
        `);
        
        console.log('📋 Users with Password Hashes:');
        users.forEach(user => {
            console.log(`   ID: ${user.id}, Username: ${user.username}, Role: ${user.role}`);
            console.log(`   Hash: ${user.password_hash}`);
            console.log(`   Hash Length: ${user.password_hash.length}`);
            console.log(`   Hash Type: ${user.password_hash.startsWith('$2') ? 'Bcrypt' : user.password_hash.length === 64 ? 'SHA256' : 'Other'}`);
            console.log('');
        });
        
        // Check if any user has SHA256 hash
        const sha256Users = users.filter(u => u.password_hash.length === 64 && !u.password_hash.startsWith('$2'));
        console.log(`🔐 SHA256 Users: ${sha256Users.length}`);
        
        // Check if any user has bcrypt hash
        const bcryptUsers = users.filter(u => u.password_hash.startsWith('$2'));
        console.log(`🔐 Bcrypt Users: ${bcryptUsers.length}`);
        
        if (bcryptUsers.length > 0) {
            console.log('\n✅ Server uses Bcrypt for password hashing');
            console.log('🔧 Need to use bcrypt to set student password');
        } else if (sha256Users.length > 0) {
            console.log('\n✅ Server uses SHA256 for password hashing');
            console.log('🔧 Need to use SHA256 to set student password');
        } else {
            console.log('\n❓ Unknown password hashing method');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkExistingPasswords();
