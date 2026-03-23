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

async function verifyStudentCredentials() {
    console.log('🔍 Verifying Student Credentials...');
    
    try {
        // Check student ishu specifically
        const [students] = await pool.execute(`
            SELECT id, username, full_name, email, role 
            FROM users 
            WHERE username = 'ishu'
        `);
        
        console.log('📋 Found ishu records:');
        students.forEach(student => {
            console.log(`   ID: ${student.id}, Username: ${student.username}, Password: ${student.password}, Role: ${student.role}`);
        });
        
        if (students.length === 0) {
            console.log('❌ Student ishu not found');
        } else {
            console.log('\n💡 Try these credentials for ishu:');
            students.forEach(student => {
                console.log(`   Username: ${student.username}, Password: ${student.password}`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

verifyStudentCredentials();
