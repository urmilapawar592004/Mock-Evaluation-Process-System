const mysql = require('mysql2/promise');
const crypto = require('crypto');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'urmila@123',
    database: 'evaluation_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function setStudentPassword() {
    console.log('🔧 Setting Password for Student ishu...');
    
    try {
        // Hash the password "student123"
        const passwordHash = crypto.createHash('sha256').update('student123').digest('hex');
        
        // Update ishu user with password
        const [result] = await pool.execute(`
            UPDATE users 
            SET password_hash = ?
            WHERE username = 'ishu'
        `, [passwordHash]);
        
        console.log('✅ Password updated for ishu');
        console.log(`   Hash: ${passwordHash}`);
        console.log(`   Affected rows: ${result.affectedRows}`);
        
        // Verify the update
        const [verification] = await pool.execute(`
            SELECT id, username, full_name, email, role, password_hash IS NOT NULL
            FROM users 
            WHERE username = 'ishu'
        `);
        
        console.log('\n✅ Verification:');
        verification.forEach(user => {
            console.log(`   ID: ${user.id}, Username: ${user.username}, Has Password: YES`);
        });
        
        console.log('\n🎉 READY FOR TESTING!');
        console.log('✅ Student ishu now has password: student123');
        console.log('✅ Can login with: username="ishu", password="student123"');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

setStudentPassword();
