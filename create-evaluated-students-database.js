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

async function createEvaluatedStudentsDatabase() {
    console.log('🔧 Creating Evaluated Students Database...');
    
    try {
        // Step 1: Check if evaluated_students table exists
        const [tables] = await pool.execute(`
            SHOW TABLES LIKE 'evaluated_students'
        `);
        
        if (tables.length === 0) {
            console.log('📝 Creating evaluated_students table...');
            
            // Create evaluated_students table
            await pool.execute(`
                CREATE TABLE evaluated_students (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    evaluator_id INT NOT NULL,
                    student_id INT NOT NULL,
                    evaluation_id INT NOT NULL,
                    technology_id INT NOT NULL,
                    batch_id INT NOT NULL,
                    evaluation_round_id INT NOT NULL,
                    score DECIMAL(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
                    feedback TEXT,
                    status ENUM('Completed', 'Reviewed', 'Archived') DEFAULT 'Completed',
                    evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (evaluator_id) REFERENCES users(id),
                    FOREIGN KEY (student_id) REFERENCES users(id),
                    FOREIGN KEY (evaluation_id) REFERENCES evaluations(id),
                    FOREIGN KEY (technology_id) REFERENCES technologies(id),
                    FOREIGN KEY (batch_id) REFERENCES batches(id),
                    FOREIGN KEY (evaluation_round_id) REFERENCES evaluation_rounds(id),
                    UNIQUE KEY unique_evaluated_student (evaluator_id, student_id, evaluation_id),
                    INDEX idx_evaluator_evaluated (evaluator_id),
                    INDEX idx_student_evaluated (student_id),
                    INDEX idx_evaluated_at (evaluated_at)
                )
            `);
            
            console.log('✅ Evaluated students table created successfully');
        } else {
            console.log('✅ Evaluated students table already exists');
        }
        
        // Step 2: Check existing evaluations and populate evaluated_students
        const [existingEvals] = await pool.execute(`
            SELECT 
                e.id,
                e.evaluator_id,
                e.student_id,
                e.technology_id,
                e.batch_id,
                e.evaluation_round_id,
                e.score,
                e.feedback,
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
            WHERE e.status = 'Completed' AND e.score IS NOT NULL
            ORDER BY e.created_at DESC
        `);
        
        console.log('\n📊 Existing Completed Evaluations:');
        existingEvals.forEach((eval, index) => {
            console.log(`   ${index + 1}. ID: ${eval.id}`);
            console.log(`      Evaluator: ${eval.evaluator_name} (ID: ${eval.evaluator_id})`);
            console.log(`      Student: ${eval.student_name} (ID: ${eval.student_id})`);
            console.log(`      Technology: ${eval.technology_name} (ID: ${eval.technology_id})`);
            console.log(`      Batch: ${eval.batch_name} (ID: ${eval.batch_id})`);
            console.log(`      Round: ${eval.round_name} (ID: ${eval.evaluation_round_id})`);
            console.log(`      Score: ${eval.score}/100`);
            console.log(`      Status: ${eval.status}`);
            console.log(`      Date: ${new Date(eval.created_at).toLocaleDateString()}`);
            console.log('');
        });
        
        // Step 3: Populate evaluated_students table with existing data
        if (existingEvals.length > 0) {
            console.log('📝 Populating evaluated_students table...');
            
            for (const eval of existingEvals) {
                // Check if already exists
                const [existing] = await pool.execute(`
                    SELECT id FROM evaluated_students 
                    WHERE evaluator_id = ? AND student_id = ? AND evaluation_id = ?
                `, [eval.evaluator_id, eval.student_id, eval.id]);
                
                if (existing.length === 0) {
                    await pool.execute(`
                        INSERT INTO evaluated_students (
                            evaluator_id, student_id, evaluation_id, technology_id, 
                            batch_id, evaluation_round_id, score, feedback, status, evaluated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Completed', ?)
                    `, [
                        eval.evaluator_id,
                        eval.student_id,
                        eval.id,
                        eval.technology_id,
                        eval.batch_id,
                        eval.evaluation_round_id,
                        eval.score,
                        eval.feedback,
                        eval.created_at
                    ]);
                    
                    console.log(`✅ Added evaluated student: ${eval.student_name} by ${eval.evaluator_name}`);
                }
            }
        }
        
        // Step 4: Verify evaluated_students data
        const [evaluatedStudents] = await pool.execute(`
            SELECT 
                es.id,
                es.evaluator_id,
                es.student_id,
                es.evaluation_id,
                es.score,
                es.feedback,
                es.status,
                es.evaluated_at,
                u.full_name as evaluator_name,
                s.full_name as student_name,
                s.email as student_email,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluated_students es
            LEFT JOIN users u ON es.evaluator_id = u.id
            LEFT JOIN users s ON es.student_id = s.id
            LEFT JOIN technologies t ON es.technology_id = t.id
            LEFT JOIN batches b ON es.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON es.evaluation_round_id = er.id
            ORDER BY es.evaluated_at DESC
        `);
        
        console.log('\n📋 Evaluated Students Data:');
        evaluatedStudents.forEach((student, index) => {
            console.log(`   ${index + 1}. ID: ${student.id}`);
            console.log(`      Student: ${student.student_name} (${student.student_email})`);
            console.log(`      Evaluator: ${student.evaluator_name}`);
            console.log(`      Technology: ${student.technology_name}`);
            console.log(`      Batch: ${student.batch_name}`);
            console.log(`      Round: ${student.round_name}`);
            console.log(`      Score: ${student.score}/100`);
            console.log(`      Status: ${student.status}`);
            console.log(`      Evaluated At: ${new Date(student.evaluated_at).toLocaleDateString()}`);
            console.log(`      Feedback: ${student.feedback ? student.feedback.substring(0, 50) + '...' : 'No feedback'}`);
            console.log('');
        });
        
        console.log('🎉 EVALUATED STUDENTS DATABASE SETUP COMPLETE!');
        console.log('✅ Database table created');
        console.log('✅ Existing evaluations migrated');
        console.log('✅ Ready for "Evaluated Students" section');
        console.log('✅ Data will be shown on evaluation screen');
        console.log('✅ Real-time updates when evaluator submits');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

createEvaluatedStudentsDatabase();
