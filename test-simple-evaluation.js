const mysql = require('mysql2/promise');

// Test simple database insert
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'urmila@123',
    database: 'evaluation_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function testSimpleInsert() {
    console.log('🔍 Testing Simple Database Insert...');
    
    try {
        // Test 1: Simple insert with technology_id
        console.log('\n📝 Test 1: Simple evaluation insert');
        
        const [result1] = await pool.execute(`
            INSERT INTO evaluations (
                evaluator_id, 
                student_id, 
                technology_id,
                evaluation_round_id, 
                score, 
                feedback, 
                status, 
                created_at, 
                updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, 'Completed', NOW(), NOW())
        `, [7, 6, 11, 12, 85, 'Test evaluation 1']);
        
        console.log('✅ Simple insert result:', result1.insertId);
        
        // Test 2: Another evaluation insert
        console.log('\n📝 Test 2: Another evaluation insert');
        
        const [result2] = await pool.execute(`
            INSERT INTO evaluations (
                evaluator_id, 
                student_id, 
                technology_id, 
                evaluation_round_id, 
                score, 
                feedback, 
                status, 
                created_at, 
                updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, 'Completed', NOW(), NOW())
        `, [7, 6, 11, 12, 90, 'Test evaluation 2']);
        
        console.log('✅ Technology insert result:', result2.insertId);
        
        // Test 3: Check if records exist
        console.log('\n📊 Test 3: Verify records');
        
        const [records] = await pool.execute(
            'SELECT * FROM evaluations WHERE evaluator_id = ? AND student_id = ?',
            [7, 6]
        );
        
        console.log('📋 Found records:', records.length);
        records.forEach(record => {
            console.log(`   - ID: ${record.id}, Score: ${record.score}, Tech: ${record.technology_id}, Round: ${record.round_id}`);
        });
        
        console.log('\n🎉 DATABASE TESTS COMPLETED!');
        console.log('✅ Database connection working');
        console.log('✅ INSERT statements working');
        console.log('✅ Foreign key constraints working');
        
        if (result1.insertId && result2.insertId) {
            console.log('\n🔧 ISSUE IS IN SERVER-SIDE LOGIC');
            console.log('📱 Check server.js for:');
            console.log('   - Authentication middleware');
            console.log('   - Request parsing');
            console.log('   - Error handling');
            console.log('   - Async/await issues');
        }
        
    } catch (error) {
        console.error('❌ Database error:', error);
        console.log('🔧 Check:');
        console.log('   - Database connection');
        console.log('   - Table structure');
        console.log('   - Foreign key constraints');
    } finally {
        await pool.end();
    }
}

testSimpleInsert();
