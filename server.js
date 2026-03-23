const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'urmila@123',
    database: process.env.DB_NAME || 'evaluation_system'
};

const pool = mysql.createPool(dbConfig);

// Initialize evaluation rounds tables on startup
async function initializeEvaluationRoundsTables() {
    try {
        console.log('🔧 Initializing evaluation rounds tables...');
        
        // Create evaluation types table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS evaluation_types (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL UNIQUE,
                description TEXT,
                icon VARCHAR(50),
                color VARCHAR(20),
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                created_by INT,
                FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        
        // Create evaluation rounds table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS evaluation_rounds (
                id INT AUTO_INCREMENT PRIMARY KEY,
                evaluation_type_id INT NOT NULL,
                round_number INT NOT NULL,
                round_name VARCHAR(200) NOT NULL,
                description TEXT,
                start_date DATE,
                end_date DATE,
                status ENUM('Active', 'Inactive', 'Upcoming', 'Completed') DEFAULT 'Active',
                max_score DECIMAL(5,2) DEFAULT 100,
                pass_score DECIMAL(5,2) DEFAULT 60,
                duration_minutes INT DEFAULT 60,
                instructions TEXT,
                is_mandatory BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                created_by INT,
                FOREIGN KEY (evaluation_type_id) REFERENCES evaluation_types(id) ON DELETE CASCADE,
                FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
                UNIQUE KEY unique_round_number (evaluation_type_id, round_number)
            )
        `);
        
        // Create evaluator_round_assignments table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS evaluator_round_assignments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                evaluator_id INT NOT NULL,
                evaluation_round_id INT NOT NULL,
                batch_id INT,
                assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                assigned_by INT,
                is_active BOOLEAN DEFAULT TRUE,
                FOREIGN KEY (evaluator_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (evaluation_round_id) REFERENCES evaluation_rounds(id) ON DELETE CASCADE,
                FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL,
                FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL,
                UNIQUE KEY unique_assignment (evaluator_id, evaluation_round_id, batch_id)
            )
        `);
        
        console.log('✅ Evaluation rounds tables initialized successfully');
        
        // Insert sample data if tables are empty
        const [typeCount] = await pool.execute('SELECT COUNT(*) as count FROM evaluation_types');
        if (typeCount[0].count === 0) {
            console.log('📝 Inserting sample evaluation types...');
            await pool.execute(`
                INSERT INTO evaluation_types (name, description, icon, color, is_active, created_by) VALUES
                ('Technical Test', 'Technical skills assessment test', '💻', '#007bff', 1, 1),
                ('HR Interview', 'Human resources interview round', '👥', '#28a745', 1, 1),
                ('Practical Exam', 'Hands-on practical examination', '🔧', '#ffc107', 1, 1)
            `);
            console.log('✅ Sample evaluation types inserted');
            
            // Insert sample evaluation rounds
            const [roundCount] = await pool.execute('SELECT COUNT(*) as count FROM evaluation_rounds');
            if (roundCount[0].count === 0) {
                console.log('📝 Inserting sample evaluation rounds...');
                await pool.execute(`
                    INSERT INTO evaluation_rounds (
                        evaluation_type_id, round_number, round_name, description,
                        start_date, end_date, status, max_score, pass_score,
                        duration_minutes, instructions, is_mandatory, created_by
                    ) VALUES
                    (1, 1, 'Technical Test - Round 1', 'Initial technical assessment', 
                     '2024-01-01', '2024-12-31', 'Active', 100, 60, 90, 
                     'Complete the technical assessment within 90 minutes', 1, 1),
                    (2, 1, 'HR Interview - Round 1', 'First HR interview round',
                     '2024-01-01', '2024-12-31', 'Active', 100, 70, 60,
                     'Face-to-face interview with HR team', 1, 1),
                    (3, 1, 'Practical Exam - Round 1', 'Hands-on practical examination',
                     '2024-01-01', '2024-12-31', 'Active', 100, 75, 120,
                     'Complete the practical tasks within 2 hours', 1, 1)
                `);
                console.log('✅ Sample evaluation rounds inserted');
            }
        }
        
    } catch (error) {
        console.error('❌ Error initializing evaluation rounds tables:', error);
    }
}

// Initialize tables on server start
initializeEvaluationRoundsTables();

// Test database connection
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('Database connected successfully');
        connection.release();
    } catch (error) {
        console.error('Database connection failed:', error);
        process.exit(1);
    }
}

// JWT middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    console.log('🔐 Auth middleware called');
    console.log('📝 Auth header:', authHeader);
    console.log('🎯 Token extracted:', token ? 'YES' : 'NO');

    if (!token) {
        console.log('❌ No token provided');
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            console.log('❌ JWT verification failed:', err.message);
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        
        console.log('✅ JWT verified successfully');
        console.log('👤 User data:', { userId: user.userId, username: user.username, role: user.role });
        
        req.user = user;
        next();
    });
};

// Routes

// Register new user
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password, fullName, role } = req.body;

        // Validation
        if (!username || !email || !password || !fullName || !role) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (!['admin', 'evaluator', 'student'].includes(role)) {
            return res.status(400).json({ error: 'Role must be either admin, evaluator, or student' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters long' });
        }

        // Check if user already exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ error: 'Username or email already exists' });
        }

        // RESTRICTION: Check if trying to register as admin and admin already exists
        if (role === 'admin') {
            const [adminUsers] = await pool.execute(
                'SELECT id FROM users WHERE role = ? AND is_active = TRUE',
                ['admin']
            );

            if (adminUsers.length > 0) {
                return res.status(403).json({ 
                    error: 'Admin account already exists. Only one admin is allowed. Please register as evaluator.' 
                });
            }
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Insert new user
        const [result] = await pool.execute(
            'INSERT INTO users (username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)',
            [username, email, passwordHash, fullName, role]
        );

        res.status(201).json({
            message: 'User registered successfully',
            userId: result.insertId
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        // Find user
        const [users] = await pool.execute(
            'SELECT id, username, email, password_hash, full_name, role, is_active FROM users WHERE username = ? OR email = ?',
            [username, username]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];

        if (!user.is_active) {
            return res.status(401).json({ error: 'Account is deactivated' });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user.id,
                username: user.username,
                role: user.role,
                fullName: user.full_name
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.full_name,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get current user info (protected route)
app.get('/api/auth/me', authenticateToken, async (req, res) => {
    try {
        const [users] = await pool.execute(
            'SELECT id, username, email, full_name, role, created_at FROM users WHERE id = ?',
            [req.user.userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user: users[0] });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create user (Admin only)
app.post('/api/admin/users/create', authenticateToken, async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { username, email, password, fullName, role } = req.body;

        // Validation
        if (!username || !email || !password || !fullName || !role) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (!['evaluator', 'student'].includes(role)) {
            return res.status(400).json({ error: 'Role must be either evaluator or student' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters long' });
        }

        // Check if user already exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ error: 'Username or email already exists' });
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Insert new user
        const [result] = await pool.execute(
            'INSERT INTO users (username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)',
            [username, email, passwordHash, fullName, role]
        );

        res.status(201).json({
            message: 'User created successfully',
            userId: result.insertId,
            user: {
                id: result.insertId,
                username,
                email,
                fullName,
                role,
                created_at: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Admin create user error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all users (admin only)
app.get('/api/users', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 GET /api/users - User role:', req.user.role);
        
        if (req.user.role !== 'admin') {
            console.log('❌ Access denied - user role:', req.user.role);
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [users] = await pool.execute(
            'SELECT id, username, email, full_name, role, created_at, is_active FROM users ORDER BY created_at DESC'
        );

        res.json({ users });

    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Logout (client-side token removal)
app.post('/api/auth/logout', (req, res) => {
    res.json({ message: 'Logout successful' });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

// Get all technologies (admin only)
app.get('/api/admin/technologies', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [technologies] = await pool.execute(
            'SELECT id, name, description, created_at, is_active FROM technologies ORDER BY name'
        );

        res.json(technologies);

    } catch (error) {
        console.error('Get technologies error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create technology (admin only)
app.post('/api/admin/technologies/create', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Technology name is required' });
        }

        // Check if technology already exists
        const [existingTech] = await pool.execute(
            'SELECT id FROM technologies WHERE name = ?',
            [name]
        );

        if (existingTech.length > 0) {
            return res.status(400).json({ error: 'Technology already exists' });
        }

        const [result] = await pool.execute(
            'INSERT INTO technologies (name, description) VALUES (?, ?)',
            [name, description || null]
        );

        res.status(201).json({
            message: 'Technology created successfully',
            technology: {
                id: result.insertId,
                name,
                description,
                created_at: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Create technology error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update technology (admin only)
app.put('/api/admin/technologies/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;
        const { name, description, is_active } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Technology name is required' });
        }

        // Check if technology exists
        const [existingTech] = await pool.execute(
            'SELECT id FROM technologies WHERE id = ?',
            [id]
        );

        if (existingTech.length === 0) {
            return res.status(404).json({ error: 'Technology not found' });
        }

        // Check if name conflicts with other technologies
        const [nameConflict] = await pool.execute(
            'SELECT id FROM technologies WHERE name = ? AND id != ?',
            [name, id]
        );

        if (nameConflict.length > 0) {
            return res.status(400).json({ error: 'Technology name already exists' });
        }

        await pool.execute(
            'UPDATE technologies SET name = ?, description = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [name, description || null, is_active !== undefined ? is_active : true, id]
        );

        res.json({ message: 'Technology updated successfully' });

    } catch (error) {
        console.error('Update technology error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete technology (admin only)
app.delete('/api/admin/technologies/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;

        // Check if technology exists
        const [existingTech] = await pool.execute(
            'SELECT id FROM technologies WHERE id = ?',
            [id]
        );

        if (existingTech.length === 0) {
            return res.status(404).json({ error: 'Technology not found' });
        }

        const techName = existingTech[0].name;

        // Check for dependencies before deletion
        const [batchTechAssignments] = await pool.execute(
            'SELECT COUNT(*) as count FROM batch_technology_assignments WHERE technology_id = ?',
            [id]
        );

        const [studentTechAssignments] = await pool.execute(
            'SELECT COUNT(*) as count FROM student_technology_assignments WHERE technology_id = ?',
            [id]
        );

        // If there are dependencies, return error
        const dependencies = [];
        if (batchTechAssignments[0].count > 0) {
            dependencies.push(`${batchTechAssignments[0].count} batch technology assignments`);
        }
        if (studentTechAssignments[0].count > 0) {
            dependencies.push(`${studentTechAssignments[0].count} student technology assignments`);
        }

        if (dependencies.length > 0) {
            console.log(`⚠️ [SERVER] Technology '${techName}' has dependencies: ${dependencies.join(', ')}`);
            return res.status(400).json({ 
                error: `Cannot delete technology '${techName}' because it has existing dependencies: ${dependencies.join(', ')}. Please remove these dependencies first.`,
                dependencies: dependencies,
                suggestion: "Option 1: Remove dependencies first, Option 2: Deactivate technology instead of deleting"
            });
        }

        // Attempt deletion
        await pool.execute('DELETE FROM technologies WHERE id = ?', [id]);

        res.json({ message: `Technology '${techName}' deleted successfully` });

    } catch (error) {
        console.error('Delete technology error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all batches (admin only)
app.get('/api/admin/batches', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 GET /api/admin/batches - User role:', req.user.role);
        
        if (req.user.role !== 'admin') {
            console.log('❌ Access denied - user role:', req.user.role);
            return res.status(403).json({ error: 'Admin access required' });
        }

        console.log('📡 Executing batches query...');
        const [batches] = await pool.execute(
            'SELECT id, name, description, start_date, end_date, created_at, is_active FROM batches ORDER BY start_date DESC'
        );

        console.log('📊 Batches query result:', batches);
        console.log('📊 Batches length:', batches.length);
        console.log('📊 Batches type:', typeof batches);

        res.json(batches);

    } catch (error) {
        console.error('Get batches error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create batch (admin only)
app.post('/api/admin/batches/create', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { name, description, start_date, end_date } = req.body;

        if (!name || !start_date || !end_date) {
            return res.status(400).json({ error: 'Name, start date, and end date are required' });
        }

        // Check if batch already exists
        const [existingBatch] = await pool.execute(
            'SELECT id FROM batches WHERE name = ?',
            [name]
        );

        if (existingBatch.length > 0) {
            return res.status(400).json({ error: 'Batch already exists' });
        }

        const [result] = await pool.execute(
            'INSERT INTO batches (name, description, start_date, end_date) VALUES (?, ?, ?, ?)',
            [name, description || null, start_date, end_date]
        );

        res.status(201).json({
            message: 'Batch created successfully',
            batch: {
                id: result.insertId,
                name,
                description,
                start_date,
                end_date,
                created_at: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Create batch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update batch (admin only)
app.put('/api/admin/batches/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;
        const { name, description, start_date, end_date, is_active } = req.body;

        if (!name || !start_date || !end_date) {
            return res.status(400).json({ error: 'Name, start date, and end date are required' });
        }

        // Check if batch exists
        const [existingBatch] = await pool.execute(
            'SELECT id FROM batches WHERE id = ?',
            [id]
        );

        if (existingBatch.length === 0) {
            return res.status(404).json({ error: 'Batch not found' });
        }

        // Check if name conflicts with other batches
        const [nameConflict] = await pool.execute(
            'SELECT id FROM batches WHERE name = ? AND id != ?',
            [name, id]
        );

        if (nameConflict.length > 0) {
            return res.status(400).json({ error: 'Batch name already exists' });
        }

        await pool.execute(
            'UPDATE batches SET name = ?, description = ?, start_date = ?, end_date = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [name, description || null, start_date, end_date, is_active !== undefined ? is_active : true, id]
        );

        res.json({ message: 'Batch updated successfully' });

    } catch (error) {
        console.error('Update batch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Deactivate batch (admin only) - alternative to deletion
app.put('/api/admin/batches/:id/deactivate', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;

        // Check if batch exists
        const [existingBatch] = await pool.execute(
            'SELECT id, name FROM batches WHERE id = ?',
            [id]
        );

        if (existingBatch.length === 0) {
            return res.status(404).json({ error: 'Batch not found' });
        }

        const batchName = existingBatch[0].name;

        // Deactivate the batch
        await pool.execute(
            'UPDATE batches SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [id]
        );

        res.json({ message: `Batch '${batchName}' deactivated successfully` });

    } catch (error) {
        console.error('Deactivate batch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete batch (admin only)
app.delete('/api/admin/batches/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;

        // Check if batch exists
        const [existingBatch] = await pool.execute(
            'SELECT id, name FROM batches WHERE id = ?',
            [id]
        );

        if (existingBatch.length === 0) {
            return res.status(404).json({ error: 'Batch not found' });
        }

        const batchName = existingBatch[0].name;

        // Check for dependencies before deletion
        const [studentAssignments] = await pool.execute(
            'SELECT COUNT(*) as count FROM student_batch_assignments WHERE batch_id = ?',
            [id]
        );

        const [evaluatorAssignments] = await pool.execute(
            'SELECT COUNT(*) as count FROM evaluator_batch_assignments WHERE batch_id = ?',
            [id]
        );

        const [techAssignments] = await pool.execute(
            'SELECT COUNT(*) as count FROM batch_technology_assignments WHERE batch_id = ?',
            [id]
        );

        const [studentTechAssignments] = await pool.execute(
            'SELECT COUNT(*) as count FROM student_technology_assignments WHERE batch_id = ?',
            [id]
        );

        const [evaluatorTechAssignments] = await pool.execute(
            'SELECT COUNT(*) as count FROM evaluator_technology_assignments WHERE batch_id = ?',
            [id]
        );

        const [evaluatorRoundAssignments] = await pool.execute(
            'SELECT COUNT(*) as count FROM evaluator_round_assignments WHERE batch_id = ?',
            [id]
        );

        // If there are dependencies, return a more informative error
        const dependencies = [];
        if (studentAssignments[0].count > 0) {
            dependencies.push(`${studentAssignments[0].count} student assignments`);
        }
        if (evaluatorAssignments[0].count > 0) {
            dependencies.push(`${evaluatorAssignments[0].count} evaluator assignments`);
        }
        if (techAssignments[0].count > 0) {
            dependencies.push(`${techAssignments[0].count} technology assignments`);
        }
        if (studentTechAssignments[0].count > 0) {
            dependencies.push(`${studentTechAssignments[0].count} student-technology assignments`);
        }
        if (evaluatorTechAssignments[0].count > 0) {
            dependencies.push(`${evaluatorTechAssignments[0].count} evaluator-technology assignments`);
        }
        res.json({ message: `Batch '${batchName}' deleted successfully` });
        
    } catch (error) {
        console.error('Delete batch error:', error);
        
        // Handle specific database errors
        if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_NO_REFERENCED_ROW_2') {
            console.log(`⚠️ [SERVER] Foreign key constraint error for batch '${batchName}'`);
            return res.status(400).json({ 
                error: `Cannot delete batch '${batchName}' because it is referenced by other records. Please remove all dependencies first.`,
                suggestion: "Remove all evaluator assignments, student assignments, and technology assignments for this batch first.",
                sqlState: error.sqlState,
                errorCode: error.code
            });
        }
        
        res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});

// Delete all dependencies by batch (admin only)
app.delete('/api/admin/evaluation-round-assignments/by-batch/:batchId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { batchId } = req.params;
        await pool.execute('DELETE FROM evaluator_round_assignments WHERE batch_id = ?', [batchId]);
        res.json({ message: 'Evaluation round assignments deleted successfully' });
    } catch (error) {
        console.error('Delete evaluation round assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/admin/batch-tech-assignments/by-batch/:batchId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { batchId } = req.params;
        await pool.execute('DELETE FROM batch_technology_assignments WHERE batch_id = ?', [batchId]);
        res.json({ message: 'Batch technology assignments deleted successfully' });
    } catch (error) {
        console.error('Delete batch tech assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/admin/student-tech-assignments/by-batch/:batchId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { batchId } = req.params;
        await pool.execute('DELETE FROM student_technology_assignments WHERE batch_id = ?', [batchId]);
        res.json({ message: 'Student technology assignments deleted successfully' });
    } catch (error) {
        console.error('Delete student tech assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/admin/evaluator-tech-assignments/by-batch/:batchId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { batchId } = req.params;
        await pool.execute('DELETE FROM evaluator_technology_assignments WHERE batch_id = ?', [batchId]);
        res.json({ message: 'Evaluator technology assignments deleted successfully' });
    } catch (error) {
        console.error('Delete evaluator tech assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/admin/student-assignments/by-batch/:batchId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { batchId } = req.params;
        await pool.execute('DELETE FROM student_batch_assignments WHERE batch_id = ?', [batchId]);
        res.json({ message: 'Student assignments deleted successfully' });
    } catch (error) {
        console.error('Delete student assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/admin/evaluator-assignments/by-batch/:batchId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { batchId } = req.params;
        await pool.execute('DELETE FROM evaluator_batch_assignments WHERE batch_id = ?', [batchId]);
        res.json({ message: 'Evaluator assignments deleted successfully' });
    } catch (error) {
        console.error('Delete evaluator assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Replace evaluator in batch
app.post('/api/admin/assignments/evaluator-batch/replace', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { evaluator_id, batch_id } = req.body;

        if (!evaluator_id || !batch_id) {
            return res.status(400).json({ error: 'Evaluator ID and Batch ID are required' });
        }

        // Get batch name for logging
        const [batchInfo] = await pool.execute(
            'SELECT name FROM batches WHERE id = ?',
            [batch_id]
        );
        const batchName = batchInfo[0]?.name || 'Unknown';

        // Get evaluator names
        const [existingEvaluatorQuery] = await pool.execute(
            'SELECT evaluator_id FROM evaluator_batch_assignments WHERE batch_id = ?',
            [batch_id]
        );

        if (existingEvaluatorQuery.length === 0) {
            return res.status(404).json({ error: 'No evaluator assigned to this batch' });
        }

        const [oldEvaluatorInfo] = await pool.execute(
            'SELECT username, full_name FROM users WHERE id = ?',
            [existingEvaluatorQuery[0].evaluator_id]
        );

        const [newEvaluatorInfo] = await pool.execute(
            'SELECT username, full_name FROM users WHERE id = ?',
            [evaluator_id]
        );

        const oldEvaluatorName = oldEvaluatorInfo[0]?.full_name || oldEvaluatorInfo[0]?.username || 'Unknown';
        const newEvaluatorName = newEvaluatorInfo[0]?.full_name || newEvaluatorInfo[0]?.username || 'Unknown';

        // Replace the evaluator
        await pool.execute(
            'UPDATE evaluator_batch_assignments SET evaluator_id = ?, assigned_by = ? WHERE batch_id = ?',
            [evaluator_id, req.user.userId, batch_id]
        );

        console.log(`✅ [SERVER] Evaluator replaced in batch '${batchName}': '${oldEvaluatorName}' → '${newEvaluatorName}'`);

        res.status(200).json({
            message: `Evaluator '${oldEvaluatorName}' replaced with '${newEvaluatorName}' in batch '${batchName}'`,
            oldEvaluator: {
                evaluatorId: existingEvaluatorQuery[0].evaluator_id,
                evaluatorName: oldEvaluatorName
            },
            newEvaluator: {
                evaluatorId: evaluator_id,
                evaluatorName: newEvaluatorName
            },
            batch: {
                batchId: batch_id,
                batchName: batchName
            }
        });

    } catch (error) {
        console.error('Replace evaluator error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all assignments (admin only)
app.get('/api/admin/assignments', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        // Get all assignment data with details
        const [studentBatchAssignments] = await pool.execute(`
            SELECT sba.id, sba.assigned_at, 
                   u1.username as student_name, u1.full_name as student_full_name,
                   b.name as batch_name, b.id as batch_id,
                   u2.username as assigned_by_name
            FROM student_batch_assignments sba
            JOIN users u1 ON sba.student_id = u1.id
            JOIN batches b ON sba.batch_id = b.id
            JOIN users u2 ON sba.assigned_by = u2.id
            ORDER BY sba.assigned_at DESC
        `);

        const [evaluatorBatchAssignments] = await pool.execute(`
            SELECT eba.id, eba.assigned_at,
                   u1.username as evaluator_name, u1.full_name as evaluator_full_name,
                   b.name as batch_name, b.id as batch_id,
                   u2.username as assigned_by_name
            FROM evaluator_batch_assignments eba
            JOIN users u1 ON eba.evaluator_id = u1.id
            JOIN batches b ON eba.batch_id = b.id
            JOIN users u2 ON eba.assigned_by = u2.id
            ORDER BY eba.assigned_at DESC
        `);

        const [studentTechAssignments] = await pool.execute(`
            SELECT sta.id, sta.assigned_at,
                   u1.username as student_name, u1.full_name as student_full_name,
                   t.name as technology_name, t.id as technology_id,
                   b.name as batch_name, b.id as batch_id,
                   u2.username as assigned_by_name
            FROM student_technology_assignments sta
            JOIN users u1 ON sta.student_id = u1.id
            JOIN technologies t ON sta.technology_id = t.id
            JOIN batches b ON sta.batch_id = b.id
            JOIN users u2 ON sta.assigned_by = u2.id
            ORDER BY sta.assigned_at DESC
        `);

        const [evaluatorTechAssignments] = await pool.execute(`
            SELECT eta.id, eta.assigned_at,
                   u1.username as evaluator_name, u1.full_name as evaluator_full_name,
                   t.name as technology_name, t.id as technology_id,
                   b.name as batch_name, b.id as batch_id,
                   u2.username as assigned_by_name
            FROM evaluator_technology_assignments eta
            JOIN users u1 ON eta.evaluator_id = u1.id
            JOIN technologies t ON eta.technology_id = t.id
            JOIN batches b ON eta.batch_id = b.id
            JOIN users u2 ON eta.assigned_by = u2.id
            ORDER BY eta.assigned_at DESC
        `);

        res.json({
            studentBatchAssignments,
            evaluatorBatchAssignments,
            studentTechAssignments,
            evaluatorTechAssignments
        });

    } catch (error) {
        console.error('Get assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Assign student to batch
app.post('/api/admin/assignments/student-batch', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 POST /api/admin/assignments/student-batch - User role:', req.user.role);
        
        if (req.user.role !== 'admin') {
            console.log('❌ Access denied - user role:', req.user.role);
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { student_id, batch_id } = req.body;

        if (!student_id || !batch_id) {
            return res.status(400).json({ error: 'Student ID and Batch ID are required' });
        }

        // Check if assignment already exists
        const [existingAssignment] = await pool.execute(
            'SELECT id FROM student_batch_assignments WHERE student_id = ? AND batch_id = ?',
            [student_id, batch_id]
        );

        if (existingAssignment.length > 0) {
            return res.status(400).json({ error: 'Student is already assigned to this batch' });
        }

        const [result] = await pool.execute(
            'INSERT INTO student_batch_assignments (student_id, batch_id, assigned_by) VALUES (?, ?, ?)',
            [student_id, batch_id, 1]
        );

        res.status(201).json({
            message: 'Student assigned to batch successfully',
            assignmentId: result.insertId
        });

    } catch (error) {
        console.error('Assign student to batch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Assign evaluator to batch
app.post('/api/admin/assignments/evaluator-batch', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { evaluator_id, batch_id } = req.body;

        if (!evaluator_id || !batch_id) {
            return res.status(400).json({ error: 'Evaluator ID and Batch ID are required' });
        }

        // Check if batch already has an evaluator assigned
        const [existingEvaluator] = await pool.execute(
            'SELECT id, evaluator_id FROM evaluator_batch_assignments WHERE batch_id = ?',
            [batch_id]
        );

        // Get batch name for error message
        const [batchInfo] = await pool.execute(
            'SELECT name FROM batches WHERE id = ?',
            [batch_id]
        );
        const batchName = batchInfo[0]?.name || 'Unknown';

        if (existingEvaluator.length > 0) {
            console.log('🔍 [SERVER] Conflict detected - batch already has evaluator:', existingEvaluator);
            
            // Get the name of the existing evaluator
            const [evaluatorInfo] = await pool.execute(
                'SELECT username, full_name FROM users WHERE id = ?',
                [existingEvaluator[0].evaluator_id]
            );
            
            // Get the name of the new evaluator
            const [newEvaluatorInfo] = await pool.execute(
                'SELECT username, full_name FROM users WHERE id = ?',
                [evaluator_id]
            );
            
            const existingEvaluatorName = evaluatorInfo[0]?.full_name || evaluatorInfo[0]?.username || 'Unknown';
            const newEvaluatorName = newEvaluatorInfo[0]?.full_name || newEvaluatorInfo[0]?.username || 'Unknown';
            
            console.log('🔍 [SERVER] Existing evaluator:', existingEvaluatorName);
            console.log('🔍 [SERVER] New evaluator:', newEvaluatorName);
            console.log('🔍 [SERVER] Returning 409 conflict status');
            
            return res.status(409).json({ 
                error: `Batch '${batchName}' already has evaluator '${existingEvaluatorName}' assigned.`,
                message: `Do you want to replace '${existingEvaluatorName}' with '${newEvaluatorName}'?`,
                conflict: true,
                existingAssignment: {
                    evaluatorId: existingEvaluator[0].evaluator_id,
                    evaluatorName: existingEvaluatorName,
                    batchId: batch_id,
                    batchName: batchName
                },
                newEvaluator: {
                    evaluatorId: evaluator_id,
                    evaluatorName: newEvaluatorName
                },
                options: {
                    replace: true,
                    cancel: true
                }
            });
        }

        const [result] = await pool.execute(
            'INSERT INTO evaluator_batch_assignments (evaluator_id, batch_id, assigned_by) VALUES (?, ?, ?)',
            [evaluator_id, batch_id, 1]
        );

        res.status(201).json({
            message: 'Evaluator assigned to batch successfully',
            assignmentId: result.insertId
        });

    } catch (error) {
        console.error('Assign evaluator to batch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Assign student to technology
app.post('/api/admin/assignments/student-technology', authenticateToken, async (req, res) => {
    try {
        console.log('Student-technology assignment request:', {
            user: req.user,
            body: req.body
        });
        
        if (req.user.role !== 'admin') {
            console.log('Access denied - user role:', req.user.role);
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { student_id, technology_id, batch_id } = req.body;

        if (!student_id || !technology_id || !batch_id) {
            return res.status(400).json({ error: 'Student ID, Technology ID, and Batch ID are required' });
        }

        // Check if assignment already exists
        const [existingAssignment] = await pool.execute(
            'SELECT id FROM student_technology_assignments WHERE student_id = ? AND technology_id = ? AND batch_id = ?',
            [student_id, technology_id, batch_id]
        );

        if (existingAssignment.length > 0) {
            return res.status(400).json({ error: 'Student is already assigned to this technology in this batch' });
        }

        const [result] = await pool.execute(
            'INSERT INTO student_technology_assignments (student_id, technology_id, batch_id, assigned_by) VALUES (?, ?, ?, ?)',
            [student_id, technology_id, batch_id, req.user.userId || 1]
        );

        res.status(201).json({
            message: 'Student assigned to technology successfully',
            assignmentId: result.insertId
        });

    } catch (error) {
        console.error('Assign student to technology error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Assign evaluator to technology
app.post('/api/admin/assignments/evaluator-technology', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { evaluator_id, technology_id, batch_id } = req.body;

        if (!evaluator_id || !technology_id || !batch_id) {
            return res.status(400).json({ error: 'Evaluator ID, Technology ID, and Batch ID are required' });
        }

        // Check if assignment already exists
        const [existingAssignment] = await pool.execute(
            'SELECT id FROM evaluator_technology_assignments WHERE evaluator_id = ? AND technology_id = ? AND batch_id = ?',
            [evaluator_id, technology_id, batch_id]
        );

        if (existingAssignment.length > 0) {
            return res.status(400).json({ error: 'Evaluator is already assigned to this technology in this batch' });
        }

        const [result] = await pool.execute(
            'INSERT INTO evaluator_technology_assignments (evaluator_id, technology_id, batch_id, assigned_by) VALUES (?, ?, ?, ?)',
            [evaluator_id, technology_id, batch_id, 1]
        );

        res.status(201).json({
            message: 'Evaluator assigned to technology successfully',
            assignmentId: result.insertId
        });

    } catch (error) {
        console.error('Assign evaluator to technology error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Remove assignment
app.delete('/api/admin/assignments/:type/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { type, id } = req.params;
        let tableName, idColumn;

        switch (type) {
            case 'student-batch':
                tableName = 'student_batch_assignments';
                idColumn = 'id';
                break;
            case 'evaluator-batch':
                tableName = 'evaluator_batch_assignments';
                idColumn = 'id';
                break;
            case 'student-technology':
                tableName = 'student_technology_assignments';
                idColumn = 'id';
                break;
            case 'evaluator-technology':
                tableName = 'evaluator_technology_assignments';
                idColumn = 'id';
                break;
            default:
                return res.status(400).json({ error: 'Invalid assignment type' });
        }

        const [result] = await pool.execute(`DELETE FROM ${tableName} WHERE ${idColumn} = ?`, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        res.json({ message: 'Assignment removed successfully' });

    } catch (error) {
        console.error('Remove assignment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get assignment data for dropdowns
app.get('/api/admin/assignment-data', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 GET /api/admin/assignment-data - User role:', req.user.role);
        
        if (req.user.role !== 'admin') {
            console.log('❌ Access denied - user role:', req.user.role);
            return res.status(403).json({ error: 'Admin access required' });
        }
        // Get students
        const [students] = await pool.execute(
            'SELECT id, username, full_name FROM users WHERE role = ? ORDER BY username',
            ['student']
        );

        // Get evaluators
        const [evaluators] = await pool.execute(
            'SELECT id, username, full_name FROM users WHERE role = ? ORDER BY username',
            ['evaluator']
        );

        // Get batches
        const [batches] = await pool.execute(
            'SELECT id, name FROM batches WHERE is_active = ? ORDER BY name',
            [true]
        );

        // Get technologies
        const [technologies] = await pool.execute(
            'SELECT id, name FROM technologies WHERE is_active = ? ORDER BY name',
            [true]
        );

        res.json({
            students,
            evaluators,
            batches,
            technologies
        });

    } catch (error) {
        console.error('Get assignment data error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Student endpoints (fetch real database data)
app.get('/api/student/batch-assignments', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }
        
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('JWT decoded successfully for batch:', decoded); // Debug full token content
        } catch (jwtError) {
            console.error('JWT verification error:', jwtError);
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        
        if (decoded.role !== 'student') {
            return res.status(403).json({ error: 'Student access required' });
        }
        
        const userId = decoded.userId;
        console.log('Student User ID:', userId); // Debug log

        if (!userId) {
            console.error('User ID is undefined, decoded token:', decoded);
            return res.status(500).json({ error: 'User ID not found in token' });
        }

        const [assignments] = await pool.execute(`
            SELECT 
                b.id as batch_id,
                b.name as batch_name,
                b.description,
                b.start_date,
                b.end_date,
                b.is_active,
                sba.assigned_at,
                u.full_name as evaluator_name,
                u.email as evaluator_email
            FROM student_batch_assignments sba
            JOIN batches b ON sba.batch_id = b.id
            LEFT JOIN evaluator_batch_assignments eba ON b.id = eba.batch_id
            LEFT JOIN users u ON eba.evaluator_id = u.id
            WHERE sba.student_id = ?
            ORDER BY sba.assigned_at DESC
        `, [userId]);

        res.json(assignments);

    } catch (error) {
        console.error('Get student batch assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/student/technology-assignments', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }
        
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('JWT decoded successfully for tech:', decoded); // Debug full token content
        } catch (jwtError) {
            console.error('JWT verification error:', jwtError);
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        
        if (decoded.role !== 'student') {
            return res.status(403).json({ error: 'Student access required' });
        }
        
        const userId = decoded.userId;
        console.log('Student User ID for tech:', userId); // Debug log

        if (!userId) {
            console.error('User ID is undefined for tech, decoded token:', decoded);
            return res.status(500).json({ error: 'User ID not found in token' });
        }

        const [assignments] = await pool.execute(`
            SELECT 
                t.id as technology_id,
                t.name as technology_name,
                t.description as technology_description,
                b.id as batch_id,
                b.name as batch_name,
                sta.assigned_at
            FROM student_technology_assignments sta
            JOIN technologies t ON sta.technology_id = t.id
            JOIN batches b ON sta.batch_id = b.id
            WHERE sta.student_id = ?
            ORDER BY sta.assigned_at DESC
        `, [userId]);

        res.json(assignments);

    } catch (error) {
        console.error('Get student technology assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get batch technologies
app.get('/api/student/batch-technologies/:batchId', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }
        
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (jwtError) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        
        if (decoded.role !== 'student') {
            return res.status(403).json({ error: 'Student access required' });
        }
        
        const batchId = req.params.batchId;
        const userId = decoded.userId;

        // Verify student is assigned to this batch
        const [batchCheck] = await pool.execute(
            'SELECT id FROM student_batch_assignments WHERE student_id = ? AND batch_id = ?',
            [userId, batchId]
        );

        if (batchCheck.length === 0) {
            return res.status(403).json({ error: 'Not assigned to this batch' });
        }

        const [technologies] = await pool.execute(`
            SELECT 
                t.id as technology_id,
                t.name as technology_name,
                t.description as technology_description,
                bta.assigned_at
            FROM batch_technology_assignments bta
            JOIN technologies t ON bta.technology_id = t.id
            WHERE bta.batch_id = ?
            ORDER BY t.name
        `, [batchId]);

        res.json(technologies);

    } catch (error) {
        console.error('Get batch technologies error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Evaluator endpoints (fetch real database data)
app.get('/api/evaluator/batch-assignments', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 GET /api/evaluator/batch-assignments - User role:', req.user.role);
        console.log('🔍 User ID:', req.user?.userId);
        console.log('🔍 User username:', req.user?.username);
        
        if (req.user.role !== 'evaluator') {
            console.log('❌ Access denied - user role:', req.user.role);
            return res.status(403).json({ error: 'Evaluator access required' });
        }
        
        const userId = req.user.userId;
        console.log('🔍 [SERVER] Getting batch assignments for evaluator ID:', userId);
        console.log('🔍 [SERVER] User info:', req.user);

        if (!userId) {
            console.error('User ID is undefined, decoded token:', req.user);
            return res.status(500).json({ error: 'User ID not found in token' });
        }

        const [assignments] = await pool.execute(`
            SELECT 
                b.id as batch_id,
                b.name as batch_name,
                b.description,
                b.start_date,
                b.end_date,
                b.is_active,
                eba.assigned_at,
                (SELECT COUNT(*) FROM student_batch_assignments sba WHERE sba.batch_id = b.id) as student_count
            FROM evaluator_batch_assignments eba
            JOIN batches b ON eba.batch_id = b.id
            WHERE eba.evaluator_id = ?
            ORDER BY eba.assigned_at DESC
        `, [userId]);

        console.log('📊 [SERVER] Batch assignments found:', assignments);
        console.log('📊 [SERVER] Number of assignments:', assignments.length);
        res.json(assignments);

    } catch (error) {
        console.error('Get evaluator batch assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/evaluator/technology-assignments', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }
        
        const userId = req.user.userId;
        console.log('🔍 [SERVER] Getting technology assignments for evaluator ID:', userId);
        console.log('🔍 [SERVER] User info:', req.user);

        if (!userId) {
            console.error('User ID is undefined for tech, decoded token:', req.user);
            return res.status(500).json({ error: 'User ID not found in token' });
        }

        const [assignments] = await pool.execute(`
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
            ORDER BY eta.assigned_at DESC
        `, [userId]);

        console.log('📊 [SERVER] Technology assignments found:', assignments);
        console.log('📊 [SERVER] Number of tech assignments:', assignments.length);
        res.json(assignments);

    } catch (error) {
        console.error('Get evaluator technology assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Initialize Urmila's assignments (temporary fix)
app.post('/api/admin/init-urmila-assignments', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        console.log('🔧 Initializing Urmila\'s assignments...');
        
        // Find Urmila's user ID
        const [userResult] = await pool.execute('SELECT id FROM users WHERE username = ?', ['urmila']);
        if (userResult.length === 0) {
            return res.status(404).json({ error: 'Urmila user not found' });
        }
        const urmilaId = userResult[0].id;
        console.log('👤 Found Urmila with ID:', urmilaId);

        // Get batch IDs
        const [batchResult] = await pool.execute('SELECT id, name FROM batches WHERE name IN (?, ?)', ['Batch 2024-Q1', 'Batch 2024-Q2']);
        const batches = batchResult;
        console.log('📚 Found batches:', batches);

        // Get technology IDs
        const [techResult] = await pool.execute('SELECT id, name FROM technologies WHERE name IN (?, ?, ?)', ['JavaScript', 'Python', 'React']);
        const technologies = techResult;
        console.log('💻 Found technologies:', technologies);

        // Clear existing assignments for Urmila
        await pool.execute('DELETE FROM evaluator_batch_assignments WHERE evaluator_id = ?', [urmilaId]);
        await pool.execute('DELETE FROM evaluator_technology_assignments WHERE evaluator_id = ?', [urmilaId]);
        console.log('🗑️ Cleared existing assignments');

        // Add batch assignments
        for (const batch of batches) {
            await pool.execute(
                'INSERT INTO evaluator_batch_assignments (evaluator_id, batch_id, assigned_by) VALUES (?, ?, ?)',
                [urmilaId, batch.id, 1]
            );
            console.log('✅ Added batch assignment:', batch.name);
        }

        // Add technology assignments
        for (const batch of batches) {
            for (const tech of technologies) {
                await pool.execute(
                    'INSERT INTO evaluator_technology_assignments (evaluator_id, technology_id, batch_id, assigned_by) VALUES (?, ?, ?, ?)',
                    [urmilaId, tech.id, batch.id, 1]
                );
                console.log('✅ Added tech assignment:', tech.name, 'to', batch.name);
            }
        }

        console.log('🎉 Urmila\'s assignments initialized successfully!');
        res.json({ success: true, message: 'Urmila\'s assignments initialized successfully' });

    } catch (error) {
        console.error('Error initializing Urmila assignments:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get batch students for evaluator
app.get('/api/evaluator/batch-students/:batchId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }
        
        const userId = req.user.userId;
        const batchId = req.params.batchId;

        // Verify evaluator is assigned to this batch
        const [batchCheck] = await pool.execute(
            'SELECT id FROM evaluator_batch_assignments WHERE evaluator_id = ? AND batch_id = ?',
            [userId, batchId]
        );

        if (batchCheck.length === 0) {
            return res.status(403).json({ error: 'Not assigned to this batch' });
        }

        const [students] = await pool.execute(`
            SELECT 
                u.id,
                u.username,
                u.email,
                u.full_name,
                sba.assigned_at
            FROM student_batch_assignments sba
            JOIN users u ON sba.student_id = u.id
            WHERE sba.batch_id = ?
            ORDER BY u.full_name
        `, [batchId]);

        res.json(students);

    } catch (error) {
        console.error('Get batch students error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get evaluation rounds for evaluator
app.get('/api/evaluator/evaluation-rounds', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }
        
        const userId = req.user.userId;
        console.log('🔍 [SERVER] Getting evaluation rounds for evaluator ID:', userId);

        if (!userId) {
            console.error('User ID is undefined for evaluation rounds, decoded token:', req.user);
            return res.status(500).json({ error: 'User ID not found in token' });
        }

        const [rounds] = await pool.execute(`
            SELECT 
                er.id as round_id,
                er.round_number,
                er.round_name,
                er.description,
                er.start_date,
                er.end_date,
                er.status,
                er.max_score,
                er.pass_score,
                er.duration_minutes,
                er.instructions,
                et.name as evaluation_type_name,
                et.icon as evaluation_type_icon,
                et.color as evaluation_type_color,
                b.id as batch_id,
                b.name as batch_name,
                era.assigned_at,
                era.is_active as assignment_active
            FROM evaluator_round_assignments era
            JOIN evaluation_rounds er ON era.evaluation_round_id = er.id
            JOIN evaluation_types et ON er.evaluation_type_id = et.id
            JOIN batches b ON era.batch_id = b.id
            WHERE era.evaluator_id = ? AND era.is_active = 1
            ORDER BY er.start_date DESC, er.round_number ASC
        `, [userId]);

        console.log('📊 [SERVER] Evaluation rounds found:', rounds);
        console.log('📊 [SERVER] Number of rounds:', rounds.length);
        res.json(rounds);

    } catch (error) {
        console.error('Get evaluator evaluation rounds error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get comprehensive evaluator data (batches, technologies, students, rounds)
app.get('/api/evaluator/dashboard-data', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }
        
        const userId = req.user.userId;
        console.log('🔍 [SERVER] Getting dashboard data for evaluator ID:', userId);

        if (!userId) {
            console.error('User ID is undefined for dashboard, decoded token:', req.user);
            return res.status(500).json({ error: 'User ID not found in token' });
        }

        // Get batches assigned to evaluator
        const [batches] = await pool.execute(`
            SELECT 
                b.id as batch_id,
                b.name as batch_name,
                b.description,
                b.start_date,
                b.end_date,
                b.is_active,
                eba.assigned_at,
                (SELECT COUNT(*) FROM student_batch_assignments sba WHERE sba.batch_id = b.id) as student_count
            FROM evaluator_batch_assignments eba
            JOIN batches b ON eba.batch_id = b.id
            WHERE eba.evaluator_id = ?
            ORDER BY b.name
        `, [userId]);

        // Get technologies assigned to evaluator with batch info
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

        // Get students assigned to evaluator's batches with their technologies
        const [students] = await pool.execute(`
            SELECT DISTINCT
                u.id as student_id,
                u.username,
                u.email,
                u.full_name,
                sba.batch_id,
                b.name as batch_name,
                sba.assigned_at as batch_assigned_at,
                GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ', ') as technologies
            FROM evaluator_batch_assignments eba
            JOIN student_batch_assignments sba ON eba.batch_id = sba.batch_id
            JOIN users u ON sba.student_id = u.id
            JOIN batches b ON sba.batch_id = b.id
            LEFT JOIN student_technology_assignments sta ON u.id = sta.student_id AND sba.batch_id = sta.batch_id
            LEFT JOIN technologies t ON sta.technology_id = t.id
            WHERE eba.evaluator_id = ?
            GROUP BY u.id, u.username, u.email, u.full_name, sba.batch_id, b.name, sba.assigned_at
            ORDER BY b.name, u.full_name
        `, [userId]);

        // Get evaluation rounds assigned to evaluator
        const [rounds] = await pool.execute(`
            SELECT 
                er.id as round_id,
                er.round_number,
                er.round_name,
                er.description,
                er.start_date,
                er.end_date,
                er.status,
                er.max_score,
                er.pass_score,
                er.duration_minutes,
                er.instructions,
                et.name as evaluation_type_name,
                et.icon as evaluation_type_icon,
                et.color as evaluation_type_color,
                b.id as batch_id,
                b.name as batch_name,
                era.assigned_at,
                era.is_active as assignment_active
            FROM evaluator_round_assignments era
            JOIN evaluation_rounds er ON era.evaluation_round_id = er.id
            JOIN evaluation_types et ON er.evaluation_type_id = et.id
            JOIN batches b ON era.batch_id = b.id
            WHERE era.evaluator_id = ? AND era.is_active = 1
            ORDER BY er.start_date DESC, er.round_number ASC
        `, [userId]);

        const dashboardData = {
            batches,
            technologies,
            students,
            rounds,
            summary: {
                total_batches: batches.length,
                total_technologies: technologies.length,
                total_students: students.length,
                total_rounds: rounds.length,
                active_batches: batches.filter(b => b.is_active).length
            }
        };

        console.log('📊 [SERVER] Dashboard data compiled for evaluator:', userId);
        console.log('📊 [SERVER] Summary:', dashboardData.summary);
        res.json(dashboardData);

    } catch (error) {
        console.error('Get evaluator dashboard data error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get technology students for evaluator
app.get('/api/evaluator/technology-students/:technologyId/:batchId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }
        
        const userId = req.user.userId;
        const { technologyId, batchId } = req.params;

        // Verify evaluator is assigned to this technology and batch
        const [assignmentCheck] = await pool.execute(
            'SELECT id FROM evaluator_technology_assignments WHERE evaluator_id = ? AND technology_id = ? AND batch_id = ?',
            [userId, technologyId, batchId]
        );

        if (assignmentCheck.length === 0) {
            return res.status(403).json({ error: 'Not assigned to this technology for this batch' });
        }

        const [students] = await pool.execute(`
            SELECT 
                u.id,
                u.username,
                u.email,
                u.full_name,
                sta.assigned_at
            FROM student_technology_assignments sta
            JOIN users u ON sta.student_id = u.id
            WHERE sta.technology_id = ? AND sta.batch_id = ?
            ORDER BY u.full_name
        `, [technologyId, batchId]);

        res.json(students);

    } catch (error) {
        console.error('Get technology students error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create new evaluation
app.post('/api/evaluator/evaluations/create', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }
        
        const evaluatorId = req.user.userId;
        const { studentId, technologyId, roundId, score, feedback } = req.body;

        // Validation
        if (!studentId || !technologyId || !roundId || score === undefined || !feedback) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (score < 0 || score > 100) {
            return res.status(400).json({ error: 'Score must be between 0 and 100' });
        }

        // Verify evaluator is assigned to this technology and round
        const [techAssignment] = await pool.execute(
            'SELECT id FROM evaluator_technology_assignments WHERE evaluator_id = ? AND technology_id = ?',
            [evaluatorId, technologyId]
        );

        if (techAssignment.length === 0) {
            return res.status(403).json({ error: 'Not assigned to this technology' });
        }

        const [roundAssignment] = await pool.execute(
            'SELECT id FROM evaluator_round_assignments WHERE evaluator_id = ? AND evaluation_round_id = ?',
            [evaluatorId, roundId]
        );

        if (roundAssignment.length === 0) {
            return res.status(403).json({ error: 'Not assigned to this evaluation round' });
        }

        // Check if evaluation already exists
        const [existingEvaluation] = await pool.execute(
            'SELECT id FROM evaluations WHERE evaluator_id = ? AND student_id = ? AND technology_id = ? AND evaluation_round_id = ?',
            [evaluatorId, studentId, technologyId, roundId]
        );

        if (existingEvaluation.length > 0) {
            return res.status(400).json({ error: 'Evaluation already exists for this student, technology, and round' });
        }

        // Create evaluation
        console.log('🔍 [SERVER] Creating evaluation with data:', {
            evaluatorId,
            studentId,
            technologyId,
            roundId,
            score,
            feedback
        });

        // Get batch_id from technology assignment
        const [batchInfo] = await pool.execute(
            'SELECT batch_id FROM evaluator_technology_assignments WHERE evaluator_id = ? AND technology_id = ?',
            [evaluatorId, technologyId]
        );

        if (batchInfo.length === 0) {
            return res.status(403).json({ error: 'No batch assignment found for this technology' });
        }

        const batchId = batchInfo[0].batch_id;

        const [result] = await pool.execute(`
            INSERT INTO evaluations (
                evaluator_id, 
                student_id, 
                technology_id, 
                batch_id,
                evaluation_round_id, 
                score, 
                feedback, 
                status, 
                created_at, 
                updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Completed', NOW(), NOW())
        `, [evaluatorId, studentId, technologyId, batchId, roundId, score, feedback]);

        console.log('✅ [SERVER] Evaluation created:', result.insertId);
        console.log('📊 [SERVER] Evaluation details:', {
            evaluatorId,
            studentId,
            technologyId,
            roundId,
            score,
            feedback
        });

        res.status(201).json({ 
            message: 'Evaluation created successfully',
            evaluationId: result.insertId
        });

    } catch (error) {
        console.error('Create evaluation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get student evaluations
app.get('/api/student/evaluations', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'student') {
            return res.status(403).json({ error: 'Student access required' });
        }

        const studentId = req.user.userId;
        console.log('📊 [SERVER] Loading evaluations for student:', studentId);

        const [evaluations] = await pool.execute(`
            SELECT 
                e.id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                e.updated_at,
                u.full_name as evaluator_name,
                u.email as evaluator_email,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN users u ON e.evaluator_id = u.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            WHERE e.student_id = ?
            ORDER BY e.created_at DESC
        `, [studentId]);

        console.log('✅ [SERVER] Found evaluations:', evaluations.length);

        res.json(evaluations);

    } catch (error) {
        console.error('Get student evaluations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get student's evaluations from evaluated_student table (Student only)
app.get('/api/student/evaluations-from-evaluated-table', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 [SERVER] Getting evaluations from evaluated_student table for student:', req.user.userId);
        
        // Check if user is a student
        if (req.user.role !== 'student') {
            return res.status(403).json({ error: 'Student access required' });
        }

        // Get evaluations from evaluated_student table for this student
        const [evaluations] = await pool.execute(`
            SELECT 
                ese.id,
                ese.score,
                ese.feedback,
                ese.evaluation_date,
                ese.status,
                ese.round_name,
                u.full_name as evaluator_name,
                u.username as evaluator_username,
                t.name as technology_name,
                t.description as technology_description,
                b.name as batch_name,
                b.description as batch_description
            FROM evaluated_student ese
            LEFT JOIN users u ON ese.evaluator_id = u.id
            LEFT JOIN technologies t ON ese.technology_id = t.id
            LEFT JOIN batches b ON ese.batch_id = b.id
            WHERE ese.student_id = ?
            ORDER BY ese.evaluation_date DESC
        `, [req.user.userId]);

        console.log('✅ [SERVER] Found evaluations from evaluated_student table:', evaluations.length);

        // Calculate statistics
        let stats = {};
        if (evaluations.length > 0) {
            const totalEvaluations = evaluations.length;
            const averageScore = evaluations.reduce((sum, evaluation) => sum + evaluation.score, 0) / totalEvaluations;
            const highestScore = Math.max(...evaluations.map(evaluation => evaluation.score));
            const lowestScore = Math.min(...evaluations.map(evaluation => evaluation.score));
            
            stats = {
                totalEvaluations,
                averageScore: parseFloat(averageScore.toFixed(2)),
                highestScore,
                lowestScore
            };
        }

        res.json({
            success: true,
            evaluations: evaluations,
            stats: stats,
            message: `Found ${evaluations.length} evaluations from evaluated_student table`
        });

    } catch (error) {
        console.error('❌ [SERVER] Error getting evaluations from evaluated_student table:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: 'Failed to load evaluations from evaluated_student table'
        });
    }
});

// Get evaluation summary report (Admin only)
app.get('/api/admin/evaluations/summary', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 [ADMIN] Generating evaluation summary report...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        // Get all evaluations with complete details
        const [evaluations] = await pool.execute(`
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                e.completed_at,
                u_s.username as student_username,
                u_s.full_name as student_name,
                u_e.username as evaluator_username,
                u_e.full_name as evaluator_name,
                t.name as technology_name,
                b.name as batch_name
            FROM evaluations e
            LEFT JOIN users u_s ON e.student_id = u_s.id
            LEFT JOIN users u_e ON e.evaluator_id = u_e.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            ORDER BY e.created_at DESC
        `);

        console.log('✅ [ADMIN] Found evaluations for summary:', evaluations.length);

        // Calculate summary statistics
        let totalEvaluations = evaluations.length;
        let averageScore = 0;
        let highestScore = 0;
        let lowestScore = 100;
        let excellentCount = 0;
        let goodCount = 0;
        let needsImprovementCount = 0;

        if (totalEvaluations > 0) {
            const scores = evaluations.map(e => parseFloat(e.score) || 0);
            averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            highestScore = Math.max(...scores);
            lowestScore = Math.min(...scores);

            // Count score categories
            excellentCount = scores.filter(score => score >= 80).length;
            goodCount = scores.filter(score => score >= 60 && score < 80).length;
            needsImprovementCount = scores.filter(score => score < 60).length;
        }

        // Calculate evaluator statistics
        const evaluatorStats = {};
        evaluations.forEach(evaluation => {
            const evaluatorName = evaluation.evaluator_name || evaluation.evaluator_username || 'Unknown';
            if (!evaluatorStats[evaluatorName]) {
                evaluatorStats[evaluatorName] = {
                    name: evaluatorName,
                    evaluations: 0,
                    totalScore: 0
                };
            }
            evaluatorStats[evaluatorName].evaluations++;
            evaluatorStats[evaluatorName].totalScore += parseFloat(evaluation.score) || 0;
        });

        // Convert to array and calculate averages
        const evaluators = Object.values(evaluatorStats).map(stat => ({
            name: stat.name,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0
        }));

        const summaryData = {
            totalEvaluations,
            averageScore,
            highestScore,
            lowestScore,
            statistics: {
                excellent: excellentCount,
                good: goodCount,
                needsImprovement: needsImprovementCount,
                evaluators: evaluators
            },
            generatedAt: new Date().toISOString()
        };

        res.json({
            success: true,
            ...summaryData,
            message: `Summary report generated with ${totalEvaluations} evaluations`
        });

    } catch (error) {
        console.error('❌ [ADMIN] Error generating summary report:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: 'Failed to generate summary report'
        });
    }
});

// Get detailed evaluation report (Admin only)
app.get('/api/admin/evaluations/detailed', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 [ADMIN] Generating detailed evaluation report...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        // Get all evaluations with complete details
        const [evaluations] = await pool.execute(`
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.evaluation_round_id,
                e.score,
                e.grade,
                e.feedback,
                e.status,
                e.assigned_at,
                e.started_at,
                e.completed_at,
                e.created_at,
                u_s.username as student_username,
                u_s.full_name as student_name,
                u_e.username as evaluator_username,
                u_e.full_name as evaluator_name,
                t.name as technology_name,
                t.description as technology_description,
                b.name as batch_name,
                b.description as batch_description,
                er.round_name
            FROM evaluations e
            LEFT JOIN users u_s ON e.student_id = u_s.id
            LEFT JOIN users u_e ON e.evaluator_id = u_e.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            ORDER BY e.created_at DESC
        `);

        console.log('✅ [ADMIN] Found evaluations for detailed report:', evaluations.length);

        // Calculate detailed statistics
        let totalEvaluations = evaluations.length;
        let averageScore = 0;
        let highestScore = 0;
        let lowestScore = 100;
        let excellentCount = 0;
        let goodCount = 0;
        let needsImprovementCount = 0;

        if (totalEvaluations > 0) {
            const scores = evaluations.map(e => parseFloat(e.score) || 0);
            averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            highestScore = Math.max(...scores);
            lowestScore = Math.min(...scores);

            // Count score categories
            excellentCount = scores.filter(score => score >= 80).length;
            goodCount = scores.filter(score => score >= 60 && score < 80).length;
            needsImprovementCount = scores.filter(score => score < 60).length;
        }

        // Calculate evaluator statistics
        const evaluatorStats = {};
        evaluations.forEach(evaluation => {
            const evaluatorName = evaluation.evaluator_name || evaluation.evaluator_username || 'Unknown';
            if (!evaluatorStats[evaluatorName]) {
                evaluatorStats[evaluatorName] = {
                    name: evaluatorName,
                    evaluations: 0,
                    totalScore: 0,
                    excellent: 0,
                    good: 0,
                    needsImprovement: 0
                };
            }
            const score = parseFloat(evaluation.score) || 0;
            evaluatorStats[evaluatorName].evaluations++;
            evaluatorStats[evaluatorName].totalScore += score;
            
            if (score >= 80) evaluatorStats[evaluatorName].excellent++;
            else if (score >= 60) evaluatorStats[evaluatorName].good++;
            else evaluatorStats[evaluatorName].needsImprovement++;
        });

        // Convert to array and calculate averages
        const evaluators = Object.values(evaluatorStats).map(stat => ({
            name: stat.name,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0,
            excellent: stat.excellent,
            good: stat.good,
            needsImprovement: stat.needsImprovement
        }));

        const detailedData = {
            totalEvaluations,
            averageScore,
            highestScore,
            lowestScore,
            evaluations: evaluations,
            statistics: {
                excellent: excellentCount,
                good: goodCount,
                needsImprovement: needsImprovementCount,
                evaluators: evaluators
            },
            generatedAt: new Date().toISOString()
        };

        res.json({
            success: true,
            ...detailedData,
            message: `Detailed report generated with ${totalEvaluations} evaluations`
        });

    } catch (error) {
        console.error('❌ [ADMIN] Error generating detailed report:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: 'Failed to generate detailed report'
        });
    }
});

// Get evaluations for a specific student (evaluator only)
app.get('/api/evaluator/student-evaluations/:studentId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }

        const evaluatorId = req.user.userId;
        const studentId = req.params.studentId;

        // Validate student ID
        if (!studentId || isNaN(studentId)) {
            return res.status(400).json({ error: 'Invalid student ID' });
        }

        // Get student evaluations with complete details
        const [evaluations] = await pool.execute(`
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
                e.updated_at,
                u.full_name as evaluator_name,
                s.full_name as student_name,
                s.email as student_email,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name,
                er.description as round_description
            FROM evaluations e
            LEFT JOIN users u ON e.evaluator_id = u.id
            LEFT JOIN users s ON e.student_id = s.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            WHERE e.student_id = ?
            ORDER BY e.created_at DESC
        `, [studentId]);

        // Get student details
        const [studentDetails] = await pool.execute(`
            SELECT id, username, full_name, email, role
            FROM users 
            WHERE id = ? AND role = 'student'
        `, [studentId]);

        if (studentDetails.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        // Format evaluation data
        const formattedEvaluations = evaluations.map(eval => ({
            id: eval.id,
            score: eval.score,
            feedback: eval.feedback,
            status: eval.status,
            created_at: eval.created_at,
            updated_at: eval.updated_at,
            evaluator: {
                id: eval.evaluator_id,
                name: eval.evaluator_name
            },
            technology: {
                id: eval.technology_id,
                name: eval.technology_name
            },
            batch: {
                id: eval.batch_id,
                name: eval.batch_name
            },
            round: {
                id: eval.evaluation_round_id,
                name: eval.round_name,
                description: eval.round_description
            }
        }));

        res.json({
            student: studentDetails[0],
            evaluations: formattedEvaluations,
            summary: {
                total_evaluations: evaluations.length,
                average_score: evaluations.length > 0 ? 
                    (evaluations.reduce((sum, eval) => sum + parseFloat(eval.score || 0), 0) / evaluations.length).toFixed(2) : 0,
                completed_evaluations: evaluations.filter(e => e.status === 'Completed').length,
                pending_evaluations: evaluations.filter(e => e.status === 'Pending').length
            }
        });

    } catch (error) {
        console.error('Get student evaluations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Evaluation Types endpoints
app.get('/api/admin/evaluation-types', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [types] = await pool.execute(`
            SELECT 
                id, name, description, icon, color, is_active,
                created_at
            FROM evaluation_types 
            ORDER BY name
        `);

        res.json(types);

    } catch (error) {
        console.error('Get evaluation types error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get single evaluation type (admin only)
app.get('/api/admin/evaluation-types/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [types] = await pool.execute(
            'SELECT id, name, description, icon, color, is_active, created_at FROM evaluation_types WHERE id = ?',
            [req.params.id]
        );

        if (types.length === 0) {
            return res.status(404).json({ error: 'Evaluation type not found' });
        }

        res.json(types[0]);

    } catch (error) {
        console.error('Get evaluation type error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get evaluators (admin only)
app.get('/api/admin/evaluators', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [evaluators] = await pool.execute(
            'SELECT id, username, full_name FROM users WHERE role = ? ORDER BY full_name',
            ['evaluator']
        );

        res.json(evaluators);

    } catch (error) {
        console.error('Get evaluators error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/admin/evaluation-types/create', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { name, description, icon, color } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Evaluation type name is required' });
        }

        const [result] = await pool.execute(
            'INSERT INTO evaluation_types (name, description, icon, color, created_by) VALUES (?, ?, ?, ?, ?)',
            [name, description || null, icon || '📋', color || '#007bff', req.user.userId]
        );

        res.status(201).json({
            message: 'Evaluation type created successfully',
            typeId: result.insertId
        });

    } catch (error) {
        console.error('Create evaluation type error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Evaluation type with this name already exists' });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Evaluation Rounds endpoints
app.get('/api/admin/evaluation-rounds', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [rounds] = await pool.execute(`
            SELECT 
                er.id, er.round_number, er.round_name, er.description,
                er.start_date, er.end_date, er.status, er.max_score, 
                er.pass_score, er.duration_minutes, er.instructions,
                er.is_mandatory, er.created_at,
                et.name as evaluation_type_name, et.icon, et.color
            FROM evaluation_rounds er
            JOIN evaluation_types et ON er.evaluation_type_id = et.id
            ORDER BY et.name, er.round_number
        `);

        res.json(rounds);

    } catch (error) {
        console.error('Get evaluation rounds error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get single evaluation round (admin only)
app.get('/api/admin/evaluation-rounds/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [rounds] = await pool.execute(`
            SELECT 
                er.id, er.round_number, er.round_name, er.description,
                er.start_date, er.end_date, er.status, er.max_score, 
                er.pass_score, er.duration_minutes, er.instructions,
                er.is_mandatory, er.created_at,
                et.name as evaluation_type_name, et.icon, et.color
            FROM evaluation_rounds er
            JOIN evaluation_types et ON er.evaluation_type_id = et.id
            WHERE er.id = ?
        `, [req.params.id]);

        if (rounds.length === 0) {
            return res.status(404).json({ error: 'Evaluation round not found' });
        }

        res.json(rounds[0]);

    } catch (error) {
        console.error('Get evaluation round error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/admin/evaluation-rounds/create', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { 
            evaluation_type_id, round_number, round_name, description,
            start_date, end_date, status, max_score, pass_score,
            duration_minutes, instructions, is_mandatory 
        } = req.body;

        if (!evaluation_type_id || !round_number || !round_name) {
            return res.status(400).json({ error: 'Evaluation type, round number, and round name are required' });
        }

        const [result] = await pool.execute(`
            INSERT INTO evaluation_rounds (
                evaluation_type_id, round_number, round_name, description,
                start_date, end_date, status, max_score, pass_score,
                duration_minutes, instructions, is_mandatory, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            evaluation_type_id, round_number, round_name, description,
            start_date, end_date, status || 'Active', max_score || 100, pass_score || 60,
            duration_minutes || 60, instructions, is_mandatory || 0, req.user.userId
        ]);

        res.status(201).json({
            message: 'Evaluation round created successfully',
            roundId: result.insertId
        });

    } catch (error) {
        console.error('Create evaluation round error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Round with this number already exists for this evaluation type' });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Evaluator-Round Assignment endpoints
app.get('/api/admin/evaluator-round-assignments', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 GET /api/admin/evaluator-round-assignments - User role:', req.user.role);
        
        if (req.user.role !== 'admin') {
            console.log('❌ Access denied - user role:', req.user.role);
            return res.status(403).json({ error: 'Admin access required' });
        }

        console.log('📡 Executing evaluator assignments query...');
        
        // Simplified query to debug the issue - removed non-existent 'era.notes' column
        const [assignments] = await pool.execute(`
            SELECT 
                era.id, era.assigned_at, era.is_active,
                u.username as evaluator_name, u.full_name as evaluator_full_name,
                er.round_name, er.round_number,
                et.name as evaluation_type_name, et.icon, et.color,
                b.name as batch_name,
                assigned_by.username as assigned_by_name
            FROM evaluator_round_assignments era
            LEFT JOIN users u ON era.evaluator_id = u.id
            LEFT JOIN evaluation_rounds er ON era.evaluation_round_id = er.id
            LEFT JOIN evaluation_types et ON er.evaluation_type_id = et.id
            LEFT JOIN batches b ON era.batch_id = b.id
            LEFT JOIN users assigned_by ON era.assigned_by = assigned_by.id
            ORDER BY et.name, er.round_number, b.name, u.full_name
        `).catch(error => {
            console.error('❌ Database query error:', error);
            console.error('❌ SQL Error details:', {
                code: error.code,
                errno: error.errno,
                sqlMessage: error.sqlMessage,
                sqlState: error.sqlState
            });
            throw error;
        });

        console.log('📊 Evaluator assignments query result:', assignments);
        res.json(assignments);

    } catch (error) {
        console.error('Get evaluator round assignments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create evaluator round assignment
app.post('/api/admin/evaluator-round-assignments/create', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { evaluator_id, evaluation_round_id, batch_id } = req.body;

        if (!evaluator_id || !evaluation_round_id || !batch_id) {
            return res.status(400).json({ error: 'Evaluator, evaluation round, and batch are required' });
        }

        const [result] = await pool.execute(`
            INSERT INTO evaluator_round_assignments (
                evaluator_id, evaluation_round_id, batch_id, assigned_by
            ) VALUES (?, ?, ?, ?)
        `, [evaluator_id, evaluation_round_id, batch_id, req.user.userId]);

        res.status(201).json({
            message: 'Evaluator assignment created successfully',
            assignmentId: result.insertId
        });

    } catch (error) {
        console.error('Create evaluator assignment error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Assignment already exists' });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

app.post('/api/admin/evaluator-round-assignments/assign', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { evaluator_id, evaluation_round_id, batch_id, notes } = req.body;

        if (!evaluator_id || !evaluation_round_id || !batch_id) {
            return res.status(400).json({ error: 'Evaluator ID, Evaluation Round ID, and Batch ID are required' });
        }

        // Check if assignment already exists
        const [existingAssignment] = await pool.execute(
            'SELECT id FROM evaluator_round_assignments WHERE evaluator_id = ? AND evaluation_round_id = ? AND batch_id = ?',
            [evaluator_id, evaluation_round_id, batch_id]
        );

        if (existingAssignment.length > 0) {
            return res.status(400).json({ error: 'Evaluator is already assigned to this round for this batch' });
        }

        const [result] = await pool.execute(
            'INSERT INTO evaluator_round_assignments (evaluator_id, evaluation_round_id, batch_id, assigned_by, notes) VALUES (?, ?, ?, ?, ?)',
            [evaluator_id, evaluation_round_id, batch_id, req.user.userId, notes || null]
        );

        res.status(201).json({
            message: 'Evaluator assigned to evaluation round successfully',
            assignmentId: result.insertId
        });

    } catch (error) {
        console.error('Assign evaluator to round error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/admin/evaluator-round-assignments/:id', authenticateToken, async (req, res) => {
    try {
        console.log('🗑️ [SERVER] DELETE request received for assignment ID:', req.params.id);
        console.log('🗑️ [SERVER] User making request:', req.user);
        console.log('🗑️ [SERVER] User role:', req.user.role);
        
        if (req.user.role !== 'admin') {
            console.log('❌ [SERVER] Access denied - user is not admin');
            return res.status(403).json({ error: 'Admin access required' });
        }

        const assignmentId = req.params.id;
        console.log('🗑️ [SERVER] Attempting to delete assignment:', assignmentId);

        // First check if assignment exists
        const [checkResult] = await pool.execute(
            'SELECT id FROM evaluator_round_assignments WHERE id = ?',
            [assignmentId]
        );
        console.log('🗑️ [SERVER] Assignment exists check:', checkResult.length > 0);

        if (checkResult.length === 0) {
            console.log('❌ [SERVER] Assignment not found:', assignmentId);
            return res.status(404).json({ error: 'Assignment not found' });
        }

        const [result] = await pool.execute(
            'DELETE FROM evaluator_round_assignments WHERE id = ?',
            [assignmentId]
        );

        console.log('🗑️ [SERVER] Delete result:', result);
        console.log('🗑️ [SERVER] Affected rows:', result.affectedRows);

        if (result.affectedRows === 0) {
            console.log('❌ [SERVER] No rows affected - assignment not deleted');
            return res.status(404).json({ error: 'Assignment not found' });
        }

        console.log('✅ [SERVER] Assignment deleted successfully:', assignmentId);
        res.json({ message: 'Evaluator assignment removed successfully' });

    } catch (error) {
        console.error('❌ [SERVER] Delete evaluator round assignment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Activate Evaluator Assignment
app.put('/api/admin/evaluator-round-assignments/:id/activate', authenticateToken, async (req, res) => {
    try {
        console.log('✅ [SERVER] Activate assignment request for ID:', req.params.id);
        console.log('✅ [SERVER] User making request:', req.user);
        console.log('✅ [SERVER] User role:', req.user.role);
        
        if (req.user.role !== 'admin') {
            console.log('❌ [SERVER] Access denied - user is not admin');
            return res.status(403).json({ error: 'Admin access required' });
        }

        const assignmentId = req.params.id;
        console.log('✅ [SERVER] Attempting to activate assignment:', assignmentId);

        // First check if assignment exists
        const [checkResult] = await pool.execute(
            'SELECT id FROM evaluator_round_assignments WHERE id = ?',
            [assignmentId]
        );
        console.log('✅ [SERVER] Assignment exists check:', checkResult.length > 0);

        if (checkResult.length === 0) {
            console.log('❌ [SERVER] Assignment not found:', assignmentId);
            return res.status(404).json({ error: 'Assignment not found' });
        }

        const [result] = await pool.execute(
            'UPDATE evaluator_round_assignments SET is_active = 1 WHERE id = ?',
            [assignmentId]
        );

        console.log('✅ [SERVER] Activate result:', result);
        console.log('✅ [SERVER] Affected rows:', result.affectedRows);

        if (result.affectedRows === 0) {
            console.log('❌ [SERVER] No rows affected - assignment not activated');
            return res.status(404).json({ error: 'Assignment not found' });
        }

        console.log('✅ [SERVER] Assignment activated successfully:', assignmentId);
        res.json({ message: 'Evaluator assignment activated successfully' });

    } catch (error) {
        console.error('❌ [SERVER] Activate evaluator round assignment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get single evaluator round assignment
app.get('/api/admin/evaluator-round-assignments/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [assignments] = await pool.execute(`
            SELECT 
                era.id, era.assigned_at, era.is_active,
                era.evaluator_id, era.evaluation_round_id, era.batch_id,
                u.username as evaluator_name, u.full_name as evaluator_full_name,
                er.round_name, er.round_number,
                et.name as evaluation_type_name, et.icon, et.color,
                b.name as batch_name,
                assigned_by.username as assigned_by_name
            FROM evaluator_round_assignments era
            LEFT JOIN users u ON era.evaluator_id = u.id
            LEFT JOIN evaluation_rounds er ON era.evaluation_round_id = er.id
            LEFT JOIN evaluation_types et ON er.evaluation_type_id = et.id
            LEFT JOIN batches b ON era.batch_id = b.id
            LEFT JOIN users assigned_by ON era.assigned_by = assigned_by.id
            WHERE era.id = ?
            ORDER BY et.name, er.round_number, b.name, u.full_name
        `, [req.params.id]);

        if (assignments.length === 0) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        res.json(assignments[0]);

    } catch (error) {
        console.error('Get single evaluator round assignment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update evaluator round assignment (admin only)
app.put('/api/admin/evaluator-round-assignments/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;
        const { evaluator_id, evaluation_round_id, batch_id } = req.body;

        console.log('🔧 PUT Request - ID:', id, 'type:', typeof id);
        console.log('🔧 PUT Request - Body:', { evaluator_id, evaluation_round_id, batch_id });
        console.log('🔧 PUT Request - Body types:', { 
            evaluator_id: typeof evaluator_id, 
            evaluation_round_id: typeof evaluation_round_id, 
            batch_id: typeof batch_id 
        });

        if (!evaluator_id || !evaluation_round_id || !batch_id) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if assignment exists
        const [existingAssignment] = await pool.execute(
            'SELECT id, evaluator_id, evaluation_round_id, batch_id FROM evaluator_round_assignments WHERE id = ?',
            [id]
        );

        if (existingAssignment.length === 0) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        // Check if values are actually changing
        const currentAssignment = existingAssignment[0];
        const isSameValues = 
            currentAssignment.evaluator_id == evaluator_id &&
            currentAssignment.evaluation_round_id == evaluation_round_id &&
            currentAssignment.batch_id == batch_id;

        console.log('🔍 Current assignment:', currentAssignment);
        console.log('🔍 New values:', { evaluator_id, evaluation_round_id, batch_id });
        console.log('🔍 Same values check:', isSameValues);

        if (isSameValues) {
            console.log('ℹ️ No changes detected, returning success');
            return res.json({ message: 'Assignment updated successfully (no changes needed)' });
        }

        // Check for duplicate assignment (excluding current assignment)
        console.log('🔍 Checking duplicates with params:', [evaluator_id, evaluation_round_id, batch_id, id]);
        const [duplicateCheck] = await pool.execute(`
            SELECT id FROM evaluator_round_assignments 
            WHERE evaluator_id = ? AND evaluation_round_id = ? AND batch_id = ? AND id != ?
        `, [evaluator_id, evaluation_round_id, batch_id, id]);

        console.log('🔍 Duplicate check result:', duplicateCheck);
        console.log('🔍 Duplicate check length:', duplicateCheck.length);

        if (duplicateCheck.length > 0) {
            console.log('❌ Duplicate found, returning error');
            return res.status(400).json({ error: 'This assignment already exists' });
        }

        // Update the assignment
        await pool.execute(`
            UPDATE evaluator_round_assignments 
            SET evaluator_id = ?, evaluation_round_id = ?, batch_id = ?
            WHERE id = ?
        `, [evaluator_id, evaluation_round_id, batch_id, id]);

        res.json({ message: 'Assignment updated successfully' });

    } catch (error) {
        console.error('Update evaluator round assignment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update Evaluation Type (admin only)
app.put('/api/admin/evaluation-types/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;
        const { name, description, icon, color, is_active } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Evaluation type name is required' });
        }

        // Check if evaluation type exists
        const [existingType] = await pool.execute(
            'SELECT id FROM evaluation_types WHERE id = ?',
            [id]
        );

        if (existingType.length === 0) {
            return res.status(404).json({ error: 'Evaluation type not found' });
        }

        // Check if name conflicts with other types
        const [nameConflict] = await pool.execute(
            'SELECT id FROM evaluation_types WHERE name = ? AND id != ?',
            [name, id]
        );

        if (nameConflict.length > 0) {
            return res.status(400).json({ error: 'Evaluation type name already exists' });
        }

        await pool.execute(
            'UPDATE evaluation_types SET name = ?, description = ?, icon = ?, color = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [name, description || null, icon || '📋', color || '#007bff', is_active !== undefined ? is_active : true, id]
        );

        res.json({ message: 'Evaluation type updated successfully' });

    } catch (error) {
        console.error('Update evaluation type error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete Evaluation Type (admin only)
app.delete('/api/admin/evaluation-types/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;

        // Check if evaluation type exists
        const [existingType] = await pool.execute(
            'SELECT id FROM evaluation_types WHERE id = ?',
            [id]
        );

        if (existingType.length === 0) {
            return res.status(404).json({ error: 'Evaluation type not found' });
        }

        // Check if there are rounds using this type
        const [roundsUsingType] = await pool.execute(
            'SELECT id FROM evaluation_rounds WHERE evaluation_type_id = ?',
            [id]
        );

        if (roundsUsingType.length > 0) {
            return res.status(400).json({ error: 'Cannot delete evaluation type - it is being used by evaluation rounds' });
        }

        await pool.execute('DELETE FROM evaluation_types WHERE id = ?', [id]);

        res.json({ message: 'Evaluation type deleted successfully' });

    } catch (error) {
        console.error('Delete evaluation type error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update Evaluation Round (admin only)
app.put('/api/admin/evaluation-rounds/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;
        const { 
            evaluation_type_id, round_number, round_name, description,
            start_date, end_date, status, max_score, pass_score,
            duration_minutes, instructions, is_mandatory 
        } = req.body;

        if (!evaluation_type_id || !round_number || !round_name) {
            return res.status(400).json({ error: 'Evaluation type, round number, and round name are required' });
        }

        // Check if evaluation round exists
        const [existingRound] = await pool.execute(
            'SELECT id FROM evaluation_rounds WHERE id = ?',
            [id]
        );

        if (existingRound.length === 0) {
            return res.status(404).json({ error: 'Evaluation round not found' });
        }

        // Check for conflicts with other rounds
        const [roundConflict] = await pool.execute(
            'SELECT id FROM evaluation_rounds WHERE evaluation_type_id = ? AND round_number = ? AND id != ?',
            [evaluation_type_id, round_number, id]
        );

        if (roundConflict.length > 0) {
            return res.status(400).json({ error: 'Round with this number already exists for this evaluation type' });
        }

        await pool.execute(`
            UPDATE evaluation_rounds SET 
                evaluation_type_id = ?, round_number = ?, round_name = ?, description = ?,
                start_date = ?, end_date = ?, status = ?, max_score = ?, pass_score = ?,
                duration_minutes = ?, instructions = ?, is_mandatory = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [
            evaluation_type_id, round_number, round_name, description,
            start_date, end_date, status || 'Active', max_score || 100, pass_score || 60,
            duration_minutes || 60, instructions, is_mandatory || false, id
        ]);

        res.json({ message: 'Evaluation round updated successfully' });

    } catch (error) {
        console.error('Update evaluation round error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete Evaluation Round (admin only)
app.delete('/api/admin/evaluation-rounds/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;

        // Check if evaluation round exists
        const [existingRound] = await pool.execute(
            'SELECT id FROM evaluation_rounds WHERE id = ?',
            [id]
        );

        if (existingRound.length === 0) {
            return res.status(404).json({ error: 'Evaluation round not found' });
        }

        // Check if there are assignments using this round
        const [assignmentsUsingRound] = await pool.execute(
            'SELECT id FROM evaluator_round_assignments WHERE evaluation_round_id = ?',
            [id]
        );

        if (assignmentsUsingRound.length > 0) {
            // Delete assignments first, then delete the round
            console.log(`🔍 [SERVER] Found ${assignmentsUsingRound.length} assignments using this round, deleting them first...`);
            
            await pool.execute(
                'DELETE FROM evaluator_round_assignments WHERE evaluation_round_id = ?',
                [id]
            );
            
            console.log('✅ [SERVER] Deleted assignments for evaluation round');
        }

        // Also delete any evaluations that reference this round
        const [evaluationsUsingRound] = await pool.execute(
            'SELECT id FROM evaluations WHERE evaluation_round_id = ?',
            [id]
        );

        if (evaluationsUsingRound.length > 0) {
            console.log(`🔍 [SERVER] Found ${evaluationsUsingRound.length} evaluations using this round, deleting them first...`);
            
            await pool.execute(
                'DELETE FROM evaluations WHERE evaluation_round_id = ?',
                [id]
            );
            
            console.log('✅ [SERVER] Deleted evaluations for evaluation round');
        }

        await pool.execute('DELETE FROM evaluation_rounds WHERE id = ?', [id]);

        res.json({ message: 'Evaluation round deleted successfully' });

    } catch (error) {
        console.error('Delete evaluation round error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Public evaluation rounds endpoint (for authenticated users)
app.get('/api/evaluation-rounds', authenticateToken, async (req, res) => {
    try {
        const [rounds] = await pool.execute(`
            SELECT 
                er.*,
                et.name as type_name,
                et.icon as type_icon,
                et.color as type_color,
                u.username as created_by_name
            FROM evaluation_rounds er
            LEFT JOIN evaluation_types et ON er.evaluation_type_id = et.id
            LEFT JOIN users u ON er.created_by = u.id
            ORDER BY er.start_date DESC
        `);
        
        res.json(rounds);
    } catch (error) {
        console.error('Get evaluation rounds error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Public evaluation types endpoint (for authenticated users)
app.get('/api/evaluation-types', authenticateToken, async (req, res) => {
    try {
        const [types] = await pool.execute(`
            SELECT 
                et.*,
                u.username as created_by_name
            FROM evaluation_types et
            LEFT JOIN users u ON et.created_by = u.id
            WHERE et.is_active = true
            ORDER BY et.name
        `);
        
        res.json(types);
    } catch (error) {
        console.error('Get evaluation types error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Start server
async function startServer() {
    await testConnection();
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log('Available endpoints:');
        console.log('  POST /api/auth/register - Register new user');
        console.log('  POST /api/auth/login - Login user');
        console.log('  GET  /api/auth/me - Get current user (protected)');
        console.log('  POST /api/admin/users/create - Create user (admin only)');
        console.log('  GET  /api/users - Get all users (admin only)');
        console.log('  POST /api/auth/logout - Logout user');
        console.log('  GET  /api/admin/technologies - Get all technologies (admin only)');
        console.log('  POST /api/admin/technologies/create - Create technology (admin only)');
        console.log('  PUT  /api/admin/technologies/:id - Update technology (admin only)');
        console.log('  DELETE /api/admin/technologies/:id - Delete technology (admin only)');
        console.log('  GET  /api/admin/batches - Get all batches (admin only)');
        console.log('  POST /api/admin/batches/create - Create batch (admin only)');
        console.log('  PUT  /api/admin/batches/:id - Update batch (admin only)');
        console.log('  DELETE /api/admin/batches/:id - Delete batch (admin only)');
        console.log('  GET  /api/admin/assignments - Get all assignments (admin only)');
        console.log('  POST /api/admin/assignments/student-batch - Assign student to batch');
        console.log('  POST /api/admin/assignments/evaluator-batch - Assign evaluator to batch');
        console.log('  POST /api/admin/assignments/student-technology - Assign student to technology');
        console.log('  POST /api/admin/assignments/evaluator-technology - Assign evaluator to technology');
        console.log('  DELETE /api/admin/assignments/:type/:id - Remove assignment');
        console.log('  GET  /api/admin/assignment-data - Get assignment data for dropdowns');
        console.log('  GET  /api/admin/evaluations/pending - Get pending evaluations (admin only)');
        console.log('  GET  /api/admin/evaluations/completed - Get completed evaluations (admin only)');
    });
}

// Evaluation Management endpoints (admin only)
app.get('/api/admin/evaluations/pending', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { batch_id, technology_id } = req.query;
        let query = `
            SELECT 
                e.id, e.student_id, e.evaluator_id, e.technology_id, e.batch_id,
                e.evaluation_round_id, e.status, e.assigned_at, e.started_at, e.completed_at,
                s.full_name as student_name, s.email as student_email,
                ev.full_name as evaluator_name, ev.email as evaluator_email,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN users s ON e.student_id = s.id
            LEFT JOIN users ev ON e.evaluator_id = ev.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            WHERE e.status = 'Pending'
        `;
        
        const params = [];
        if (batch_id) {
            query += ' AND e.batch_id = ?';
            params.push(batch_id);
        }
        if (technology_id) {
            query += ' AND e.technology_id = ?';
            params.push(technology_id);
        }
        
        query += ' ORDER BY e.assigned_at DESC';

        const [evaluations] = await pool.execute(query, params);
        res.json(evaluations);

    } catch (error) {
        console.error('Get pending evaluations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/admin/evaluations/completed', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { batch_id, technology_id } = req.query;
        let query = `
            SELECT 
                e.id, e.student_id, e.evaluator_id, e.technology_id, e.batch_id,
                e.evaluation_round_id, e.score, e.grade, e.feedback, e.status,
                e.assigned_at, e.started_at, e.completed_at,
                s.full_name as student_name, s.email as student_email,
                ev.full_name as evaluator_name, ev.email as evaluator_email,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN users s ON e.student_id = s.id
            LEFT JOIN users ev ON e.evaluator_id = ev.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            WHERE e.status = 'Completed'
        `;
        
        const params = [];
        if (batch_id) {
            query += ' AND e.batch_id = ?';
            params.push(batch_id);
        }
        if (technology_id) {
            query += ' AND e.technology_id = ?';
            params.push(technology_id);
        }
        
        query += ' ORDER BY e.completed_at DESC';

        const [evaluations] = await pool.execute(query, params);
        res.json(evaluations);

    } catch (error) {
        console.error('Get completed evaluations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Admin Report Generation Endpoints

// Generate evaluation summary report
app.post('/api/admin/reports/generate/summary', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { report_name, data_range_start, data_range_end } = req.body;
        const adminId = req.user.userId;

        // Get evaluation statistics
        const [stats] = await pool.execute(`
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
            ${data_range_start ? 'AND DATE(e.created_at) >= ?' : ''}
            ${data_range_end ? 'AND DATE(e.created_at) <= ?' : ''}
        `, data_range_start && data_range_end ? [data_range_start, data_range_end] : data_range_start ? [data_range_start] : data_range_end ? [data_range_end] : []);

        // Get batch-wise statistics
        const [batchStats] = await pool.execute(`
            SELECT 
                b.name as batch_name,
                COUNT(e.id) as total_evaluations,
                COUNT(DISTINCT e.student_id) as total_students,
                AVG(e.score) as average_score
            FROM evaluations e
            LEFT JOIN batches b ON e.batch_id = b.id
            WHERE e.score IS NOT NULL
            ${data_range_start ? 'AND DATE(e.created_at) >= ?' : ''}
            ${data_range_end ? 'AND DATE(e.created_at) <= ?' : ''}
            GROUP BY e.batch_id, b.name
            ORDER BY average_score DESC
        `, data_range_start && data_range_end ? [data_range_start, data_range_end] : data_range_start ? [data_range_start] : data_range_end ? [data_range_end] : []);

        // Get technology-wise statistics
        const [techStats] = await pool.execute(`
            SELECT 
                t.name as technology_name,
                COUNT(e.id) as total_evaluations,
                COUNT(DISTINCT e.student_id) as total_students,
                AVG(e.score) as average_score
            FROM evaluations e
            LEFT JOIN technologies t ON e.technology_id = t.id
            WHERE e.score IS NOT NULL
            ${data_range_start ? 'AND DATE(e.created_at) >= ?' : ''}
            ${data_range_end ? 'AND DATE(e.created_at) <= ?' : ''}
            GROUP BY e.technology_id, t.name
            ORDER BY average_score DESC
        `, data_range_start && data_range_end ? [data_range_start, data_range_end] : data_range_start ? [data_range_start] : data_range_end ? [data_range_end] : []);

        const reportData = {
            summary: stats[0],
            batch_statistics: batchStats,
            technology_statistics: techStats,
            generated_at: new Date().toISOString(),
            data_range: {
                start: data_range_start,
                end: data_range_end
            }
        };

        // Save report to database
        const [result] = await pool.execute(`
            INSERT INTO evaluation_reports (
                report_name, report_type, description, generated_by, 
                data_range_start, data_range_end, total_evaluations, 
                average_score, total_students, total_evaluators, 
                status, report_data
            ) VALUES (?, 'summary', ?, ?, ?, ?, ?, ?, ?, ?, 'Completed', ?)
        `, [
            report_name || 'Evaluation Summary Report',
            `Summary report generated on ${new Date().toLocaleDateString()}`,
            adminId,
            data_range_start || null,
            data_range_end || null,
            stats[0].total_evaluations,
            Number(stats[0].average_score).toFixed(2),
            stats[0].total_students,
            stats[0].total_evaluators,
            JSON.stringify(reportData)
        ]);

        res.json({
            success: true,
            report_id: result.insertId,
            message: 'Summary report generated successfully',
            data: reportData
        });

    } catch (error) {
        console.error('Generate summary report error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Generate detailed evaluation report
app.post('/api/admin/reports/generate/detailed', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { report_name, batch_id, technology_id, evaluator_id } = req.body;
        const adminId = req.user.userId;

        let whereClause = 'WHERE e.score IS NOT NULL';
        const params = [];

        if (batch_id) {
            whereClause += ' AND e.batch_id = ?';
            params.push(batch_id);
        }
        if (technology_id) {
            whereClause += ' AND e.technology_id = ?';
            params.push(technology_id);
        }
        if (evaluator_id) {
            whereClause += ' AND e.evaluator_id = ?';
            params.push(evaluator_id);
        }

        // Get detailed evaluation data
        const [evaluations] = await pool.execute(`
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
            ${whereClause}
            ORDER BY e.created_at DESC
        `, params);

        const reportData = {
            evaluations: evaluations,
            summary: {
                total_evaluations: evaluations.length,
                total_students: [...new Set(evaluations.map(e => e.student_id))].length,
                total_evaluators: [...new Set(evaluations.map(e => e.evaluator_id))].length,
                average_score: evaluations.length > 0 ? 
                    (evaluations.reduce((sum, e) => sum + parseFloat(e.score || 0), 0) / evaluations.length).toFixed(2) : 0
            },
            generated_at: new Date().toISOString(),
            filters: {
                batch_id: batch_id || null,
                technology_id: technology_id || null,
                evaluator_id: evaluator_id || null
            }
        };

        // Save report to database
        const [result] = await pool.execute(`
            INSERT INTO evaluation_reports (
                report_name, report_type, description, generated_by, 
                total_evaluations, average_score, total_students, 
                total_evaluators, status, report_data
            ) VALUES (?, 'detailed', ?, ?, ?, ?, ?, ?, 'Completed', ?)
        `, [
            report_name || 'Detailed Evaluation Report',
            `Detailed report with ${evaluations.length} evaluations`,
            adminId,
            evaluations.length,
            reportData.summary.average_score,
            reportData.summary.total_students,
            reportData.summary.total_evaluators,
            JSON.stringify(reportData)
        ]);

        res.json({
            success: true,
            report_id: result.insertId,
            message: 'Detailed report generated successfully',
            data: reportData
        });

    } catch (error) {
        console.error('Generate detailed report error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all generated reports
app.get('/api/admin/reports', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [reports] = await pool.execute(`
            SELECT 
                er.id,
                er.report_name,
                er.report_type,
                er.description,
                er.generated_at,
                er.total_evaluations,
                er.average_score,
                er.total_students,
                er.total_evaluators,
                er.status,
                er.file_format,
                u.full_name as generated_by_name
            FROM evaluation_reports er
            LEFT JOIN users u ON er.generated_by = u.id
            ORDER BY er.generated_at DESC
        `);

        res.json(reports);

    } catch (error) {
        console.error('Get reports error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get specific report details
app.get('/api/admin/reports/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { id } = req.params;

        const [reports] = await pool.execute(`
            SELECT 
                er.*,
                u.full_name as generated_by_name
            FROM evaluation_reports er
            LEFT JOIN users u ON er.generated_by = u.id
            WHERE er.id = ?
        `, [id]);

        if (reports.length === 0) {
            return res.status(404).json({ error: 'Report not found' });
        }

        const report = reports[0];
        report.report_data = JSON.parse(report.report_data || '{}');

        res.json(report);

    } catch (error) {
        console.error('Get report details error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get evaluated students for evaluator
app.get('/api/evaluator/evaluated-students', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }

        const evaluatorId = req.user.userId;

        // Get evaluated students for this evaluator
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
            WHERE es.evaluator_id = ?
            ORDER BY es.evaluated_at DESC
        `, [evaluatorId]);

        // Get summary statistics
        const [summary] = await pool.execute(`
            SELECT 
                COUNT(*) as total_evaluated,
                AVG(es.score) as average_score,
                COUNT(DISTINCT es.student_id) as unique_students,
                COUNT(DISTINCT es.technology_id) as technologies_evaluated,
                MAX(es.score) as highest_score,
                MIN(es.score) as lowest_score
            FROM evaluated_students es
            WHERE es.evaluator_id = ?
        `, [evaluatorId]);

        res.json({
            evaluated_students: evaluatedStudents,
            summary: {
                total_evaluated: summary[0].total_evaluated,
                average_score: summary[0].average_score ? Number(summary[0].average_score).toFixed(2) : 0,
                unique_students: summary[0].unique_students,
                technologies_evaluated: summary[0].technologies_evaluated,
                highest_score: summary[0].highest_score || 0,
                lowest_score: summary[0].lowest_score || 0
            }
        });

    } catch (error) {
        console.error('Get evaluated students error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Add evaluation to evaluated_students (called after evaluation submission)
app.post('/api/evaluator/add-to-evaluated', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }

        const { evaluation_id, student_id, technology_id, batch_id, evaluation_round_id, score, feedback } = req.body;
        const evaluatorId = req.user.userId;

        // Check if already exists
        const [existing] = await pool.execute(`
            SELECT id FROM evaluated_students 
            WHERE evaluator_id = ? AND evaluation_id = ?
        `, [evaluatorId, evaluation_id]);

        if (existing.length > 0) {
            return res.status(400).json({ error: 'Student already in evaluated list' });
        }

        // Add to evaluated_students
        const [result] = await pool.execute(`
            INSERT INTO evaluated_students (
                evaluator_id, student_id, evaluation_id, technology_id, 
                batch_id, evaluation_round_id, score, feedback, status, evaluated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Completed', NOW())
        `, [evaluatorId, student_id, evaluation_id, technology_id, batch_id, evaluation_round_id, score, feedback]);

        res.json({
            success: true,
            message: 'Student added to evaluated list successfully',
            evaluated_id: result.insertId
        });

    } catch (error) {
        console.error('Add to evaluated error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get student profile with evaluations
app.get('/api/evaluator/student-profile/:studentId', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'evaluator') {
            return res.status(403).json({ error: 'Evaluator access required' });
        }

        const evaluatorId = req.user.userId;
        const { studentId } = req.params;

        // Get student basic information
        const [studentInfo] = await pool.execute(`
            SELECT id, full_name, email, username, created_at
            FROM users 
            WHERE id = ? AND role = 'student'
        `, [studentId]);

        if (studentInfo.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        // Get student's batch assignments
        const [batchAssignments] = await pool.execute(`
            SELECT sba.id, b.name as batch_name, b.description, b.start_date, b.end_date
            FROM student_batch_assignments sba
            LEFT JOIN batches b ON sba.batch_id = b.id
            WHERE sba.student_id = ?
            ORDER BY b.created_at DESC
        `, [studentId]);

        // Get all evaluations for this student by this evaluator
        const [evaluations] = await pool.execute(`
            SELECT 
                e.id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            WHERE e.student_id = ? AND e.evaluator_id = ?
            ORDER BY e.created_at DESC
        `, [studentId, evaluatorId]);

        // Get evaluation statistics
        const [stats] = await pool.execute(`
            SELECT 
                COUNT(*) as total_evaluations,
                AVG(e.score) as average_score,
                MAX(e.score) as highest_score,
                MIN(e.score) as lowest_score,
                COUNT(DISTINCT e.technology_id) as technologies_evaluated
            FROM evaluations e
            WHERE e.student_id = ? AND e.evaluator_id = ?
        `, [studentId, evaluatorId]);

        res.json({
            student: studentInfo[0],
            batch_assignments: batchAssignments,
            evaluations: evaluations,
            statistics: {
                total_evaluations: stats[0].total_evaluations,
                average_score: stats[0].average_score ? Number(stats[0].average_score).toFixed(2) : 0,
                highest_score: stats[0].highest_score || 0,
                lowest_score: stats[0].lowest_score || 0,
                technologies_evaluated: stats[0].technologies_evaluated || 0
            }
        });

    } catch (error) {
        console.error('Get student profile error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get pending evaluations (Admin/Evaluator)
app.get('/api/evaluations/pending', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 Getting pending evaluations for user:', req.user.role, req.user.userId);
        
        const { batch_id, technology_id } = req.query;
        
        let query = `
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                e.assigned_at,
                u_s.username as student_username,
                u_s.full_name as student_name,
                u_e.username as evaluator_username,
                u_e.full_name as evaluator_name,
                t.name as technology_name,
                b.name as batch_name
            FROM evaluations e
            LEFT JOIN users u_s ON e.student_id = u_s.id
            LEFT JOIN users u_e ON e.evaluator_id = u_e.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            WHERE e.status = 'Pending'
        `;
        
        const params = [];
        
        // Add filters based on user role and query parameters
        if (req.user.role === 'evaluator') {
            query += ' AND e.evaluator_id = ?';
            params.push(req.user.userId);
        }
        
        if (batch_id) {
            query += ' AND e.batch_id = ?';
            params.push(batch_id);
        }
        
        if (technology_id) {
            query += ' AND e.technology_id = ?';
            params.push(technology_id);
        }
        
        query += ' ORDER BY e.created_at DESC';
        
        const [evaluations] = await pool.execute(query, params);
        
        console.log('✅ Found pending evaluations:', evaluations.length);
        
        res.json(evaluations);

    } catch (error) {
        console.error('Get pending evaluations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get completed evaluations (Admin/Evaluator)
app.get('/api/evaluations/completed', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 Getting completed evaluations for user:', req.user.role, req.user.userId);
        
        let query = `
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                e.completed_at,
                u_s.username as student_username,
                u_s.full_name as student_name,
                u_e.username as evaluator_username,
                u_e.full_name as evaluator_name,
                t.name as technology_name,
                b.name as batch_name
            FROM evaluations e
            LEFT JOIN users u_s ON e.student_id = u_s.id
            LEFT JOIN users u_e ON e.evaluator_id = u_e.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            WHERE e.status = 'Completed'
        `;
        
        const params = [];
        
        // Add filters based on user role
        if (req.user.role === 'evaluator') {
            query += ' AND e.evaluator_id = ?';
            params.push(req.user.userId);
        }
        
        query += ' ORDER BY e.completed_at DESC';
        
        const [evaluations] = await pool.execute(query, params);
        
        console.log('✅ Found completed evaluations:', evaluations.length);
        
        res.json(evaluations);

    } catch (error) {
        console.error('Get completed evaluations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get evaluated students summary report (Admin only)
app.get('/api/admin/evaluated-students/summary', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 [ADMIN] Generating evaluated students summary report...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { student_id, batch_id } = req.query;
        
        // Build query with filters
        let query = `
            SELECT 
                es.id,
                es.student_id,
                es.evaluator_id,
                es.technology_id,
                es.batch_id,
                es.score,
                es.feedback,
                es.status,
                es.evaluated_at,
                u_s.username as student_username,
                u_s.full_name as student_name,
                u_e.username as evaluator_username,
                u_e.full_name as evaluator_name,
                t.name as technology_name,
                b.name as batch_name
            FROM evaluated_students es
            LEFT JOIN users u_s ON es.student_id = u_s.id
            LEFT JOIN users u_e ON es.evaluator_id = u_e.id
            LEFT JOIN technologies t ON es.technology_id = t.id
            LEFT JOIN batches b ON es.batch_id = b.id
            WHERE 1=1
        `;
        
        const params = [];
        
        // Add filters
        if (student_id) {
            query += ' AND es.student_id = ?';
            params.push(student_id);
        }
        
        if (batch_id) {
            query += ' AND es.batch_id = ?';
            params.push(batch_id);
        }
        
        query += ' ORDER BY es.evaluated_at DESC';
        
        const [evaluations] = await pool.execute(query, params);

        console.log('✅ [ADMIN] Found evaluated students:', evaluations.length);

        // Calculate summary statistics
        let totalEvaluations = evaluations.length;
        let averageScore = 0;
        let highestScore = 0;
        let lowestScore = 100;
        let excellentCount = 0;
        let goodCount = 0;
        let needsImprovementCount = 0;

        if (totalEvaluations > 0) {
            const scores = evaluations.map(e => parseFloat(e.score) || 0);
            averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            highestScore = Math.max(...scores);
            lowestScore = Math.min(...scores);

            // Count score categories
            excellentCount = scores.filter(score => score >= 80).length;
            goodCount = scores.filter(score => score >= 60 && score < 80).length;
            needsImprovementCount = scores.filter(score => score < 60).length;
        }

        // Calculate evaluator statistics
        const evaluatorStats = {};
        evaluations.forEach(evaluation => {
            const evaluatorName = evaluation.evaluator_name || evaluation.evaluator_username || 'Unknown';
            if (!evaluatorStats[evaluatorName]) {
                evaluatorStats[evaluatorName] = {
                    name: evaluatorName,
                    evaluations: 0,
                    totalScore: 0
                };
            }
            evaluatorStats[evaluatorName].evaluations++;
            evaluatorStats[evaluatorName].totalScore += parseFloat(evaluation.score) || 0;
        });

        // Convert to array and calculate averages
        const evaluators = Object.values(evaluatorStats).map(stat => ({
            name: stat.name,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0
        }));

        const summaryData = {
            totalEvaluations,
            averageScore,
            highestScore,
            lowestScore,
            statistics: {
                excellent: excellentCount,
                good: goodCount,
                needsImprovement: needsImprovementCount,
                evaluators: evaluators
            },
            generatedAt: new Date().toISOString(),
            dataSource: 'evaluated_students table',
            filters: { student_id, batch_id }
        };

        res.json({
            success: true,
            ...summaryData,
            message: `Summary report generated with ${totalEvaluations} evaluations from evaluated_students table`
        });

    } catch (error) {
        console.error('❌ [ADMIN] Error generating evaluated students summary report:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: 'Failed to generate evaluated students summary report'
        });
    }
});

// Get detailed evaluated students report (Admin only)
app.get('/api/admin/evaluated-students/detailed', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 [ADMIN] Generating detailed evaluated students report...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { student_id, batch_id } = req.query;
        
        // Build query with filters
        let query = `
            SELECT 
                es.id,
                es.student_id,
                es.evaluator_id,
                es.technology_id,
                es.batch_id,
                es.evaluation_round_id,
                es.score,
                es.feedback,
                es.status,
                es.evaluated_at,
                es.updated_at,
                u_s.username as student_username,
                u_s.full_name as student_name,
                u_e.username as evaluator_username,
                u_e.full_name as evaluator_name,
                t.name as technology_name,
                t.description as technology_description,
                b.name as batch_name,
                b.description as batch_description
            FROM evaluated_students es
            LEFT JOIN users u_s ON es.student_id = u_s.id
            LEFT JOIN users u_e ON es.evaluator_id = u_e.id
            LEFT JOIN technologies t ON es.technology_id = t.id
            LEFT JOIN batches b ON es.batch_id = b.id
            WHERE 1=1
        `;
        
        const params = [];
        
        // Add filters
        if (student_id) {
            query += ' AND es.student_id = ?';
            params.push(student_id);
        }
        
        if (batch_id) {
            query += ' AND es.batch_id = ?';
            params.push(batch_id);
        }
        
        query += ' ORDER BY es.evaluated_at DESC';
        
        const [evaluations] = await pool.execute(query, params);

        console.log('✅ [ADMIN] Found detailed evaluated students:', evaluations.length);

        // Calculate detailed statistics
        let totalEvaluations = evaluations.length;
        let averageScore = 0;
        let highestScore = 0;
        let lowestScore = 100;
        let excellentCount = 0;
        let goodCount = 0;
        let needsImprovementCount = 0;

        if (totalEvaluations > 0) {
            const scores = evaluations.map(e => parseFloat(e.score) || 0);
            averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            highestScore = Math.max(...scores);
            lowestScore = Math.min(...scores);

            // Count score categories
            excellentCount = scores.filter(score => score >= 80).length;
            goodCount = scores.filter(score => score >= 60 && score < 80).length;
            needsImprovementCount = scores.filter(score => score < 60).length;
        }

        // Calculate evaluator statistics
        const evaluatorStats = {};
        evaluations.forEach(evaluation => {
            const evaluatorName = evaluation.evaluator_name || evaluation.evaluator_username || 'Unknown';
            if (!evaluatorStats[evaluatorName]) {
                evaluatorStats[evaluatorName] = {
                    name: evaluatorName,
                    evaluations: 0,
                    totalScore: 0,
                    excellent: 0,
                    good: 0,
                    needsImprovement: 0
                };
            }
            const score = parseFloat(evaluation.score) || 0;
            evaluatorStats[evaluatorName].evaluations++;
            evaluatorStats[evaluatorName].totalScore += score;
            
            if (score >= 80) evaluatorStats[evaluatorName].excellent++;
            else if (score >= 60) evaluatorStats[evaluatorName].good++;
            else evaluatorStats[evaluatorName].needsImprovement++;
        });

        // Convert to array and calculate averages
        const evaluators = Object.values(evaluatorStats).map(stat => ({
            name: stat.name,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0,
            excellent: stat.excellent,
            good: stat.good,
            needsImprovement: stat.needsImprovement
        }));

        const detailedData = {
            totalEvaluations,
            averageScore,
            highestScore,
            lowestScore,
            evaluations: evaluations,
            statistics: {
                excellent: excellentCount,
                good: goodCount,
                needsImprovement: needsImprovementCount,
                evaluators: evaluators
            },
            generatedAt: new Date().toISOString(),
            dataSource: 'evaluated_students table',
            filters: { student_id, batch_id }
        };

        res.json({
            success: true,
            ...detailedData,
            message: `Detailed report generated with ${totalEvaluations} evaluations from evaluated_students table`
        });

    } catch (error) {
        console.error('❌ [ADMIN] Error generating detailed evaluated students report:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: 'Failed to generate detailed evaluated students report'
        });
    }
});

// Get all students (Admin only)
app.get('/api/admin/students', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 Getting all students for admin...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [students] = await pool.execute(`
            SELECT 
                u.id,
                u.username,
                u.email,
                u.full_name,
                u.role,
                u.created_at,
                u.is_active
            FROM users u
            WHERE u.role = 'student'
            ORDER BY u.full_name ASC
        `);

        console.log('✅ Found students:', students.length);
        res.json(students);

    } catch (error) {
        console.error('❌ Error getting students:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all batches (Admin only)
app.get('/api/admin/batches', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 Getting all batches for admin...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const [batches] = await pool.execute(`
            SELECT 
                id,
                name,
                description,
                start_date,
                end_date,
                created_at,
                is_active
            FROM batches
            ORDER BY start_date DESC
        `);

        console.log('✅ Found batches:', batches.length);
        res.json(batches);

    } catch (error) {
        console.error('❌ Error getting batches:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get evaluation reports (Admin only)
app.get('/api/admin/reports', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 Getting evaluation reports for admin...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        // For now, return empty reports array since we're using evaluated_students table
        const reports = [];

        console.log('✅ Found reports:', reports.length);
        res.json(reports);

    } catch (error) {
        console.error('❌ Error getting reports:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

startServer().catch(console.error);
