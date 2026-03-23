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

async function createAdminReportDatabase() {
    console.log('🔧 Creating Admin Report Database...');
    
    try {
        // Step 1: Check if evaluation_reports table exists
        const [tables] = await pool.execute(`
            SHOW TABLES LIKE 'evaluation_reports'
        `);
        
        if (tables.length === 0) {
            console.log('📝 Creating evaluation_reports table...');
            
            // Create evaluation_reports table
            await pool.execute(`
                CREATE TABLE evaluation_reports (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    report_name VARCHAR(255) NOT NULL,
                    report_type ENUM('summary', 'detailed', 'batch', 'evaluator', 'student') NOT NULL,
                    description TEXT,
                    generated_by INT NOT NULL,
                    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    data_range_start DATE,
                    data_range_end DATE,
                    total_evaluations INT DEFAULT 0,
                    average_score DECIMAL(5,2) DEFAULT 0,
                    total_students INT DEFAULT 0,
                    total_evaluators INT DEFAULT 0,
                    file_path VARCHAR(500),
                    file_format ENUM('PDF', 'Excel', 'CSV') DEFAULT 'PDF',
                    status ENUM('Generating', 'Completed', 'Failed') DEFAULT 'Generating',
                    report_data JSON,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (generated_by) REFERENCES users(id),
                    INDEX idx_report_type (report_type),
                    INDEX idx_generated_by (generated_by),
                    INDEX idx_generated_at (generated_at)
                )
            `);
            
            console.log('✅ Evaluation reports table created successfully');
        } else {
            console.log('✅ Evaluation reports table already exists');
        }
        
        // Step 2: Check if report_schedules table exists
        const [scheduleTables] = await pool.execute(`
            SHOW TABLES LIKE 'report_schedules'
        `);
        
        if (scheduleTables.length === 0) {
            console.log('📝 Creating report_schedules table...');
            
            // Create report_schedules table for automated reports
            await pool.execute(`
                CREATE TABLE report_schedules (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    report_name VARCHAR(255) NOT NULL,
                    report_type ENUM('daily', 'weekly', 'monthly', 'quarterly') NOT NULL,
                    schedule_config JSON,
                    is_active BOOLEAN DEFAULT TRUE,
                    last_run TIMESTAMP NULL,
                    next_run TIMESTAMP,
                    created_by INT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (created_by) REFERENCES users(id),
                    INDEX idx_schedule_type (report_type),
                    INDEX idx_next_run (next_run)
                )
            `);
            
            console.log('✅ Report schedules table created successfully');
        } else {
            console.log('✅ Report schedules table already exists');
        }
        
        // Step 3: Verify current evaluation data for reports
        const [evaluationData] = await pool.execute(`
            SELECT 
                COUNT(*) as total_evaluations,
                COUNT(DISTINCT e.student_id) as total_students,
                COUNT(DISTINCT e.evaluator_id) as total_evaluators,
                AVG(e.score) as average_score,
                MIN(e.score) as min_score,
                MAX(e.score) as max_score,
                COUNT(CASE WHEN e.status = 'Completed' THEN 1 END) as completed_evaluations,
                COUNT(CASE WHEN e.status = 'Pending' THEN 1 END) as pending_evaluations
            FROM evaluations e
            WHERE e.score IS NOT NULL
        `);
        
        const stats = evaluationData[0];
        console.log('\n📊 Current Evaluation Statistics for Reports:');
        console.log(`   Total Evaluations: ${stats.total_evaluations}`);
        console.log(`   Total Students: ${stats.total_students}`);
        console.log(`   Total Evaluators: ${stats.total_evaluators}`);
        console.log(`   Average Score: ${stats.average_score ? Number(stats.average_score).toFixed(2) : 0}`);
        console.log(`   Min Score: ${stats.min_score || 0}`);
        console.log(`   Max Score: ${stats.max_score || 0}`);
        console.log(`   Completed: ${stats.completed_evaluations}`);
        console.log(`   Pending: ${stats.pending_evaluations}`);
        
        // Step 4: Get detailed data for sample report
        const [detailedData] = await pool.execute(`
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.evaluation_round_id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                u.full_name as evaluator_name,
                s.full_name as student_name,
                s.email as student_email,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN users u ON e.evaluator_id = u.id
            LEFT JOIN users s ON e.student_id = s.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            WHERE e.score IS NOT NULL
            ORDER BY e.created_at DESC
            LIMIT 5
        `);
        
        console.log('\n📋 Sample Evaluation Data for Reports:');
        detailedData.forEach((eval, index) => {
            console.log(`   ${index + 1}. ID: ${eval.id}`);
            console.log(`      Student: ${eval.student_name} (${eval.student_email})`);
            console.log(`      Evaluator: ${eval.evaluator_name}`);
            console.log(`      Technology: ${eval.technology_name}`);
            console.log(`      Batch: ${eval.batch_name}`);
            console.log(`      Round: ${eval.round_name}`);
            console.log(`      Score: ${eval.score}/100`);
            console.log(`      Status: ${eval.status}`);
            console.log(`      Date: ${new Date(eval.created_at).toLocaleDateString()}`);
            console.log('');
        });
        
        console.log('🎉 ADMIN REPORT DATABASE SETUP COMPLETE!');
        console.log('✅ Database tables created for report generation');
        console.log('✅ Evaluation data available for reports');
        console.log('✅ Ready for admin report generation features');
        console.log('✅ Can store report metadata and generated files');
        console.log('✅ Support for scheduled reports');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

createAdminReportDatabase();
