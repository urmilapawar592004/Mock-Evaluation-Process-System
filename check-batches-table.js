const mysql = require('mysql2/promise');

async function checkBatchesTable() {
    console.log('🔍 CHECKING BATCHES TABLE STRUCTURE...');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'urmila@123',
            database: 'evaluation_system'
        });
        
        // Check table structure
        console.log('📋 Checking batches table structure...');
        const [structure] = await connection.execute(`DESCRIBE batches`);
        
        console.log('✅ Batches table structure:');
        structure.forEach(column => {
            console.log(`   ${column.Field} - ${column.Type} - ${column.Null} - ${column.Key}`);
        });
        
        // Check sample data
        console.log('');
        console.log('📊 Checking sample data...');
        const [data] = await connection.execute(`SELECT * FROM batches LIMIT 5`);
        
        console.log('✅ Sample data:');
        data.forEach((row, index) => {
            console.log(`   ${index + 1}.`, row);
        });
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    }
}

checkBatchesTable();
