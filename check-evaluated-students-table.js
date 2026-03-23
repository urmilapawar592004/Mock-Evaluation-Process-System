const mysql = require('mysql2/promise');

async function checkEvaluatedStudentsTable() {
    console.log('🔍 CHECKING EVALUATED_STUDENTS TABLE...');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'urmila@123',
            database: 'evaluation_system'
        });
        
        // Check if table exists
        const [tables] = await connection.execute(`
            SHOW TABLES LIKE '%evaluated%'
        `);
        
        console.log('📋 Tables with "evaluated" in name:');
        tables.forEach(table => {
            console.log(`   - ${Object.values(table)[0]}`);
        });
        
        // Check specifically for evaluated_students table
        const [tableExists] = await connection.execute(`
            SHOW TABLES LIKE 'evaluated_students'
        `);
        
        if (tableExists.length > 0) {
            console.log('✅ evaluated_students table exists');
            
            // Check table structure
            const [structure] = await connection.execute(`
                DESCRIBE evaluated_students
            `);
            
            console.log('📋 Table structure:');
            structure.forEach(column => {
                console.log(`   ${column.Field} - ${column.Type} - ${column.Null ? 'NULL' : 'NOT NULL'} - ${column.Key}`);
            });
            
            // Check sample data
            const [sampleData] = await connection.execute(`
                SELECT COUNT(*) as count FROM evaluated_students
            `);
            
            console.log('📊 Records in evaluated_students table:', sampleData[0].count);
            
            if (sampleData[0].count > 0) {
                console.log('\n📝 Sample data from evaluated_students table:');
                const [sampleRecords] = await connection.execute(`
                    SELECT * FROM evaluated_students LIMIT 5
                `);
                
                sampleRecords.forEach((record, index) => {
                    console.log(`${index + 1}. ID: ${record.id}`);
                    console.log(`   Student ID: ${record.student_id}`);
                    console.log(`   Evaluator ID: ${record.evaluator_id}`);
                    console.log(`   Technology ID: ${record.technology_id}`);
                    console.log(`   Batch ID: ${record.batch_id}`);
                    console.log(`   Score: ${record.score}`);
                    console.log(`   Feedback: ${record.feedback ? record.feedback.substring(0, 50) + '...' : 'No feedback'}`);
                    console.log(`   Status: ${record.status}`);
                    console.log(`   Date: ${record.evaluation_date || record.created_at}`);
                });
            }
            
        } else {
            console.log('❌ evaluated_students table does NOT exist');
            console.log('💡 You need to create this table first');
            
            // Check if evaluated_student table exists (singular)
            const [singularTableExists] = await connection.execute(`
                SHOW TABLES LIKE 'evaluated_student'
            `);
            
            if (singularTableExists.length > 0) {
                console.log('✅ evaluated_student table exists (singular)');
                console.log('💡 We can use this table instead');
            }
        }
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    }
}

checkEvaluatedStudentsTable();
