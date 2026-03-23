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

async function checkStudentPasswordHash() {
    console.log('🔍 Checking Student Password Hash...');
    
    try {
        // Check ishu user in database
        const [students] = await pool.execute(`
            SELECT id, username, full_name, email, password_hash, role 
            FROM users 
            WHERE username = 'ishu'
        `);
        
        console.log('📋 ishu User Data:');
        students.forEach(student => {
            console.log(`   ID: ${student.id}`);
            console.log(`   Username: ${student.username}`);
            console.log(`   Name: ${student.full_name}`);
            console.log(`   Email: ${student.email}`);
            console.log(`   Role: ${student.role}`);
            console.log(`   Has Password Hash: ${student.password_hash ? 'YES' : 'NO'}`);
            console.log(`   Password Hash: ${student.password_hash}`);
        });
        
        // Test password hash generation
        const testPassword = 'student123';
        const testHash = crypto.createHash('sha256').update(testPassword).digest('hex');
        console.log(`\n🔐 Test Password: ${testPassword}`);
        console.log(`🔐 Test Hash: ${testHash}`);
        console.log(`🔐 Stored Hash: ${students[0]?.password_hash}`);
        console.log(`🔐 Hashes Match: ${testHash === students[0]?.password_hash ? 'YES' : 'NO'}`);
        
        // If hash doesn't match, update it
        if (students[0] && testHash !== students[0].password_hash) {
            console.log('\n🔧 Updating password hash...');
            const [updateResult] = await pool.execute(`
                UPDATE users 
                SET password_hash = ?
                WHERE username = 'ishu'
            `, [testHash]);
            
            console.log(`✅ Updated ${updateResult.affectedRows} rows`);
            
            // Verify update
            const [verifyResult] = await pool.execute(`
                SELECT password_hash FROM users WHERE username = 'ishu'
            `);
            console.log(`🔐 New Stored Hash: ${verifyResult[0]?.password_hash}`);
            console.log(`🔐 Hashes Now Match: ${testHash === verifyResult[0]?.password_hash ? 'YES' : 'NO'}`);
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkStudentPasswordHash();
