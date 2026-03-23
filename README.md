# Evaluation System - Authentication Portal

A complete authentication system for admin and evaluator users with login, registration, and role-based access control.

## Features

- **Single Admin Restriction**: Only one admin account allowed in the system
- **Unlimited Evaluators**: Multiple evaluator registrations allowed
- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Registration System**: User registration with validation and admin restrictions
- **Role-based Dashboard**: Different interfaces for admin and evaluator roles
- **Responsive Design**: Mobile-friendly interface
- **Demo Accounts**: Pre-configured demo accounts for testing

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing

## Project Structure

```
task3/
├── public/
│   ├── index.html      # Main authentication page
│   ├── style.css       # Styling
│   └── script.js       # Frontend JavaScript
├── server.js           # Express server
├── package.json        # Node.js dependencies
├── .env               # Environment variables
├── database.sql       # Database schema and sample data
└── README.md          # This file
```

## Setup Instructions

### 1. Database Setup

1. Install MySQL on your system
2. Create the database and tables using the provided SQL file:

```sql
-- Run the database.sql file in MySQL
mysql -u root -p < database.sql
```

### 2. Backend Setup

1. Install Node.js dependencies:

```bash
npm install
```

2. Configure environment variables in `.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=evaluation_system
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
PORT=3000
```

3. Start the server:

```bash
npm start
# or for development with auto-restart
npm run dev
```

### 3. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Demo Accounts

### Admin Account (Only one allowed)
- **Username**: admin
- **Password**: admin123
- **Role**: Admin

### Evaluator Accounts (Unlimited)
- **Username**: evaluator1
- **Password**: eval123
- **Role**: Evaluator

- **Username**: evaluator2
- **Password**: eval123
- **Role**: Evaluator

## Admin Registration Restriction

⚠️ **Important**: The system enforces a strict **one-admin policy**:
- Only one admin account can exist in the system
- If an admin already exists, new admin registrations will be rejected
- Users can register unlimited evaluator accounts
- Frontend shows warnings and helpful messages when admin registration is attempted

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (with admin restriction)
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info (protected)
- `POST /api/auth/logout` - Logout user

### User Management
- `GET /api/users` - Get all users (admin only, protected)

## Features Details

### Registration Form
- Full name, username, email fields
- Password with confirmation
- Role selection with admin restriction warnings
- Real-time validation
- Password strength requirements (min 6 characters)
- Admin registration confirmation dialog

### Login Form
- Username/Email field (accepts both)
- Password field
- Role selection for security
- Demo account quick-fill

### Dashboard
- User profile information display
- Role-based interface
- Admin can view all users
- Logout functionality

### Security Features
- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Admin registration restriction
- Input validation and sanitization
- SQL injection prevention
- XSS protection

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'evaluator') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);
```

## Usage Instructions

1. **Register as Evaluator**:
   - Click on the "Register" tab
   - Fill in all required fields
   - Select "Evaluator" role
   - Submit the form

2. **Register as Admin** (only if no admin exists):
   - Click on the "Register" tab
   - Fill in all required fields
   - Select "Admin" role
   - Confirm the warning dialog
   - Submit the form (will fail if admin already exists)

3. **Login**:
   - Use the "Login" tab
   - Enter username/email and password
   - Select your role
   - Click login

4. **Use demo accounts**:
   - Click on the demo account info to auto-fill the login form
   - Click login to test the system

5. **Dashboard features**:
   - View your profile information
   - Admins can view all registered users
   - Logout when finished

## Admin Restriction Logic

### Backend Validation
- Checks for existing admin accounts before allowing new admin registration
- Returns 403 status with descriptive error message if admin exists
- Allows unlimited evaluator registrations

### Frontend Handling
- Shows warning dialog before admin registration
- Displays helpful error messages
- Auto-switches to evaluator role if admin registration fails
- Shows informational messages about the restriction

## Development Notes

- The system uses environment variables for configuration
- JWT tokens expire after 24 hours
- Passwords are hashed with 10 salt rounds
- All API endpoints include proper error handling
- Frontend includes form validation and user feedback
- Responsive design works on mobile and desktop
- Admin restriction is enforced at both database and application level

## Security Considerations

- Change the JWT_SECRET in production
- Use HTTPS in production
- Implement rate limiting for login attempts
- Consider adding email verification for registration
- Add password reset functionality
- Implement session management
- Admin restriction prevents privilege escalation

## Troubleshooting

### Common Issues

1. **Database connection failed**:
   - Check MySQL is running
   - Verify database credentials in .env
   - Ensure database exists

2. **Server won't start**:
   - Check if port 3000 is available
   - Verify all dependencies are installed
   - Check for syntax errors in server.js

3. **Admin registration fails**:
   - This is expected behavior if admin already exists
   - Check if admin account exists in database
   - Register as evaluator instead

4. **Login fails**:
   - Verify user exists in database
   - Check password is correct
   - Ensure role is selected correctly

5. **Registration fails**:
   - Check for duplicate username/email
   - Verify all fields are filled
   - Ensure password meets requirements
   - For admin: ensure no admin exists

## Future Enhancements

- Email verification for registration
- Password reset functionality
- Two-factor authentication
- User profile management
- Activity logging
- Rate limiting
- Account lockout after failed attempts
- OAuth integration (Google, GitHub)
- Multi-language support
- Admin account recovery system
