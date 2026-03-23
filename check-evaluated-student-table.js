const mysql = require('mysql2/promise');

async function checkEvaluatedStudentTable() {
    console.log('🔍 CHECKING EVALUATED_STUDENT TABLE...');
    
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
        
        // Check specifically for evaluated_student table
        const [tableExists] = await connection.execute(`
            SHOW TABLES LIKE 'evaluated_student'
        `);
        
        if (tableExists.length > 0) {
            console.log('✅ evaluated_student table exists');
            
            // Check table structure
            const [structure] = await connection.execute(`
                DESCRIBE evaluated_student
            `);
            
            console.log('📋 Table structure:');
            structure.forEach(column => {
                console.log(`   ${column.Field} - ${column.Type} - ${column.Null ? 'NULL' : 'NOT NULL'} - ${column.Key}`);
            });
            
            // Check sample data
            const [sampleData] = await connection.execute(`
                SELECT COUNT(*) as count FROM evaluated_student
            `);
            
            console.log('📊 Records in evaluated_student table:', sampleData[0].count);
            
        } else {
            console.log('❌ evaluated_student table does NOT exist');
            console.log('💡 You need to create this table first');
        }
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    }
}

checkEvaluatedStudentTable();
