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

async function checkUsersTable() {
    console.log('🔍 Checking Users Table Structure...');
    
    try {
        // Check users table structure
        const [structure] = await pool.execute('DESCRIBE users');
        
        console.log('📊 Users Table Structure:');
        structure.forEach(column => {
            console.log(`   - ${column.Field}: ${column.Type} ${column.Null === 'NO' ? '(NOT NULL)' : '(NULL)'} ${column.Default ? `DEFAULT ${column.Default}` : ''}`);
        });
        
        // Check all users
        const [users] = await pool.execute(`
            SELECT id, username, full_name, email, role 
            FROM users 
            LIMIT 5
        `);
        
        console.log('\n📋 Sample Users:');
        users.forEach(user => {
            console.log(`   ID: ${user.id}, Username: ${user.username}, Name: ${user.full_name}, Role: ${user.role}`);
        });
        
        // Check ishu specifically
        const [ishuUser] = await pool.execute(`
            SELECT id, username, full_name, email, role 
            FROM users 
            WHERE username = 'ishu'
        `);
        
        console.log('\n🔍 ishu User Details:');
        if (ishuUser.length > 0) {
            const user = ishuUser[0];
            console.log(`   ID: ${user.id}`);
            console.log(`   Username: ${user.username}`);
            console.log(`   Name: ${user.full_name}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Role: ${user.role}`);
            console.log(`   Has Password: ${user.password ? 'YES' : 'NO'}`);
        } else {
            console.log('❌ ishu user not found');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkUsersTable();
