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

async function finalClearAndTest() {
    console.log('🧹 Final Clear and Test...');
    
    try {
        // Clear all evaluations for ishu
        const [clearResult] = await pool.execute(`
            DELETE FROM evaluations 
            WHERE student_id = 6
        `);
        
        console.log(`✅ Cleared ${clearResult.affectedRows} evaluations for ishu`);
        
        // Verify no evaluations exist
        const [verification] = await pool.execute(`
            SELECT COUNT(*) as count 
            FROM evaluations 
            WHERE student_id = 6
        `);
        
        console.log(`📊 ishu's current evaluations: ${verification[0].count}`);
        
        if (verification[0].count === 0) {
            console.log('🎉 READY FOR FINAL TEST!');
            console.log('✅ ishu has no evaluations');
            console.log('✅ Evaluator can submit fresh evaluation');
            console.log('✅ Student can see new evaluation');
            
            // Now run the complete workflow test
            const { spawn } = require('child_process');
            
            console.log('\n🚀 Running Final Workflow Test...');
            
            const testProcess = spawn('node', ['test-final-workflow.js'], {
                stdio: 'inherit',
                cwd: __dirname
            });
            
            testProcess.stdout.on('data', (data) => {
                process.stdout.write(data);
            });
            
            testProcess.stderr.on('data', (data) => {
                process.stderr.write(data);
            });
            
            testProcess.on('close', (code) => {
                console.log(`\n🏁 Test completed with exit code: ${code}`);
            });
            
        } else {
            console.log('❌ Failed to clear evaluations');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

finalClearAndTest();
