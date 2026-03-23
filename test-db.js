const mysql = require('mysql2/promise');

async function testDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'evaluation_system'
        });

        console.log('✅ Database connected successfully');

        // Check if evaluation_types table exists
        const [typesResult] = await connection.execute("SHOW TABLES LIKE 'evaluation_types'");
        console.log('📊 evaluation_types table exists:', typesResult.length > 0);

        // Check if evaluation_rounds table exists
        const [roundsResult] = await connection.execute("SHOW TABLES LIKE 'evaluation_rounds'");
        console.log('🔄 evaluation_rounds table exists:', roundsResult.length > 0);

        // Check if evaluator_round_assignments table exists
        const [assignmentsResult] = await connection.execute("SHOW TABLES LIKE 'evaluator_round_assignments'");
        console.log('👥 evaluator_round_assignments table exists:', assignmentsResult.length > 0);

        // If tables don't exist, create them
        if (typesResult.length === 0 || roundsResult.length === 0 || assignmentsResult.length === 0) {
            console.log('❌ Some tables are missing. Please run evaluation_rounds_database.sql');
        } else {
            // Try to query evaluation types
            try {
                const [types] = await connection.execute('SELECT COUNT(*) as count FROM evaluation_types');
                console.log('📊 Evaluation types count:', types[0].count);

                const [rounds] = await connection.execute('SELECT COUNT(*) as count FROM evaluation_rounds');
                console.log('🔄 Evaluation rounds count:', rounds[0].count);

                const [assignments] = await connection.execute('SELECT COUNT(*) as count FROM evaluator_round_assignments');
                console.log('👥 Evaluator assignments count:', assignments[0].count);
            } catch (error) {
                console.error('❌ Error querying tables:', error.message);
            }
        }

        await connection.end();
    } catch (error) {
        console.error('❌ Database connection error:', error.message);
    }
}

testDatabase();
