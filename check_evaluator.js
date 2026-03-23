const mysql = require('mysql2/promise');

async function checkEvaluatorAssignments() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'urmila@123',
      database: 'evaluation_system'
    });
    
    console.log('🔍 Checking evaluator_batch_assignments:');
    const [batchAssignments] = await connection.execute('SELECT * FROM evaluator_batch_assignments LIMIT 5');
    console.log(batchAssignments);
    
    console.log('\n🔍 Checking evaluator_technology_assignments:');
    const [techAssignments] = await connection.execute('SELECT * FROM evaluator_technology_assignments LIMIT 5');
    console.log(techAssignments);
    
    console.log('\n🔍 Checking users with evaluator role:');
    const [evaluators] = await connection.execute('SELECT id, username, role FROM users WHERE role = "evaluator"');
    console.log(evaluators);
    
    await connection.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkEvaluatorAssignments();
