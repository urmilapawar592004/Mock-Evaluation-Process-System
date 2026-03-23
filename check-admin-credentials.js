const mysql = require('mysql2/promise');

async function checkAdminCredentials() {
    console.log('🔍 CHECKING ADMIN CREDENTIALS...');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'urmila@123',
            database: 'evaluation_system'
        });
        
        // Check admin users
        console.log('👤 Checking admin users...');
        const [adminUsers] = await connection.execute(`
            SELECT id, username, full_name, email, role, password_hash, created_at
            FROM users 
            WHERE role = 'admin'
        `);
        
        console.log('✅ Admin users found:');
        adminUsers.forEach((admin, index) => {
            console.log(`${index + 1}. Username: ${admin.username}`);
            console.log(`   Full Name: ${admin.full_name}`);
            console.log(`   Email: ${admin.email}`);
            console.log(`   Role: ${admin.role}`);
            console.log(`   Password Hash: ${admin.password_hash ? 'Present' : 'Missing'}`);
            console.log(`   Created: ${new Date(admin.created_at).toLocaleDateString()}`);
            console.log('');
        });
        
        // Check if there's a user with username 'admin'
        console.log('🔍 Checking for user "admin"...');
        const [adminUser] = await connection.execute(`
            SELECT id, username, full_name, email, role, password_hash
            FROM users 
            WHERE username = 'admin'
        `);
        
        if (adminUser.length > 0) {
            console.log('✅ User "admin" found:');
            console.log(`   ID: ${adminUser[0].id}`);
            console.log(`   Username: ${adminUser[0].username}`);
            console.log(`   Full Name: ${adminUser[0].full_name}`);
            console.log(`   Email: ${adminUser[0].email}`);
            console.log(`   Role: ${adminUser[0].role}`);
            console.log(`   Password Hash: ${adminUser[0].password_hash ? 'Present' : 'Missing'}`);
            
            // Check if password is bcrypt or simple hash
            const passwordHash = adminUser[0].password_hash;
            if (passwordHash) {
                if (passwordHash.startsWith('$2') || passwordHash.startsWith('$2a') || passwordHash.startsWith('$2b')) {
                    console.log('   Password Type: Bcrypt (needs proper verification)');
                } else {
                    console.log('   Password Type: Simple hash (SHA256 or similar)');
                    console.log('   Hash Value:', passwordHash);
                }
            }
        } else {
            console.log('❌ User "admin" not found');
            
            // List all users to see available admin accounts
            console.log('');
            console.log('📋 All available users:');
            const [allUsers] = await connection.execute(`
                SELECT id, username, full_name, role, created_at
                FROM users 
                ORDER BY role, username
            `);
            
            allUsers.forEach((user, index) => {
                console.log(`${index + 1}. ${user.username} (${user.role}) - ${user.full_name}`);
            });
        }
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    }
}

checkAdminCredentials();
