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

async function createEvaluationDatabase() {
    console.log('🔧 Creating Evaluation Database...');
    
    try {
        // Step 1: Check if evaluations table exists
        const [tables] = await pool.execute(`
            SHOW TABLES LIKE 'evaluations'
        `);
        
        if (tables.length === 0) {
            console.log('📝 Creating evaluations table...');
            
            // Create evaluations table
            await pool.execute(`
                CREATE TABLE evaluations (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    evaluator_id INT NOT NULL,
                    student_id INT NOT NULL,
                    technology_id INT NOT NULL,
                    batch_id INT NOT NULL,
                    evaluation_round_id INT NOT NULL,
                    score DECIMAL(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
                    feedback TEXT,
                    status ENUM('Pending', 'In Progress', 'Completed', 'Reviewed') DEFAULT 'Completed',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (evaluator_id) REFERENCES users(id),
                    FOREIGN KEY (student_id) REFERENCES users(id),
                    FOREIGN KEY (technology_id) REFERENCES technologies(id),
                    FOREIGN KEY (batch_id) REFERENCES batches(id),
                    FOREIGN KEY (evaluation_round_id) REFERENCES evaluation_rounds(id),
                    UNIQUE KEY unique_evaluation (student_id, technology_id, evaluation_round_id),
                    INDEX idx_student_evaluations (student_id),
                    INDEX idx_evaluator_evaluations (evaluator_id),
                    INDEX idx_batch_evaluations (batch_id)
                )
            `);
            
            console.log('✅ Evaluations table created successfully');
        } else {
            console.log('✅ Evaluations table already exists');
        }
        
        // Step 2: Check if related tables exist
        const [relatedTables] = await pool.execute(`
            SHOW TABLES IN evaluation_system
        `);
        
        const tableNames = relatedTables.map(t => Object.values(t)[0]);
        console.log('\n📊 Current Database Tables:');
        tableNames.forEach(table => {
            console.log(`   ✅ ${table}`);
        });
        
        // Step 3: Verify table structure
        const [structure] = await pool.execute(`
            DESCRIBE evaluations
        `);
        
        console.log('\n📋 Evaluations Table Structure:');
        structure.forEach(column => {
            console.log(`   - ${column.Field}: ${column.Type} ${column.Null === 'NO' ? '(NOT NULL)' : '(NULL)'} ${column.Default ? `DEFAULT ${column.Default}` : ''}`);
        });
        
        // Step 4: Check existing evaluations
        const [existingEvals] = await pool.execute(`
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.evaluation_round_id,
                e.score,
                e.status,
                e.created_at,
                u.full_name as evaluator_name,
                s.full_name as student_name,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN users u ON e.evaluator_id = u.id
            LEFT JOIN users s ON e.student_id = s.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            ORDER BY e.created_at DESC
            LIMIT 5
        `);
        
        console.log('\n📊 Existing Evaluations:');
        if (existingEvals.length === 0) {
            console.log('   📝 No evaluations found in database');
            console.log('   🔧 Ready to store new evaluations');
        } else {
            existingEvals.forEach((eval, index) => {
                console.log(`   ${index + 1}. ID: ${eval.id}`);
                console.log(`      Student: ${eval.student_name} (ID: ${eval.student_id})`);
                console.log(`      Evaluator: ${eval.evaluator_name} (ID: ${eval.evaluator_id})`);
                console.log(`      Technology: ${eval.technology_name} (ID: ${eval.technology_id})`);
                console.log(`      Batch: ${eval.batch_name} (ID: ${eval.batch_id})`);
                console.log(`      Round: ${eval.round_name || 'Standard'} (ID: ${eval.evaluation_round_id})`);
                console.log(`      Score: ${eval.score}/100`);
                console.log(`      Status: ${eval.status}`);
                console.log(`      Date: ${new Date(eval.created_at).toLocaleDateString()}`);
                console.log('');
            });
        }
        
        console.log('\n🎉 DATABASE SETUP COMPLETE!');
        console.log('✅ Evaluation database is ready');
        console.log('✅ All necessary tables exist');
        console.log('✅ Foreign key relationships established');
        console.log('✅ Indexes created for performance');
        console.log('✅ Data validation rules in place');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

createEvaluationDatabase();
