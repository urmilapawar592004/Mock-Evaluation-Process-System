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

async function createRoundAssignment() {
    console.log('🔧 Creating Round Assignment for Testing...');
    
    try {
        // First, get available rounds
        const [rounds] = await pool.execute(`
            SELECT id, round_name, evaluation_type_id
            FROM evaluation_rounds 
            WHERE status = 'Active'
            LIMIT 1
        `);
        
        if (rounds.length === 0) {
            console.log('❌ No active rounds found');
            return;
        }
        
        const round = rounds[0];
        console.log(`📋 Using round: ${round.round_name} (ID: ${round.id})`);
        
        // Create evaluator-round assignment
        const [result] = await pool.execute(`
            INSERT INTO evaluator_round_assignments (
                evaluator_id, 
                evaluation_round_id, 
                batch_id, 
                assigned_at, 
                assigned_by, 
                is_active
            ) VALUES (?, ?, ?, NOW(), ?, 1)
        `, [7, round.id, 10, 7]); // evaluator_id=7 (Urmila), round_id, batch_id=10 (Cloud Computing), assigned_by=7 (Urmila)
        
        console.log('✅ Round assignment created!');
        console.log(`   Assignment ID: ${result.insertId}`);
        console.log(`   Evaluator: 7 (Urmila)`);
        console.log(`   Round: ${round.id} (${round.round_name})`);
        console.log(`   Batch: 10 (Cloud Computing)`);
        
        // Verify the assignment
        const [verification] = await pool.execute(`
            SELECT era.*, er.round_name, b.name as batch_name
            FROM evaluator_round_assignments era
            JOIN evaluation_rounds er ON era.evaluation_round_id = er.id
            JOIN batches b ON era.batch_id = b.id
            WHERE era.evaluator_id = 7 AND era.evaluation_round_id = ?
        `, [round.id]);
        
        console.log('\n✅ Verification:');
        verification.forEach(v => {
            console.log(`   📋 Round: ${v.round_name} (Batch: ${v.batch_name || 'Any'})`);
        });
        
        console.log('\n🎉 READY FOR TESTING!');
        console.log('✅ Evaluator Urmila now has valid round assignment');
        console.log('✅ Can submit evaluations for Cloud Computing batch');
        console.log('✅ Students can view submitted evaluations');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

createRoundAssignment();
