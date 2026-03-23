const mysql = require('mysql2/promise');

async function checkStudentBatchAssignments() {
    console.log('🔍 CHECKING STUDENT BATCH ASSIGNMENTS TABLE STRUCTURE...');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'urmila@123',
            database: 'evaluation_system'
        });
        
        // Check table structure
        console.log('📋 Checking table structure...');
        const [structure] = await connection.execute(`DESCRIBE student_batch_assignments`);
        
        console.log('✅ Table structure:');
        structure.forEach(column => {
            console.log(`   ${column.Field} - ${column.Type} - ${column.Null} - ${column.Key}`);
        });
        
        // Check sample data
        console.log('');
        console.log('📊 Checking sample data...');
        const [data] = await connection.execute(`SELECT * FROM student_batch_assignments LIMIT 5`);
        
        console.log('✅ Sample data:');
        data.forEach((row, index) => {
            console.log(`   ${index + 1}.`, row);
        });
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    }
}

checkStudentBatchAssignments();
