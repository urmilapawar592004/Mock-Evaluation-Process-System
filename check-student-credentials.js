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

async function checkStudentCredentials() {
    console.log('🔍 Checking Student Credentials...');
    
    try {
        const [students] = await pool.execute(
            'SELECT id, username, full_name, email, role FROM users WHERE role = "student"'
        );
        
        console.log('📋 Found Students:');
        students.forEach(student => {
            console.log(`   - ID: ${student.id}, Username: ${student.username}, Name: ${student.full_name}, Email: ${student.email}`);
        });
        
        if (students.length === 0) {
            console.log('❌ No students found in database');
            console.log('🔧 Need to create student accounts first');
        } else {
            console.log('\n💡 Try logging in with:');
            console.log(`   Username: ${students[0].username}`);
            console.log(`   Password: student123 (default)`);
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkStudentCredentials();
