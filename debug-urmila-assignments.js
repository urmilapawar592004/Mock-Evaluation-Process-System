const mysql = require('mysql2/promise');

// Database connection
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'urmila@123',
    database: 'evaluation_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function debugUrmilaAssignments() {
    console.log('🔍 Debugging Urmila (User ID: 7) assignments...');
    
    try {
        // 1. Check what technologies are available in database
        console.log('\n📋 All technologies in database:');
        const [allTechs] = await pool.execute('SELECT * FROM technologies ORDER BY name');
        allTechs.forEach(tech => {
            console.log(`  - ID: ${tech.id}, Name: "${tech.name}"`);
        });

        // 2. Check what batches are available in database
        console.log('\n📚 All batches in database:');
        const [allBatches] = await pool.execute('SELECT * FROM batches ORDER BY name');
        allBatches.forEach(batch => {
            console.log(`  - ID: ${batch.id}, Name: "${batch.name}"`);
        });

        // 3. Check what's assigned to Urmila in evaluator_technology_assignments
        console.log('\n👨‍🏫 Urmila technology assignments:');
        const [urmilaTechAssignments] = await pool.execute(`
            SELECT eta.*, t.name as technology_name, b.name as batch_name
            FROM evaluator_technology_assignments eta
            JOIN technologies t ON eta.technology_id = t.id
            JOIN batches b ON eta.batch_id = b.id
            WHERE eta.evaluator_id = 7
        `);
        
        urmilaTechAssignments.forEach(assignment => {
            console.log(`  - Technology: "${assignment.technology_name}" (ID: ${assignment.technology_id})`);
            console.log(`    Batch: "${assignment.batch_name}" (ID: ${assignment.batch_id})`);
            console.log(`    Assigned: ${assignment.assigned_at}`);
        });

        // 4. Check what's assigned to Urmila in evaluator_batch_assignments
        console.log('\n📚 Urmila batch assignments:');
        const [urmilaBatchAssignments] = await pool.execute(`
            SELECT eba.*, b.name as batch_name
            FROM evaluator_batch_assignments eba
            JOIN batches b ON eba.batch_id = b.id
            WHERE eba.evaluator_id = 7
        `);
        
        urmilaBatchAssignments.forEach(assignment => {
            console.log(`  - Batch: "${assignment.batch_name}" (ID: ${assignment.batch_id})`);
            console.log(`    Assigned: ${assignment.assigned_at}`);
        });

        // 5. Test the exact query used in evaluator dashboard for Urmila
        console.log('\n🎯 Testing evaluator dashboard query for Urmila:');
        const userId = 7;
        const [technologies] = await pool.execute(`
            SELECT 
                t.id as technology_id,
                t.name as technology_name,
                t.description as technology_description,
                b.id as batch_id,
                b.name as batch_name,
                eta.assigned_at,
                (SELECT COUNT(*) FROM student_technology_assignments sta 
                 WHERE sta.technology_id = t.id AND sta.batch_id = b.id) as student_count
            FROM evaluator_technology_assignments eta
            JOIN technologies t ON eta.technology_id = t.id
            JOIN batches b ON eta.batch_id = b.id
            WHERE eta.evaluator_id = ?
            ORDER BY b.name, t.name
        `, [userId]);

        console.log('Technologies that Urmila should see on dashboard:');
        technologies.forEach(tech => {
            console.log(`  - "${tech.technology_name}" in "${tech.batch_name}" (${tech.student_count} students)`);
        });

        // 6. Check if Cloud Computing exists and where it's assigned
        console.log('\n☁️  Checking Cloud Computing specifically:');
        const [cloudComputingCheck] = await pool.execute(`
            SELECT 
                t.id as tech_id,
                t.name as tech_name,
                eta.evaluator_id,
                eta.batch_id,
                b.name as batch_name
            FROM technologies t
            LEFT JOIN evaluator_technology_assignments eta ON t.id = eta.technology_id
            LEFT JOIN batches b ON eta.batch_id = b.id
            WHERE t.name LIKE '%cloud%' OR t.name LIKE '%Cloud%'
        `);

        if (cloudComputingCheck.length > 0) {
            console.log('Cloud Computing found:');
            cloudComputingCheck.forEach(row => {
                console.log(`  - Technology: "${row.tech_name}" (ID: ${row.tech_id})`);
                console.log(`    Assigned to Evaluator: ${row.evaluator_id || 'Not assigned'}`);
                console.log(`    Batch: "${row.batch_name || 'Not assigned'}" (ID: ${row.batch_id || 'N/A'})`);
            });
        } else {
            console.log('❌ Cloud Computing technology not found in database');
        }

    } catch (error) {
        console.error('❌ Error debugging Urmila assignments:', error);
    } finally {
        await pool.end();
    }
}

debugUrmilaAssignments();
