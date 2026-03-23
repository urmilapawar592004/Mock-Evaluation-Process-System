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

async function checkStudentId() {
    console.log('🔍 Checking Student ID for "ishu"...');
    
    try {
        const [students] = await pool.execute(`
            SELECT id, username, full_name, email 
            FROM users 
            WHERE username = 'ishu' OR username = 'student1'
        `);
        
        console.log('📋 Found Students:');
        students.forEach(student => {
            console.log(`   ID: ${student.id}, Username: ${student.username}, Name: ${student.full_name}, Email: ${student.email}`);
        });
        
        // Check batch assignments
        const [batchAssignments] = await pool.execute(`
            SELECT sba.*, b.name as batch_name
            FROM student_batch_assignments sba
            JOIN batches b ON sba.batch_id = b.id
            WHERE sba.student_id IN (SELECT id FROM users WHERE username = 'ishu' OR username = 'student1')
        `);
        
        console.log('\n📚 Batch Assignments:');
        batchAssignments.forEach(assignment => {
            console.log(`   Student ID: ${assignment.student_id} → Batch ID: ${assignment.batch_id} (${assignment.batch_name})`);
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkStudentId();
