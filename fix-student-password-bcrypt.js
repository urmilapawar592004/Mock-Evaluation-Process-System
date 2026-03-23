const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'urmila@123',
    database: 'evaluation_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function fixStudentPasswordBcrypt() {
    console.log('🔧 Fixing Student Password with Bcrypt...');
    
    try {
        // Hash password using bcrypt (same as server)
        const saltRounds = 10;
        const plainPassword = 'student123';
        const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
        
        console.log('🔐 Plain Password:', plainPassword);
        console.log('🔐 Bcrypt Hash:', hashedPassword);
        
        // Update ishu user with bcrypt hash
        const [updateResult] = await pool.execute(`
            UPDATE users 
            SET password_hash = ?
            WHERE username = 'ishu'
        `, [hashedPassword]);
        
        console.log('✅ Updated password with bcrypt hash');
        console.log(`   Affected rows: ${updateResult.affectedRows}`);
        
        // Test the new password
        const [users] = await pool.execute(`
            SELECT id, username, password_hash 
            FROM users 
            WHERE username = 'ishu'
        `);
        
        if (users.length > 0) {
            console.log('\n🧪 Testing Bcrypt Password...');
            const isValid = await bcrypt.compare(plainPassword, users[0].password_hash);
            console.log(`✅ Password Verification: ${isValid ? 'SUCCESS' : 'FAILED'}`);
            
            if (isValid) {
                console.log('\n🎉 STUDENT LOGIN READY!');
                console.log('✅ Username: ishu');
                console.log('✅ Password: student123');
                console.log('✅ Hashing Method: Bcrypt (matching server)');
                console.log('✅ Ready for API testing');
            }
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

fixStudentPasswordBcrypt();
