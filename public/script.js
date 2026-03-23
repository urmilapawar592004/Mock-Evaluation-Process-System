// API Base URL
const API_BASE = 'http://localhost:3001/api';

// DOM Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const authContainer = document.querySelector('.auth-container');
const dashboard = document.getElementById('dashboard');
const messageContainer = document.getElementById('message-container');
const logoutBtn = document.getElementById('logoutBtn');
const viewUsersBtn = document.getElementById('viewUsersBtn');
const usersList = document.getElementById('users-list');

// Current user state
let currentUser = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupTabNavigation();
    setupFormHandlers();
    checkAuthStatus();
});

// Tab Navigation
function setupTabNavigation() {
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;
            
            // Update active states
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(`${targetTab}-tab`).classList.add('active');
        });
    });
}

// Form Handlers
function setupFormHandlers() {
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    logoutBtn.addEventListener('click', handleLogout);
    viewUsersBtn.addEventListener('click', function() {
        console.log('🎯 View All Users button clicked!');
        loadUsers();
    });
    refreshUsersBtn.addEventListener('click', refreshUsers);
    
    // Admin registration modals
    addEvaluatorBtn.addEventListener('click', showAddEvaluatorModal);
    addStudentBtn.addEventListener('click', showAddStudentModal);
    closeEvaluatorModal.addEventListener('click', hideAddEvaluatorModal);
    closeStudentModal.addEventListener('click', hideAddStudentModal);
    
    // Admin registration forms
    addEvaluatorForm.addEventListener('submit', handleAddEvaluator);
    addStudentForm.addEventListener('submit', handleAddStudent);
    
    // Management buttons
    manageBatchesBtn.addEventListener('click', showManagementSections);
    manageTechBtn.addEventListener('click', showManagementSections);
    manageAssignmentsBtn.addEventListener('click', showManagementSections);
    
    // Management tabs
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetTab = e.target.dataset.tab;
            
            // Check if this is a management tab or auth tab
            const managementTabs = ['batches', 'technologies', 'assignments', 'evaluation-rounds', 'evaluation'];
            const authTabs = ['login', 'register'];
            
            if (managementTabs.includes(targetTab)) {
                switchManagementTab(targetTab);
            } else if (authTabs.includes(targetTab)) {
                switchAuthTab(targetTab);
            }
        });
    });
    
    // Batch management
    addBatchBtn.addEventListener('click', showAddBatchModal);
    closeBatchModal.addEventListener('click', hideAddBatchModal);
    closeEditBatchModal.addEventListener('click', hideEditBatchModal);
    addBatchForm.addEventListener('submit', handleAddBatch);
    editBatchForm.addEventListener('submit', handleEditBatch);
    
    // Technology management
    addTechBtn.addEventListener('click', showAddTechModal);
    closeTechModal.addEventListener('click', hideAddTechModal);
    closeEditTechModal.addEventListener('click', hideEditTechModal);
    addTechForm.addEventListener('submit', handleAddTech);
    editTechForm.addEventListener('submit', handleEditTech);
    
    // Assignment management
    assignStudentBatchBtn.addEventListener('click', showAssignStudentBatchModal);
    assignEvaluatorBatchBtn.addEventListener('click', showAssignEvaluatorBatchModal);
    assignStudentTechBtn.addEventListener('click', showAssignStudentTechModal);
    assignEvaluatorTechBtn.addEventListener('click', showAssignEvaluatorTechModal);
    
    // Assignment modals
    closeAssignStudentBatchModal.addEventListener('click', hideAssignStudentBatchModal);
    closeAssignEvaluatorBatchModal.addEventListener('click', hideAssignEvaluatorBatchModal);
    closeAssignStudentTechModal.addEventListener('click', hideAssignStudentTechModal);
    closeAssignEvaluatorTechModal.addEventListener('click', hideAssignEvaluatorTechModal);
    
    // Assignment forms
    assignStudentBatchForm.addEventListener('submit', handleAssignStudentBatch);
    assignEvaluatorBatchForm.addEventListener('submit', handleAssignEvaluatorBatch);
    assignStudentTechForm.addEventListener('submit', handleAssignStudentTech);
    assignEvaluatorTechForm.addEventListener('submit', handleAssignEvaluatorTech);
    
    // Evaluation Rounds forms
    addEvalTypeBtn.addEventListener('click', function() {
        if (typeof window.showAddEvalTypeModal === 'function') {
            window.showAddEvalTypeModal();
        } else {
            console.log('❌ showAddEvalTypeModal function not available');
        }
    });
    addEvalRoundBtn.addEventListener('click', function() {
        if (typeof window.showAddEvalRoundModal === 'function') {
            window.showAddEvalRoundModal();
        } else {
            console.log('❌ showAddEvalRoundModal function not available');
        }
    });
    manageEvalAssignmentsBtn.addEventListener('click', function() {
        if (typeof window.showManageEvalAssignmentsModal === 'function') {
            window.showManageEvalAssignmentsModal();
        } else {
            console.log('❌ showManageEvalAssignmentsModal function not available');
        }
    });
    
    // Check if evaluation management tab is active and load data
    const evalTab = document.querySelector('[data-tab="evaluation"]');
    if (evalTab) {
        evalTab.addEventListener('click', function() {
            console.log('🔍 Evaluation tab clicked');
            setTimeout(() => {
                if (typeof window.loadEvaluationTypesList === 'function') {
                    window.loadEvaluationTypesList();
                }
                if (typeof window.loadEvaluationRounds === 'function') {
                    window.loadEvaluationRounds();
                }
                if (typeof window.loadEvaluationData === 'function') {
                    window.loadEvaluationData();
                }
            }, 100);
        });
    }
    
    // Check if evaluation management tab is active and load data
    const evalManagementTab = document.querySelector('[data-tab="evaluation"]');
    if (evalManagementTab) {
        evalManagementTab.addEventListener('click', function() {
            console.log('🔍 Evaluation management tab clicked');
            setTimeout(() => {
                if (typeof window.loadEvaluationData === 'function') {
                    window.loadEvaluationData();
                }
                if (typeof window.loadFilterOptions === 'function') {
                    window.loadFilterOptions();
                }
            }, 100);
        });
    }
    
    // Evaluation Rounds modals
    closeAddEvalTypeModal.addEventListener('click', function() {
        if (typeof window.hideAddEvalTypeModal === 'function') {
            window.hideAddEvalTypeModal();
        }
    });
    closeAddEvalRoundModal.addEventListener('click', function() {
        if (typeof window.hideAddEvalRoundModal === 'function') {
            window.hideAddEvalRoundModal();
        }
    });
    
    // Evaluation Rounds form submissions
    addEvalTypeForm.addEventListener('submit', handleAddEvalType);
    addEvalRoundForm.addEventListener('submit', handleAddEvalRound);
}

// Check if user is already logged in
async function checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            // Store user data in localStorage for other scripts to access
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showDashboard();
        } else {
            localStorage.removeItem('authToken');
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('authToken');
    }
}

// Handle Login
async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(loginForm);
    const loginData = {
        username: formData.get('username'),
        password: formData.get('password'),
        role: formData.get('role')
    };

    // Validation
    if (!loginData.username || !loginData.password || !loginData.role) {
        showMessage('Please fill in all fields', 'error');
        return;
    }

    const submitBtn = loginForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('authToken', data.token);
            currentUser = data.user;
            // Store user data in localStorage for other scripts to access
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showMessage('Login successful!', 'success');
            setTimeout(() => showDashboard(), 1000);
        } else {
            showMessage(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Handle Registration
async function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(registerForm);
    const registerData = {
        fullName: formData.get('fullName'),
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword'),
        role: formData.get('role')
    };

    // Validation
    if (!registerData.fullName || !registerData.username || !registerData.email || 
        !registerData.password || !registerData.confirmPassword || !registerData.role) {
        showMessage('Please fill in all fields', 'error');
        return;
    }

    if (registerData.password !== registerData.confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
    }

    if (registerData.password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerData.email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }

    // Warning for admin registration
    if (registerData.role === 'admin') {
        const confirmAdmin = confirm('⚠️ Warning: Only one admin account is allowed in the system. If an admin already exists, this registration will fail. Continue?');
        if (!confirmAdmin) {
            return;
        }
    }

    const submitBtn = registerForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                fullName: registerData.fullName,
                username: registerData.username,
                email: registerData.email,
                password: registerData.password,
                role: registerData.role
            })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Registration successful! You can now login.', 'success');
            registerForm.reset();
            // Switch to login tab
            document.querySelector('[data-tab="login"]').click();
        } else {
            // Special handling for admin restriction error
            if (data.error && data.error.includes('admin already exists')) {
                showMessage(data.error, 'error');
                // Auto-switch to evaluator role
                document.getElementById('register-role').value = 'evaluator';
                showMessage('Role automatically set to Evaluator. Please try again.', 'info');
            } else {
                showMessage(data.error || 'Registration failed', 'error');
            }
        }
    } catch (error) {
        console.error('Registration error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Handle Logout
async function handleLogout() {
    const token = localStorage.getItem('authToken');
    
    try {
        if (token) {
            await fetch(`${API_BASE}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        }
    } catch (error) {
        console.error('Logout error:', error);
    }

    // Stop auto-refresh
    stopAutoRefresh();
    
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser'); // Clear user data from localStorage
    currentUser = null;
    showMessage('Logged out successfully', 'info');
    showAuthContainer();
}

// Show Dashboard
function showDashboard() {
    if (!currentUser) return;

    // Update dashboard header
    document.getElementById('user-name').textContent = currentUser.fullName || currentUser.username;
    document.getElementById('user-role').textContent = currentUser.role;

    // Update user details
    const userDetails = document.getElementById('user-details');
    userDetails.innerHTML = `
        <p><strong>User ID:</strong> ${currentUser.id}</p>
        <p><strong>Username:</strong> ${currentUser.username}</p>
        <p><strong>Email:</strong> ${currentUser.email}</p>
        <p><strong>Full Name:</strong> ${currentUser.fullName}</p>
        <p><strong>Role:</strong> ${currentUser.role}</p>
        <p><strong>Member Since:</strong> ${new Date(currentUser.created_at).toLocaleDateString()}</p>
    `;

    // Show/hide admin section
    const adminSection = document.getElementById('admin-section');
    if (currentUser.role === 'admin') {
        adminSection.style.display = 'block';
        console.log('Admin role detected, showing admin section');
        // Auto-load users when admin logs in
        setTimeout(() => {
            if (typeof loadUsers === 'function') {
                loadUsers();
            } else {
                console.log('⚠️ loadUsers function not available');
            }
        }, 100);
        showManagementSections();
        // Start auto-refresh for admin
        startAutoRefresh();
    } else if (currentUser.role === 'evaluator') {
        adminSection.style.display = 'none';
        stopAutoRefresh();
        console.log('🎯 [EVALUATOR] Evaluator role detected - About to load assignments!');
        
        // Hide all admin-only elements from evaluators
        hideAdminElementsFromEvaluators();
        
        // Hide evaluation rounds tab from evaluators
        const evalRoundsTab = document.querySelector('[data-tab="evaluation-rounds"]');
        if (evalRoundsTab) {
            evalRoundsTab.style.display = 'none';
            console.log('🚫 Evaluation rounds tab hidden from evaluator');
        }
        
        // Load evaluator's assigned data from database
        console.log('🔄 About to call loadEvaluatorDashboardData for evaluator...');
        setTimeout(() => {
            console.log('⏰ Timeout reached, calling loadEvaluatorDashboardData now...');
            loadEvaluatorDashboardData();
        }, 100);
    } else if (currentUser.role === 'student') {
        adminSection.style.display = 'none';
        stopAutoRefresh();
        // Load student's assigned data (moved after user details update)
        setTimeout(() => {
            loadStudentAssignments();
        }, 100);
    } else {
        adminSection.style.display = 'none';
        stopAutoRefresh();
    }

    // Switch to dashboard view
    authContainer.style.display = 'none';
    dashboard.style.display = 'block';
}

// Initialize user count for notifications
async function initializeUserCount() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            lastUserCount = data.users.length;
        }
    } catch (error) {
        console.error('Initialize user count error:', error);
    }
}

// Show Auth Container
function showAuthContainer() {
    authContainer.style.display = 'block';
    dashboard.style.display = 'none';
    
    // Reset forms
    loginForm.reset();
    registerForm.reset();
    
    // Switch to login tab
    document.querySelector('[data-tab="login"]').click();
}

// Load Users (Admin only)
async function loadUsers() {
    console.log('=== loadUsers called ===');
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.log('❌ No token found');
        return;
    }
    
    console.log('✅ Token found, making API call to /api/users');

    try {
        const response = await fetch(`${API_BASE}/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('📡 Response status:', response.status);

        if (response.ok) {
            const data = await response.json();
            console.log('📊 Users data received:', data);
            console.log('📊 Users count:', data.users ? data.users.length : 0);
            
            displayUsers(data.users);
            updateUserStats(data.users);
        } else {
            const errorData = await response.json();
            console.error('❌ Error response:', errorData);
            showMessage(errorData.error || 'Failed to load users', 'error');
        }
    } catch (error) {
        console.error('❌ Load users error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Refresh Users (Admin only)
async function refreshUsers() {
    const refreshBtn = document.getElementById('refreshUsersBtn');
    const originalText = refreshBtn.innerHTML;
    
    refreshBtn.innerHTML = '🔄 Refreshing...';
    refreshBtn.disabled = true;
    
    await loadUsers();
    
    setTimeout(() => {
        refreshBtn.innerHTML = originalText;
        refreshBtn.disabled = false;
        showMessage('Users refreshed successfully!', 'success');
    }, 1000);
}

// Update User Statistics
function updateUserStats(users) {
    const totalUsers = users.length;
    const studentCount = users.filter(u => u.role === 'student').length;
    const evaluatorCount = users.filter(u => u.role === 'evaluator').length;
    
    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('studentCount').textContent = studentCount;
    document.getElementById('evaluatorCount').textContent = evaluatorCount;
}

// Management Functions
function showManagementSections() {
    console.log('=== SHOW MANAGEMENT SECTIONS CALLED ===');
    const managementSections = document.getElementById('management-sections');
    console.log('management-sections element found:', !!managementSections);
    
    if (managementSections) {
        managementSections.style.display = 'block';
        console.log('management-sections display set to block');
    } else {
        console.error('management-sections element NOT FOUND!');
    }
    
    document.getElementById('users-list').style.display = 'none';
    loadManagementData();
    
    // Check if evaluation rounds tab exists
    const evalRoundsTab = document.querySelector('[data-tab="evaluation-rounds"]');
    console.log('Evaluation rounds tab found:', !!evalRoundsTab);
    if (evalRoundsTab) {
        console.log('Evaluation rounds tab visible:', evalRoundsTab.offsetParent !== null);
        console.log('Evaluation rounds tab text:', evalRoundsTab.textContent);
        console.log('Evaluation rounds tab classes:', evalRoundsTab.className);
    } else {
        console.error('Evaluation rounds tab button NOT FOUND!');
    }
    
    // Test if evaluation rounds content exists
    const evalRoundsContent = document.getElementById('evaluation-rounds-tab');
    console.log('Evaluation rounds content found:', !!evalRoundsContent);
    if (evalRoundsContent) {
        console.log('Evaluation rounds content HTML length:', evalRoundsContent.innerHTML.length);
        console.log('Evaluation rounds content preview:', evalRoundsContent.innerHTML.substring(0, 200));
    } else {
        console.error('Evaluation rounds content NOT FOUND!');
    }
    
    // Test if evaluation types list exists
    const evalTypesList = document.getElementById('evaluation-types-list');
    console.log('Evaluation types list found:', !!evalTypesList);
    
    // Test if evaluation rounds list exists
    const evalRoundsList = document.getElementById('evaluation-rounds-list');
    console.log('Evaluation rounds list found:', !!evalRoundsList);
    
    // Test if evaluator assignments list exists
    const evalAssignmentsList = document.getElementById('evaluator-assignments-list');
    console.log('Evaluator assignments list found:', !!evalAssignmentsList);
    
    console.log('=== MANAGEMENT SECTIONS CHECK COMPLETE ===');
}

function switchManagementTab(tabName) {
    console.log('switchManagementTab called with:', tabName);
    
    // Update tab buttons
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
        console.log('Active tab set to:', tabName);
    } else {
        console.error('Tab not found:', tabName);
    }
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    const tabContent = document.getElementById(`${tabName}-tab`);
    if (tabContent) {
        tabContent.classList.add('active');
        console.log('Tab content activated:', `${tabName}-tab`);
    } else {
        console.error('Tab content not found:', `${tabName}-tab`);
    }
    
    // Load data for the active tab
    if (tabName === 'batches') {
        console.log('Loading batches...');
        loadBatches();
    } else if (tabName === 'technologies') {
        console.log('Loading technologies...');
        loadTechnologies();
    } else if (tabName === 'assignments') {
        console.log('Loading assignments...');
        loadAssignments();
    } else {
        console.warn('Unknown tab:', tabName);
    }
}

// Switch Auth Tab (for login/register)
function switchAuthTab(tabName) {
    console.log('switchAuthTab called with:', tabName);
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeTab = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
        console.log('Active auth tab set to:', tabName);
    }
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const tabContent = document.getElementById(`${tabName}-tab`);
    if (tabContent) {
        tabContent.classList.add('active');
        console.log('Auth tab content activated:', `${tabName}-tab`);
    }
}

function loadManagementData() {
    console.log('loadManagementData called');
    Promise.all([
        loadBatches(),
        loadTechnologies(),
        updateManagementStats()
    ]).then(() => {
        console.log('Management data loaded successfully');
        
        // Load assignment status notifications
        if (typeof window.loadAssignmentNotifications === 'function') {
            console.log('🔄 Calling loadAssignmentNotifications...');
            window.loadAssignmentNotifications();
        } else {
            console.log(' loadAssignmentNotifications function not available');
        }
        
        // Also load evaluation rounds if tab exists
        if (document.getElementById('evaluation-rounds-tab')) {
            // Only load evaluation rounds for admin users
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            if (currentUser.role === 'admin') {
                setTimeout(() => {
                    if (typeof window.loadEvaluationTypesList === 'function') {
                        window.loadEvaluationTypesList();
                    } else {
                        console.log(' loadEvaluationTypesList function not available');
                    }
                }, 500);
            } else {
                console.log(' Evaluation rounds tab hidden - user is not admin:', currentUser.role);
            }
        }
    }).catch(error => {
        console.error('Error loading management data:', error);
    });
}

async function updateManagementStats() {
    try {
        const token = localStorage.getItem('authToken');
        if (!token) return;

        const [batchesResponse, techResponse] = await Promise.all([
            fetch(`${API_BASE}/admin/batches`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch(`${API_BASE}/admin/technologies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
        ]);

        if (batchesResponse.ok) {
            const batchesData = await batchesResponse.json();
            console.log('📊 Batches data for stats:', batchesData);
            document.getElementById('totalBatches').textContent = Array.isArray(batchesData) ? batchesData.length : 0;
        }

        if (techResponse.ok) {
            const techData = await techResponse.json();
            console.log('📊 Technologies data for stats:', techData);
            document.getElementById('totalTechnologies').textContent = Array.isArray(techData) ? techData.length : 0;
        }
    } catch (error) {
        console.error('Update management stats error:', error);
    }
}

// Batch Management Functions
async function loadBatches() {
    console.log('🔄 loadBatches() called');
    const token = localStorage.getItem('authToken');
    console.log('🔍 Token in loadBatches():', !!token, token ? token.substring(0, 20) + '...' : 'null');
    if (!token) return;

    try {
        console.log('📡 Making batches API call to:', `${API_BASE}/admin/batches`);
        const response = await fetch(`${API_BASE}/admin/batches`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 Batches response status:', response.status);
        console.log('📡 Batches response ok:', response.ok);

        if (response.ok) {
            const data = await response.json();
            console.log('📊 Batches data received in loadBatches:', data);
            console.log('📊 Batches type:', typeof data);
            console.log('📊 Batches length:', data?.length);
            displayBatches(Array.isArray(data) ? data : []);
        } else {
            console.error('❌ Failed to load batches - Status:', response.status);
            const errorData = await response.json();
            console.error('Batches error:', errorData);
            showMessage('Failed to load batches', 'error');
        }
    } catch (error) {
        console.error('❌ Load batches error:', error);
        showMessage('Network error loading batches', 'error');
    }
}

function displayBatches(batches) {
    console.log('🎨 displayBatches() called with:', batches);
    console.log('🎨 Batches type:', typeof batches);
    console.log('🎨 Batches length:', batches?.length);
    
    const batchesList = document.getElementById('batches-list');
    console.log('🎨 batches-list element:', batchesList);
    
    if (!batchesList) {
        console.log('❌ batches-list element not found!');
        return;
    }
    
    if (!batches || batches.length === 0) {
        console.log('⚠️ No batches to display');
        batchesList.innerHTML = '<p style="padding: 20px; text-align: center; color: #6c757d;">No batches found</p>';
        return;
    }

    console.log('✅ Displaying', batches.length, 'batches');
    const batchesHTML = batches.map(batch => `
        <div class="management-item">
            <div class="item-info">
                <h4>${batch.name}</h4>
                <p><strong>Description:</strong> ${batch.description || 'No description'}</p>
                <p><strong>Duration:</strong> ${new Date(batch.start_date).toLocaleDateString()} - ${new Date(batch.end_date).toLocaleDateString()}</p>
                <p><strong>Created:</strong> ${new Date(batch.created_at).toLocaleDateString()}</p>
                <p>
                    <span class="status-badge ${batch.is_active ? 'active' : 'inactive'}">
                        ${batch.is_active ? 'Active' : 'Inactive'}
                    </span>
                </p>
            </div>
            <div class="item-actions">
                <button class="action-btn-small edit" onclick="editBatch(${batch.id})">✏️ Edit</button>
                ${batch.is_active ? 
                    `<button class="action-btn-small warning" onclick="deactivateBatch(${batch.id}, '${batch.name}')">⏸️ Deactivate</button>` : 
                    `<button class="action-btn-small success" onclick="activateBatch(${batch.id}, '${batch.name}')">✅ Activate</button>`
                }
            </div>
        </div>
    `).join('');

    batchesList.innerHTML = batchesHTML;
}

function showDeleteOptions(batchId, batchName) {
    const choice = confirm(`Delete Options for "${batchName}":\n\nClick OK to delete with ALL dependencies (permanent)\nClick CANCEL to try regular delete (only works if no dependencies)\n\nRecommendation: Use DEACTIVATE instead to preserve data.`);
    
    if (choice) {
        // Delete with dependencies
        deleteBatchWithDependencies(batchId, batchName);
    } else {
        // Try regular delete
        deleteBatch(batchId, batchName);
    }
}

async function deactivateBatch(batchId, batchName) {
    if (!confirm(`Are you sure you want to deactivate batch "${batchName}"? This will hide it from dropdowns but keep all data.`)) {
        return;
    }

    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/batches/${batchId}/deactivate`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            showMessage(`Batch "${batchName}" deactivated successfully`, 'success');
            loadBatches();
        } else {
            const errorData = await response.json();
            showMessage(errorData.error || 'Failed to deactivate batch', 'error');
        }
    } catch (error) {
        console.error('Deactivate batch error:', error);
        showMessage('Network error deactivating batch', 'error');
    }
}

async function activateBatch(batchId, batchName) {
    if (!confirm(`Are you sure you want to activate batch "${batchName}"?`)) {
        return;
    }

    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/batches/${batchId}`, {
            method: 'PUT',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ is_active: true })
        });

        if (response.ok) {
            showMessage(`Batch "${batchName}" activated successfully`, 'success');
            loadBatches();
        } else {
            const errorData = await response.json();
            showMessage(errorData.error || 'Failed to activate batch', 'error');
        }
    } catch (error) {
        console.error('Activate batch error:', error);
        showMessage('Network error activating batch', 'error');
    }
}

function showAddBatchModal() {
    document.getElementById('addBatchModal').style.display = 'flex';
}

function hideAddBatchModal() {
    document.getElementById('addBatchModal').style.display = 'none';
    document.getElementById('addBatchForm').reset();
}

function hideEditBatchModal() {
    document.getElementById('editBatchModal').style.display = 'none';
    document.getElementById('editBatchForm').reset();
}

async function handleAddBatch(e) {
    e.preventDefault();
    
    const formData = new FormData(addBatchForm);
    const batchData = {
        name: formData.get('name'),
        description: formData.get('description'),
        start_date: formData.get('start_date'),
        end_date: formData.get('end_date')
    };

    if (!batchData.name || !batchData.start_date || !batchData.end_date) {
        showMessage('All fields are required', 'error');
        return;
    }

    const submitBtn = addBatchForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/batches/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(batchData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Batch created successfully!', 'success');
            hideAddBatchModal();
            await loadBatches();
            await updateManagementStats();
        } else {
            showMessage(data.error || 'Failed to create batch', 'error');
        }
    } catch (error) {
        console.error('Add batch error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function editBatch(batchId) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/batches`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const data = await response.json();
            const batch = data.find(b => b.id === batchId);
            
            if (batch) {
                document.getElementById('edit-batch-id').value = batch.id;
                document.getElementById('edit-batch-name').value = batch.name;
                document.getElementById('edit-batch-description').value = batch.description || '';
                document.getElementById('edit-batch-start').value = batch.start_date;
                document.getElementById('edit-batch-end').value = batch.end_date;
                document.getElementById('edit-batch-active').value = batch.is_active.toString();
                
                document.getElementById('editBatchModal').style.display = 'flex';
            }
        }
    } catch (error) {
        console.error('Edit batch error:', error);
        showMessage('Failed to load batch data', 'error');
    }
}

async function handleEditBatch(e) {
    e.preventDefault();
    
    const formData = new FormData(editBatchForm);
    const batchData = {
        name: formData.get('name'),
        description: formData.get('description'),
        start_date: formData.get('start_date'),
        end_date: formData.get('end_date'),
        is_active: formData.get('is_active') === 'true'
    };

    const batchId = formData.get('id');
    const submitBtn = editBatchForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/batches/${batchId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(batchData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Batch updated successfully!', 'success');
            hideEditBatchModal();
            await loadBatches();
        } else {
            showMessage(data.error || 'Failed to update batch', 'error');
        }
    } catch (error) {
        console.error('Update batch error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function deleteBatchWithDependencies(batchId, batchName) {
    if (!confirm(`Are you sure you want to delete batch "${batchName}" and ALL its dependencies?\n\nThis will permanently delete:\n• All evaluation round assignments\n• All student assignments\n• All evaluator assignments\n• All technology assignments\n\nThis action cannot be undone!`)) {
        return;
    }

    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        showMessage('Deleting batch and all dependencies...', 'info');

        // First delete all dependencies in order
        const deleteOperations = [
            { name: 'Evaluation round assignments', endpoint: `/admin/evaluation-round-assignments/by-batch/${batchId}` },
            { name: 'Student technology assignments', endpoint: `/admin/student-tech-assignments/by-batch/${batchId}` },
            { name: 'Evaluator technology assignments', endpoint: `/admin/evaluator-tech-assignments/by-batch/${batchId}` },
            { name: 'Batch technology assignments', endpoint: `/admin/batch-tech-assignments/by-batch/${batchId}` },
            { name: 'Student assignments', endpoint: `/admin/student-assignments/by-batch/${batchId}` },
            { name: 'Evaluator assignments', endpoint: `/admin/evaluator-assignments/by-batch/${batchId}` }
        ];

        for (const operation of deleteOperations) {
            try {
                const response = await fetch(`${API_BASE}${operation.endpoint}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                console.log(`✅ Deleted ${operation.name} - Status: ${response.status}`);
            } catch (error) {
                console.error(`⚠️ Could not delete ${operation.name}:`, error);
                showMessage(`Failed to delete ${operation.name}`, 'error');
            }
        }

        // Finally delete the batch
        const response = await fetch(`${API_BASE}/admin/batches/${batchId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            showMessage(`Batch "${batchName}" and all dependencies deleted successfully`, 'success');
            loadBatches();
        } else {
            const errorData = await response.json();
            showMessage(errorData.error || 'Failed to delete batch after removing dependencies', 'error');
        }

    } catch (error) {
        console.error('Delete batch with dependencies error:', error);
        showMessage('Network error deleting batch and dependencies', 'error');
    }
}

async function deleteBatch(batchId, batchName) {
    if (!confirm(`Are you sure you want to delete "${batchName}"? This action cannot be undone.`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/batches/${batchId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Batch deleted successfully!', 'success');
            await loadBatches();
            await updateManagementStats();
        } else {
            showMessage(data.error || 'Failed to delete batch', 'error');
        }
    } catch (error) {
        console.error('Delete batch error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Technology Management Functions
async function loadTechnologies() {
    console.log('🔄 loadTechnologies() called');
    const token = localStorage.getItem('authToken');
    console.log('🔍 Token in loadTechnologies():', !!token, token ? token.substring(0, 20) + '...' : 'null');
    if (!token) return;

    try {
        console.log('📡 Making technologies API call to:', `${API_BASE}/admin/technologies`);
        const response = await fetch(`${API_BASE}/admin/technologies`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 Technologies response status:', response.status);
        console.log('📡 Technologies response ok:', response.ok);

        if (response.ok) {
            const data = await response.json();
            console.log('📊 Technologies data received in loadTechnologies:', data);
            console.log('📊 Technologies type:', typeof data);
            console.log('📊 Technologies length:', data?.length);
            displayTechnologies(Array.isArray(data) ? data : []);
        } else {
            console.error('❌ Failed to load technologies - Status:', response.status);
            const errorData = await response.json();
            console.error('Technologies error:', errorData);
            showMessage('Failed to load technologies', 'error');
        }
    } catch (error) {
        console.error('❌ Load technologies error:', error);
        showMessage('Network error loading technologies', 'error');
    }
}

function displayTechnologies(technologies) {
    console.log('🎨 displayTechnologies() called with:', technologies);
    console.log('🎨 Technologies type:', typeof technologies);
    console.log('🎨 Technologies length:', technologies?.length);
    
    const techList = document.getElementById('technologies-list');
    console.log('🎨 technologies-list element:', techList);
    
    if (!techList) {
        console.log('❌ technologies-list element not found!');
        return;
    }
    
    if (!technologies || technologies.length === 0) {
        console.log('⚠️ No technologies to display');
        techList.innerHTML = '<p style="padding: 20px; text-align: center; color: #6c757d;">No technologies found</p>';
        return;
    }

    console.log('✅ Displaying', technologies.length, 'technologies');

    const techHTML = technologies.map(tech => `
        <div class="management-item">
            <div class="item-info">
                <h4>${tech.name}</h4>
                <p><strong>Description:</strong> ${tech.description || 'No description'}</p>
                <p><strong>Created:</strong> ${new Date(tech.created_at).toLocaleDateString()}</p>
                <p>
                    <span class="status-badge ${tech.is_active ? 'active' : 'inactive'}">
                        ${tech.is_active ? 'Active' : 'Inactive'}
                    </span>
                </p>
            </div>
            <div class="item-actions">
                <button class="action-btn-small edit" onclick="editTechnology(${tech.id})">✏️ Edit</button>
                <button class="action-btn-small delete" onclick="deleteTechnology(${tech.id}, '${tech.name}')">🗑️ Delete</button>
            </div>
        </div>
    `).join('');

    techList.innerHTML = techHTML;
}

function showAddTechModal() {
    document.getElementById('addTechModal').style.display = 'flex';
}

function hideAddTechModal() {
    document.getElementById('addTechModal').style.display = 'none';
    document.getElementById('addTechForm').reset();
}

function hideEditTechModal() {
    document.getElementById('editTechModal').style.display = 'none';
    document.getElementById('editTechForm').reset();
}

async function handleAddTech(e) {
    e.preventDefault();
    
    const formData = new FormData(addTechForm);
    const techData = {
        name: formData.get('name'),
        description: formData.get('description')
    };

    if (!techData.name) {
        showMessage('Technology name is required', 'error');
        return;
    }

    const submitBtn = addTechForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/technologies/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(techData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Technology created successfully!', 'success');
            hideAddTechModal();
            await loadTechnologies();
            await updateManagementStats();
        } else {
            showMessage(data.error || 'Failed to create technology', 'error');
        }
    } catch (error) {
        console.error('Add technology error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function editTechnology(techId) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/technologies`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const data = await response.json();
            const tech = data.find(t => t.id === techId);
            
            if (tech) {
                document.getElementById('edit-tech-id').value = tech.id;
                document.getElementById('edit-tech-name').value = tech.name;
                document.getElementById('edit-tech-description').value = tech.description || '';
                document.getElementById('edit-tech-active').value = tech.is_active.toString();
                
                document.getElementById('editTechModal').style.display = 'flex';
            }
        }
    } catch (error) {
        console.error('Edit technology error:', error);
        showMessage('Failed to load technology data', 'error');
    }
}

async function handleEditTech(e) {
    e.preventDefault();
    
    const formData = new FormData(editTechForm);
    const techData = {
        name: formData.get('name'),
        description: formData.get('description'),
        is_active: formData.get('is_active') === 'true'
    };

    const techId = formData.get('id');
    const submitBtn = editTechForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/technologies/${techId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(techData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Technology updated successfully!', 'success');
            hideEditTechModal();
            await loadTechnologies();
        } else {
            showMessage(data.error || 'Failed to update technology', 'error');
        }
    } catch (error) {
        console.error('Update technology error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function deleteTechnology(techId, techName) {
    if (!confirm(`Are you sure you want to delete "${techName}"? This action cannot be undone.`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/technologies/${techId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Technology deleted successfully!', 'success');
            await loadTechnologies();
            await updateManagementStats();
        } else {
            showMessage(data.error || 'Failed to delete technology', 'error');
        }
    } catch (error) {
        console.error('Delete technology error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Auto-refresh functionality
function showAddEvaluatorModal() {
    document.getElementById('addEvaluatorModal').style.display = 'flex';
}

function hideAddEvaluatorModal() {
    document.getElementById('addEvaluatorModal').style.display = 'none';
    document.getElementById('addEvaluatorForm').reset();
}

function showAddStudentModal() {
    document.getElementById('addStudentModal').style.display = 'flex';
}

function hideAddStudentModal() {
    document.getElementById('addStudentModal').style.display = 'none';
    document.getElementById('addStudentForm').reset();
}

// Handle Add Evaluator
async function handleAddEvaluator(e) {
    e.preventDefault();
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }
    
    console.log('Token found:', token.substring(0, 20) + '...');
    
    const formData = new FormData(addEvaluatorForm);
    const evaluatorData = {
        fullName: formData.get('fullName'),
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
        role: 'evaluator'
    };

    // Validation
    if (!evaluatorData.fullName || !evaluatorData.username || !evaluatorData.email || !evaluatorData.password) {
        showMessage('All fields are required', 'error');
        return;
    }

    if (evaluatorData.password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(evaluatorData.email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }

    const submitBtn = addEvaluatorForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        console.log('Sending request to:', `${API_BASE}/admin/users/create`);
        console.log('Request data:', evaluatorData);
        
        const response = await fetch(`${API_BASE}/admin/users/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(evaluatorData)
        });

        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);

        if (response.ok) {
            showMessage('Evaluator created successfully!', 'success');
            hideAddEvaluatorModal();
            // Refresh users list
            await loadUsers();
        } else {
            console.error('Error response:', data);
            if (response.status === 403) {
                showMessage('Access denied. Please login as admin again.', 'error');
                // Optionally redirect to login
                setTimeout(() => {
                    logout();
                }, 2000);
            } else {
                showMessage(data.error || 'Failed to create evaluator', 'error');
            }
        }
    } catch (error) {
        console.error('Network error:', error);
        showMessage('Network error creating evaluator', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Handle Add Student

// Handle Add Student
async function handleAddStudent(e) {
    e.preventDefault();
    
    const formData = new FormData(addStudentForm);
    const studentData = {
        fullName: formData.get('fullName'),
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
        role: 'student'
    };

    // Validation
    if (!studentData.fullName || !studentData.username || !studentData.email || !studentData.password) {
        showMessage('All fields are required', 'error');
        return;
    }

    if (studentData.password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(studentData.email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }

    const submitBtn = addStudentForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/users/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(studentData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Student created successfully!', 'success');
            hideAddStudentModal();
            // Refresh users list
            await loadUsers();
        } else {
            showMessage(data.error || 'Failed to create student', 'error');
        }
    } catch (error) {
        console.error('Add student error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Auto-refresh functionality
let autoRefreshInterval;
let lastUserCount = 0;

function startAutoRefresh() {
    // Refresh every 30 seconds
    autoRefreshInterval = setInterval(async () => {
        if (currentUser && currentUser.role === 'admin') {
            await loadUsersWithNotification();
        }
    }, 30000);
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

// Load Users with Notification (Admin only)
async function loadUsersWithNotification() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            const currentCount = data.users.length;
            
            // Check if new users were added
            if (lastUserCount > 0 && currentCount > lastUserCount) {
                const newUsersCount = currentCount - lastUserCount;
                showMessage(`🎉 ${newUsersCount} new user(s) registered!`, 'success');
            }
            
            lastUserCount = currentCount;
            displayUsers(data.users);
            updateUserStats(data.users);
        }
    } catch (error) {
        console.error('Auto-refresh error:', error);
    }
}

// Display Users
function displayUsers(users) {
    console.log('=== displayUsers called ===');
    console.log('📊 Users parameter:', users);
    console.log('📊 Users length:', users ? users.length : 'null/undefined');
    console.log('📊 usersList element:', usersList);
    
    // Make sure the users list element is visible
    if (usersList) {
        usersList.style.display = 'block';
        usersList.style.visibility = 'visible';
        console.log('✅ Made usersList visible');
    }
    
    if (!users || users.length === 0) {
        console.log('❌ No users found, showing empty message');
        usersList.innerHTML = '<p style="padding: 20px; text-align: center; color: #6c757d; border: 1px solid #ccc; background: #f9f9f9;">No users found</p>';
        return;
    }

    console.log('✅ Creating user HTML for', users.length, 'users');
    const usersHTML = users.map(user => {
        console.log('👤 Processing user:', user);
        return `
        <div class="user-item" style="border: 1px solid #ddd; padding: 15px; margin: 10px 0; border-radius: 8px; background: #f9f9f9;">
            <div class="user-info-basic">
                <h4 style="margin: 0 0 10px 0; color: #333;">${user.full_name}</h4>
                <p style="margin: 5px 0;"><strong>Username:</strong> ${user.username}</p>
                <p style="margin: 5px 0;"><strong>Email:</strong> ${user.email}</p>
                <p style="margin: 5px 0;">
                    <span class="user-badge ${user.role}" style="padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; background: ${user.role === 'admin' ? '#dc3545' : user.role === 'evaluator' ? '#28a745' : '#007bff'}; color: white;">${user.role}</span>
                    <span class="user-status ${user.is_active ? 'active' : 'inactive'}" style="padding: 4px 8px; border-radius: 4px; font-size: 12px; margin-left: 5px; background: ${user.is_active ? '#28a745' : '#6c757d'}; color: white;">
                        ${user.is_active ? 'Active' : 'Inactive'}
                    </span>
                </p>
            </div>
            <div style="text-align: right; margin-top: 10px;">
                <small style="color: #6c757d;">
                    Joined: ${new Date(user.created_at).toLocaleDateString()}
                </small>
            </div>
        </div>
    `;
    }).join('');

    console.log('✅ Setting usersList HTML');
    usersList.innerHTML = usersHTML;
    console.log('✅ Users displayed successfully');
}

// Utility Functions
function showMessage(text, type = 'info') {
    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.textContent = text;
    
    messageContainer.appendChild(message);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (message.parentNode) {
            message.remove();
        }
    }, 5000);
}

function setButtonLoading(button, isLoading) {
    if (isLoading) {
        button.classList.add('loading');
        button.disabled = true;
        button.innerHTML = '<span class="loading"></span> Processing...';
    } else {
        button.classList.remove('loading');
        button.disabled = false;
        button.textContent = button.id === 'loginForm' ? 'Login' : 'Register';
    }
}

// Demo Account Quick Fill
document.addEventListener('DOMContentLoaded', () => {
    // Add click handlers for demo accounts
    const demoAccounts = document.querySelectorAll('.demo-account');
    demoAccounts.forEach(account => {
        account.style.cursor = 'pointer';
        account.addEventListener('click', function() {
            const text = this.textContent;
            let username, password, role;

            if (text.includes('admin')) {
                username = 'admin';
                password = 'admin123';
                role = 'admin';
            } else if (text.includes('evaluator')) {
                username = 'evaluator1';
                password = 'eval123';
                role = 'evaluator';
            } else if (text.includes('student')) {
                username = 'student1';
                password = 'student123';
                role = 'student';
            }

            // Fill login form
            document.getElementById('login-username').value = username;
            document.getElementById('login-password').value = password;
            document.getElementById('login-role').value = role;

            // Switch to login tab if not already there
            document.querySelector('[data-tab="login"]').click();

            showMessage('Demo account filled. Click Login to continue.', 'info');
        });
    });
});

// Form validation feedback
document.getElementById('register-password').addEventListener('input', function() {
    const password = this.value;
    const confirmPassword = document.getElementById('register-confirm-password');
    
    if (password.length < 6) {
        this.setCustomValidity('Password must be at least 6 characters long');
    } else {
        this.setCustomValidity('');
    }
    
    // Check confirm password match
    if (confirmPassword.value && password !== confirmPassword.value) {
        confirmPassword.setCustomValidity('Passwords do not match');
    } else {
        confirmPassword.setCustomValidity('');
    }
});

document.getElementById('register-confirm-password').addEventListener('input', function() {
    const password = document.getElementById('register-password').value;
    const confirmPassword = this.value;
    
    if (password !== confirmPassword) {
        this.setCustomValidity('Passwords do not match');
    } else {
        this.setCustomValidity('');
    }
});

// Email validation feedback
document.getElementById('register-email').addEventListener('input', function() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.value)) {
        this.setCustomValidity('Please enter a valid email address');
    } else {
        this.setCustomValidity('');
    }
});

// Assignment Management Functions
async function loadAssignments() {
    console.log('🔄 Loading assignments...');
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.log('❌ No token found');
        return;
    }

    try {
        console.log('📡 Making request to:', `${API_BASE}/admin/assignments`);
        const response = await fetch(`${API_BASE}/admin/assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 Response status:', response.status);
        if (response.ok) {
            const data = await response.json();
            console.log('📊 Assignments data received:', data);
            console.log('📊 Data keys:', Object.keys(data));
            console.log('📊 Student-Batch assignments:', data.studentBatchAssignments?.length || 0);
            console.log('📊 Evaluator-Batch assignments:', data.evaluatorBatchAssignments?.length || 0);
            console.log('📊 Student-Tech assignments:', data.studentTechAssignments?.length || 0);
            console.log('📊 Evaluator-Tech assignments:', data.evaluatorTechAssignments?.length || 0);
            displayAssignments(data);
        } else {
            console.log('❌ Failed to load assignments - Status:', response.status);
            showMessage('Failed to load assignments', 'error');
        }
    } catch (error) {
        console.error('❌ Load assignments error:', error);
        showMessage('Network error loading assignments', 'error');
    }
}

function displayAssignments(assignments) {
    console.log('🎨 Displaying assignments:', assignments);
    const assignmentsList = document.getElementById('assignments-list');
    
    if (!assignmentsList) {
        console.log('❌ assignments-list element not found');
        return;
    }
    
    if (!assignments || Object.keys(assignments).length === 0) {
        console.log('⚠️ No assignments data found');
        assignmentsList.innerHTML = '<p style="padding: 20px; text-align: center; color: #6c757d;">No assignments found</p>';
        return;
    }

    let assignmentsHTML = '';

    // Student-Batch Assignments
    if (assignments.studentBatchAssignments && assignments.studentBatchAssignments.length > 0) {
        assignmentsHTML += '<h5 style="margin: 20px 0 10px 0; color: #495057;">Student → Batch Assignments</h5>';
        assignments.studentBatchAssignments.forEach(assignment => {
            assignmentsHTML += `
                <div class="assignment-item">
                    <div class="assignment-header">
                        <span class="assignment-type">Student-Batch</span>
                        <button class="action-btn-small delete" onclick="removeAssignment('student-batch', ${assignment.id})">🗑️ Remove</button>
                    </div>
                    <div class="assignment-details">
                        <div class="assignment-detail">
                            <strong>Student</strong>
                            <span>${assignment.student_full_name} (@${assignment.student_name})</span>
                        </div>
                        <div class="assignment-detail">
                            <strong>Batch</strong>
                            <span>${assignment.batch_name}</span>
                        </div>
                    </div>
                    <div class="assignment-meta">
                        <span class="assignment-date">Assigned: ${new Date(assignment.assigned_at).toLocaleDateString()}</span>
                        <span class="assignment-assignee">By: ${assignment.assigned_by_name}</span>
                    </div>
                </div>
            `;
        });
    }

    // Evaluator-Batch Assignments
    if (assignments.evaluatorBatchAssignments && assignments.evaluatorBatchAssignments.length > 0) {
        assignmentsHTML += '<h5 style="margin: 20px 0 10px 0; color: #495057;">Evaluator → Batch Assignments</h5>';
        assignments.evaluatorBatchAssignments.forEach(assignment => {
            assignmentsHTML += `
                <div class="assignment-item">
                    <div class="assignment-header">
                        <span class="assignment-type">Evaluator-Batch</span>
                        <button class="action-btn-small edit" onclick="editAssignment('evaluator-batch', ${assignment.id})">✏️ Edit</button>
                    </div>
                    <div class="assignment-details">
                        <div class="assignment-detail">
                            <strong>Evaluator</strong>
                            <span>${assignment.evaluator_full_name} (@${assignment.evaluator_name})</span>
                        </div>
                        <div class="assignment-detail">
                            <strong>Batch</strong>
                            <span>${assignment.batch_name}</span>
                        </div>
                    </div>
                    <div class="assignment-meta">
                        <span class="assignment-date">Assigned: ${new Date(assignment.assigned_at).toLocaleDateString()}</span>
                        <span class="assignment-assignee">By: ${assignment.assigned_by_name}</span>
                    </div>
                </div>
            `;
        });
    }

    // Student-Technology Assignments
    if (assignments.studentTechAssignments && assignments.studentTechAssignments.length > 0) {
        assignmentsHTML += '<h5 style="margin: 20px 0 10px 0; color: #495057;">Student → Technology Assignments</h5>';
        assignments.studentTechAssignments.forEach(assignment => {
            assignmentsHTML += `
                <div class="assignment-item">
                    <div class="assignment-header">
                        <span class="assignment-type">Student-Tech</span>
                        <button class="action-btn-small delete" onclick="removeAssignment('student-technology', ${assignment.id})">🗑️ Remove</button>
                    </div>
                    <div class="assignment-details">
                        <div class="assignment-detail">
                            <strong>Student</strong>
                            <span>${assignment.student_full_name} (@${assignment.student_name})</span>
                        </div>
                        <div class="assignment-detail">
                            <strong>Technology</strong>
                            <span>${assignment.technology_name}</span>
                        </div>
                        <div class="assignment-detail">
                            <strong>Batch</strong>
                            <span>${assignment.batch_name}</span>
                        </div>
                    </div>
                    <div class="assignment-meta">
                        <span class="assignment-date">Assigned: ${new Date(assignment.assigned_at).toLocaleDateString()}</span>
                        <span class="assignment-assignee">By: ${assignment.assigned_by_name}</span>
                    </div>
                </div>
            `;
        });
    }

    // Evaluator-Technology Assignments
    if (assignments.evaluatorTechAssignments && assignments.evaluatorTechAssignments.length > 0) {
        assignmentsHTML += '<h5 style="margin: 20px 0 10px 0; color: #495057;">Evaluator → Technology Assignments</h5>';
        assignments.evaluatorTechAssignments.forEach(assignment => {
            assignmentsHTML += `
                <div class="assignment-item">
                    <div class="assignment-header">
                        <span class="assignment-type">Evaluator-Tech</span>
                        <button class="action-btn-small edit" onclick="editAssignment('evaluator-technology', ${assignment.id})">✏️ Edit</button>
                    </div>
                    <div class="assignment-details">
                        <div class="assignment-detail">
                            <strong>Evaluator</strong>
                            <span>${assignment.evaluator_full_name} (@${assignment.evaluator_name})</span>
                        </div>
                        <div class="assignment-detail">
                            <strong>Technology</strong>
                            <span>${assignment.technology_name}</span>
                        </div>
                        <div class="assignment-detail">
                            <strong>Batch</strong>
                            <span>${assignment.batch_name}</span>
                        </div>
                    </div>
                    <div class="assignment-meta">
                        <span class="assignment-date">Assigned: ${new Date(assignment.assigned_at).toLocaleDateString()}</span>
                        <span class="assignment-assignee">By: ${assignment.assigned_by_name}</span>
                    </div>
                </div>
            `;
        });
    }

    if (!assignmentsHTML) {
        console.log('⚠️ No assignments HTML generated');
        assignmentsHTML = '<p style="padding: 20px; text-align: center; color: #6c757d;">No assignments found</p>';
    }

    console.log('✅ Setting assignments HTML, length:', assignmentsHTML.length);
    assignmentsList.innerHTML = assignmentsHTML;
    console.log('✅ Assignments displayed successfully');
}

// Assignment Modal Functions
async function loadAssignmentData() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/assignment-data`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const data = await response.json();
            populateAssignmentDropdowns(data);
        } else {
            showMessage('Failed to load assignment data', 'error');
        }
    } catch (error) {
        console.error('Load assignment data error:', error);
        showMessage('Network error loading assignment data', 'error');
    }
}

function populateAssignmentDropdowns(data) {
    // Populate student dropdowns
    const studentSelects = ['assign-student', 'assign-student-tech'];
    studentSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Student</option>';
            data.students.forEach(student => {
                select.innerHTML += `<option value="${student.id}">${student.full_name} (@${student.username})</option>`;
            });
        }
    });

    // Populate evaluator dropdowns
    const evaluatorSelects = ['assign-evaluator', 'assign-evaluator-tech'];
    evaluatorSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Evaluator</option>';
            data.evaluators.forEach(evaluator => {
                select.innerHTML += `<option value="${evaluator.id}">${evaluator.full_name} (@${evaluator.username})</option>`;
            });
        }
    });

    // Populate batch dropdowns
    const batchSelects = ['assign-batch', 'assign-batch-eval', 'assign-batch-tech', 'assign-batch-tech-eval'];
    batchSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Batch</option>';
            data.batches.forEach(batch => {
                select.innerHTML += `<option value="${batch.id}">${batch.name}</option>`;
            });
        }
    });

    // Populate technology dropdowns
    const techSelects = ['assign-technology-student', 'assign-technology-evaluator'];
    techSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Technology</option>';
            data.technologies.forEach(tech => {
                select.innerHTML += `<option value="${tech.id}">${tech.name}</option>`;
            });
        }
    });
}

// Assignment Modal Show/Hide Functions
function showAssignStudentBatchModal() {
    loadAssignmentData();
    document.getElementById('assignStudentBatchModal').style.display = 'flex';
}

function hideAssignStudentBatchModal() {
    document.getElementById('assignStudentBatchModal').style.display = 'none';
    document.getElementById('assignStudentBatchForm').reset();
}

function showAssignEvaluatorBatchModal() {
    loadAssignmentData();
    document.getElementById('assignEvaluatorBatchModal').style.display = 'flex';
}

function hideAssignEvaluatorBatchModal() {
    document.getElementById('assignEvaluatorBatchModal').style.display = 'none';
    document.getElementById('assignEvaluatorBatchForm').reset();
}

function showAssignStudentTechModal() {
    loadAssignmentData();
    document.getElementById('assignStudentTechModal').style.display = 'flex';
}

function hideAssignStudentTechModal() {
    document.getElementById('assignStudentTechModal').style.display = 'none';
    document.getElementById('assignStudentTechForm').reset();
}

function showAssignEvaluatorTechModal() {
    loadAssignmentData();
    document.getElementById('assignEvaluatorTechModal').style.display = 'flex';
}

function hideAssignEvaluatorTechModal() {
    document.getElementById('assignEvaluatorTechModal').style.display = 'none';
    document.getElementById('assignEvaluatorTechForm').reset();
}

// Assignment Form Handlers
async function handleAssignStudentBatch(e) {
    e.preventDefault();
    
    const formData = new FormData(assignStudentBatchForm);
    const assignmentData = {
        student_id: formData.get('student_id'),
        batch_id: formData.get('batch_id')
    };

    if (!assignmentData.student_id || !assignmentData.batch_id) {
        showMessage('Student and Batch are required', 'error');
        return;
    }

    const submitBtn = assignStudentBatchForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/assignments/student-batch`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(assignmentData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Student assigned to batch successfully!', 'success');
            hideAssignStudentBatchModal();
            await loadAssignments();
        } else {
            showMessage(data.error || 'Failed to assign student', 'error');
        }
    } catch (error) {
        console.error('Assign student to batch error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function handleAssignEvaluatorBatch(e) {
    e.preventDefault();
    
    console.log('🎯 [ASSIGN] Evaluator batch assignment form submitted');
    console.log('🎯 [ASSIGN] Form data:', Object.fromEntries(new FormData(assignEvaluatorBatchForm)));
    
    const formData = new FormData(assignEvaluatorBatchForm);
    const assignmentData = {
        evaluator_id: formData.get('evaluator_id'),
        batch_id: formData.get('batch_id')
    };
    
    console.log('🎯 [ASSIGN] Parsed assignment data:', assignmentData);

    if (!assignmentData.evaluator_id || !assignmentData.batch_id) {
        showMessage('Evaluator and Batch are required', 'error');
        return;
    }

    const submitBtn = assignEvaluatorBatchForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/assignments/evaluator-batch`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(assignmentData)
        });

        const data = await response.json();

        console.log('🎯 [ASSIGN] API Response status:', response.status);
        console.log('🎯 [ASSIGN] API Response ok:', response.ok);
        
        if (response.ok) {
            showMessage('Evaluator assigned to batch successfully!', 'success');
            hideAssignEvaluatorBatchModal();
            await loadAssignments();
        } else if (response.status === 409) {
            // Handle conflict - batch already has evaluator
            console.log('⚠️ [ASSIGN] Evaluator conflict detected:', data);
            
            // Show replace option dialog
            const replaceConfirmed = confirm(
                `${data.message}\n\n` +
                `Current evaluator: ${data.existingAssignment.evaluatorName}\n` +
                `New evaluator: ${data.newEvaluator.evaluatorName}\n\n` +
                `Click OK to replace, or Cancel to keep current evaluator.`
            );
            
            if (replaceConfirmed) {
                // Replace the evaluator
                await replaceEvaluatorInBatch(data.newEvaluator.evaluatorId, data.existingAssignment.batchId);
            } else {
                showMessage('Assignment cancelled. Current evaluator remains assigned.', 'info');
            }
        } else {
            console.error('❌ [ASSIGN] Evaluator batch assignment failed:', data);
            console.error('❌ [ASSIGN] Response status:', response.status);
            
            // Show detailed error message
            if (data.error) {
                showMessage(data.error, 'error');
            } else {
                showMessage('Failed to assign evaluator', 'error');
            }
        }
    } catch (error) {
        console.error('Assign evaluator to batch error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Replace evaluator in batch
async function replaceEvaluatorInBatch(evaluatorId, batchId) {
    try {
        console.log('🔄 [REPLACE] Replacing evaluator in batch:', { evaluatorId, batchId });
        
        const response = await fetch(`${API_BASE}/admin/assignments/evaluator-batch/replace`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify({
                evaluator_id: evaluatorId,
                batch_id: batchId
            })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(`Evaluator replaced successfully: ${data.message}`, 'success');
            hideAssignEvaluatorBatchModal();
            await loadAssignments();
        } else {
            console.error('❌ [REPLACE] Failed to replace evaluator:', data);
            showMessage(data.error || 'Failed to replace evaluator', 'error');
        }
    } catch (error) {
        console.error('❌ [REPLACE] Replace evaluator error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

async function handleAssignStudentTech(e) {
    e.preventDefault();
    
    const formData = new FormData(assignStudentTechForm);
    const assignmentData = {
        student_id: formData.get('student_id'),
        technology_id: formData.get('technology_id'),
        batch_id: formData.get('batch_id')
    };

    if (!assignmentData.student_id || !assignmentData.technology_id || !assignmentData.batch_id) {
        showMessage('Student, Technology, and Batch are required', 'error');
        return;
    }

    const submitBtn = assignStudentTechForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/assignments/student-technology`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(assignmentData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Student assigned to technology successfully!', 'success');
            hideAssignStudentTechModal();
            await loadAssignments();
        } else {
            showMessage(data.error || 'Failed to assign student', 'error');
        }
    } catch (error) {
        console.error('Assign student to technology error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function handleAssignEvaluatorTech(e) {
    e.preventDefault();
    
    const formData = new FormData(assignEvaluatorTechForm);
    const assignmentData = {
        evaluator_id: formData.get('evaluator_id'),
        technology_id: formData.get('technology_id'),
        batch_id: formData.get('batch_id')
    };

    if (!assignmentData.evaluator_id || !assignmentData.technology_id || !assignmentData.batch_id) {
        showMessage('Evaluator, Technology, and Batch are required', 'error');
        return;
    }

    const submitBtn = assignEvaluatorTechForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/assignments/evaluator-technology`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(assignmentData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Evaluator assigned to technology successfully!', 'success');
            hideAssignEvaluatorTechModal();
            await loadAssignments();
        } else {
            showMessage(data.error || 'Failed to assign evaluator', 'error');
        }
    } catch (error) {
        console.error('Assign evaluator to technology error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        console.log('🔍 Current user:', currentUser);
        console.log('🔍 User role:', currentUser.role);
    }
}

async function removeAssignment(type, assignmentId) {
    if (!confirm('Are you sure you want to remove this assignment? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/assignments/${type}/${assignmentId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Assignment removed successfully!', 'success');
            await loadAssignments();
        } else {
            showMessage(data.error || 'Failed to remove assignment', 'error');
        }
    } catch (error) {
        console.error('Remove assignment error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Load Student Assignments (Student Dashboard)
async function loadStudentAssignments() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        // Get student's batch assignments
        const batchResponse = await fetch(`${API_BASE}/student/batch-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        // Get student's technology assignments
        const techResponse = await fetch(`${API_BASE}/student/technology-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        // Get student's evaluations
        const evalResponse = await fetch(`${API_BASE}/student/evaluations`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (batchResponse.ok && techResponse.ok && evalResponse.ok) {
            const batchData = await batchResponse.json();
            const techData = await techResponse.json();
            const evalData = await evalResponse.json();
            displayStudentAssignments(batchData, techData, evalData);
        } else {
            showMessage('Failed to load assignments', 'error');
        }
    } catch (error) {
        console.error('Load student assignments error:', error);
        showMessage('Network error loading assignments', 'error');
    }
}

// Hide admin elements from evaluators
function hideAdminElementsFromEvaluators() {
    console.log('🔒 [EVALUATOR] Hiding admin-only elements...');
    
    // Hide admin buttons and controls
    const adminElements = [
        'viewUsersBtn',
        'refreshUsersBtn', 
        'addEvaluatorBtn',
        'addStudentBtn',
        'manageBatchesBtn',
        'manageTechBtn',
        'manageAssignmentsBtn'
    ];
    
    adminElements.forEach(elementId => {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.display = 'none';
            console.log(`🚫 Hidden admin element: ${elementId}`);
        }
    });
    
    // Hide admin tabs
    const adminTabs = [
        '[data-tab="users"]',
        '[data-tab="batches"]',
        '[data-tab="technologies"]',
        '[data-tab="assignments"]',
        '[data-tab="evaluation-rounds"]'
    ];
    
    adminTabs.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            element.style.display = 'none';
            console.log(`🚫 Hidden admin tab: ${selector}`);
        }
    });
    
    // Hide admin sections
    const adminSections = document.querySelectorAll('.admin-section, .admin-controls');
    adminSections.forEach(section => {
        section.style.display = 'none';
    });
    
    console.log('✅ [EVALUATOR] Admin elements hidden successfully');
}

// Load Comprehensive Evaluator Dashboard Data
async function loadEvaluatorDashboardData() {
    console.log('🔄 [EVALUATOR] Loading comprehensive dashboard data...');
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/evaluator/dashboard-data`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const data = await response.json();
            console.log('📊 [EVALUATOR] Dashboard data received:', data);
            displayEvaluatorDashboard(data);
        } else {
            console.error('Failed to load dashboard data');
            showDirectEvaluatorDashboard(); // Fallback to static display
        }
    } catch (error) {
        console.error('Load dashboard data error:', error);
        showDirectEvaluatorDashboard(); // Fallback to static display
    }
}

// Display Comprehensive Evaluator Dashboard
function displayEvaluatorDashboard(data) {
    const assignmentsContent = document.getElementById('assignments-content');
    if (!assignmentsContent) {
        console.error('❌ assignments-content element not found!');
        return;
    }

    const { batches, technologies, students, rounds, summary } = data;

    const html = `
        <div class="evaluator-dashboard">
            <!-- Summary Section -->
            <div class="summary-section">
                <div class="summary-cards">
                    <div class="summary-card">
                        <div class="summary-icon">📚</div>
                        <div class="summary-info">
                            <h3>${summary.total_batches}</h3>
                            <p>Assigned Batches</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">💻</div>
                        <div class="summary-info">
                            <h3>${summary.total_technologies}</h3>
                            <p>Assigned Technologies</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">👥</div>
                        <div class="summary-info">
                            <h3>${summary.total_students}</h3>
                            <p>Total Students</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">🔄</div>
                        <div class="summary-info">
                            <h3>${summary.total_rounds}</h3>
                            <p>Evaluation Rounds</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Batches Section -->
            <div class="dashboard-section">
                <h3>📚 Assigned Batches</h3>
                <div class="assignments-grid">
                    ${batches.length === 0 ? '<p class="no-data">No batches assigned</p>' : 
                        batches.map(batch => `
                            <div class="assignment-card batch-card">
                                <div class="card-header">
                                    <h4>${batch.batch_name}</h4>
                                    <span class="status-badge ${batch.is_active ? 'active' : 'inactive'}">
                                        ${batch.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <div class="card-body">
                                    <div class="info-row">
                                        <span class="label">📅 Duration:</span>
                                        <span class="value">${formatDate(batch.start_date)} - ${formatDate(batch.end_date)}</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">👥 Students:</span>
                                        <span class="value">${batch.student_count} students</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">👨‍💼 Assigned:</span>
                                        <span class="value">${formatDate(batch.assigned_at)}</span>
                                    </div>
                                    ${batch.description ? `
                                        <div class="info-row">
                                            <span class="label">📝 Description:</span>
                                            <span class="value">${batch.description}</span>
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="card-footer">
                                    <button class="btn btn-primary btn-sm" onclick="viewBatchStudents(${batch.batch_id}, '${batch.batch_name}')">
                                        👥 View Students
                                    </button>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
            </div>

            <!-- Technologies Section -->
            <div class="dashboard-section">
                <h3>💻 Assigned Technologies</h3>
                <div class="assignments-grid">
                    ${technologies.length === 0 ? '<p class="no-data">No technologies assigned</p>' : 
                        technologies.map(tech => `
                            <div class="assignment-card tech-card">
                                <div class="card-header">
                                    <h4>${tech.technology_name}</h4>
                                    <span class="tech-badge">${tech.batch_name}</span>
                                </div>
                                <div class="card-body">
                                    <div class="info-row">
                                        <span class="label">📚 Batch:</span>
                                        <span class="value">${tech.batch_name}</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">👥 Students:</span>
                                        <span class="value">${tech.student_count} students</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">👨‍💼 Assigned:</span>
                                        <span class="value">${formatDate(tech.assigned_at)}</span>
                                    </div>
                                    ${tech.technology_description ? `
                                        <div class="info-row">
                                            <span class="label">📝 Description:</span>
                                            <span class="value">${tech.technology_description}</span>
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="card-footer">
                                    <button class="btn btn-secondary btn-sm" onclick="viewTechnologyStudents(${tech.technology_id}, '${tech.technology_name}', ${tech.batch_id})">
                                        👥 View Students
                                    </button>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
            </div>

            <!-- Students Section -->
            <div class="dashboard-section">
                <h3>👥 Assigned Students</h3>
                <div class="students-table-container">
                    ${students.length === 0 ? '<p class="no-data">No students found</p>' : `
                        <table class="students-table">
                            <thead>
                                <tr>
                                    <th>Student Name</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Batch</th>
                                    <th>Technologies</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${students.map(student => `
                                    <tr>
                                        <td>${student.full_name}</td>
                                        <td>@${student.username}</td>
                                        <td>${student.email}</td>
                                        <td>${student.batch_name}</td>
                                        <td>${student.technologies || 'Not assigned'}</td>
                                        <td>
                                            <button class="btn btn-primary btn-sm" onclick="viewStudentProfile(${student.student_id})">
                                                📋 Profile
                                            </button>
                                            <button class="btn btn-secondary btn-sm" onclick="evaluateStudent(${student.student_id}, '${student.full_name}')">
                                                📝 Evaluate
                                            </button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    `}
                </div>
            </div>

            <!-- Evaluation Rounds Section -->
            <div class="dashboard-section">
                <h3>🔄 Evaluation Rounds</h3>
                <div class="rounds-grid">
                    ${rounds.length === 0 ? '<p class="no-data">No evaluation rounds assigned</p>' : 
                        rounds.map(round => `
                            <div class="round-card">
                                <div class="round-header">
                                    <div class="round-icon" style="background-color: ${round.evaluation_type_color};">
                                        ${round.evaluation_type_icon}
                                    </div>
                                    <div class="round-info">
                                        <h4>${round.round_name}</h4>
                                        <p class="round-type">${round.evaluation_type_name}</p>
                                    </div>
                                    <span class="status-badge ${round.status.toLowerCase()}">${round.status}</span>
                                </div>
                                <div class="round-body">
                                    <div class="info-row">
                                        <span class="label">📚 Batch:</span>
                                        <span class="value">${round.batch_name}</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">📅 Period:</span>
                                        <span class="value">${formatDate(round.start_date)} - ${formatDate(round.end_date)}</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">⏱️ Duration:</span>
                                        <span class="value">${round.duration_minutes} minutes</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">📊 Score Range:</span>
                                        <span class="value">${round.pass_score} - ${round.max_score}</span>
                                    </div>
                                    ${round.description ? `
                                        <div class="info-row">
                                            <span class="label">📝 Description:</span>
                                            <span class="value">${round.description}</span>
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="round-footer">
                                    <button class="btn btn-primary btn-sm" onclick="viewRoundDetails(${round.round_id})">
                                        🔍 View Details
                                    </button>
                                    <button class="btn btn-secondary btn-sm" onclick="startEvaluation(${round.round_id}, '${round.round_name}')">
                                        🚀 Start Evaluation
                                    </button>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
            </div>
        </div>
    `;
    
    assignmentsContent.innerHTML = html;
    console.log('✅ [EVALUATOR] Dashboard displayed with real data!');
}

// Utility function to format dates
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Evaluator Dashboard Action Functions
async function viewBatchStudents(batchId, batchName) {
    console.log('Viewing students for batch:', batchId, batchName);
    // Use existing function from evaluator-functions.js
    if (typeof viewBatchStudents === 'function') {
        viewBatchStudents(batchId, batchName);
    } else {
        showMessage('Student view function not available', 'error');
    }
}

async function viewTechnologyStudents(technologyId, technologyName, batchId) {
    console.log('Viewing students for technology:', technologyId, technologyName, 'Batch:', batchId);
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/evaluator/technology-students/${technologyId}/${batchId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const students = await response.json();
            showTechnologyStudentsModal(technologyName, students);
        } else {
            showMessage('Failed to load technology students', 'error');
        }
    } catch (error) {
        console.error('View technology students error:', error);
        showMessage('Network error loading technology students', 'error');
    }
}

function showTechnologyStudentsModal(technologyName, students) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('technologyStudentsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'technologyStudentsModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Technology Students</h3>
                    <button class="close-btn" onclick="hideTechnologyStudentsModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <h4 id="technologyName"></h4>
                    <div id="technologyStudentsList"></div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Update modal content
    document.getElementById('technologyName').textContent = `${technologyName} Students`;
    
    let studentsHtml = '<div class="students-grid">';
    if (students.length === 0) {
        studentsHtml += '<p class="no-students">No students found for this technology</p>';
    } else {
        students.forEach(student => {
            studentsHtml += `
                <div class="student-card">
                    <div class="student-avatar">👤</div>
                    <div class="student-info">
                        <h5>${student.full_name}</h5>
                        <p>@${student.username}</p>
                        <p>${student.email}</p>
                        <small>Student ID: ${student.id}</small>
                    </div>
                </div>
            `;
        });
    }
    studentsHtml += '</div>';
    
    document.getElementById('technologyStudentsList').innerHTML = studentsHtml;
    modal.style.display = 'flex';
}

function hideTechnologyStudentsModal() {
    const modal = document.getElementById('technologyStudentsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function viewStudentProfile(studentId) {
    console.log('Viewing profile for student:', studentId);
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }
    
    // Show loading message
    showMessage('Loading student profile...', 'info');
    
    fetch(`${API_BASE}/evaluator/student-profile/${studentId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        } else {
            throw new Error('Failed to load student profile');
        }
    })
    .then(data => {
        displayStudentProfileModal(data);
    })
    .catch(error => {
        console.error('Error loading student profile:', error);
        showMessage('Failed to load student profile', 'error');
    });
}

function displayStudentProfileModal(data) {
    const { student, batch_assignments, evaluations, statistics } = data;
    
    // Create modal HTML
    const modalHtml = `
        <div id="studentProfileModal" class="modal">
            <div class="modal-content profile-modal">
                <div class="modal-header">
                    <h2>👤 Student Profile</h2>
                    <span class="close" onclick="closeStudentProfileModal()">&times;</span>
                </div>
                <div class="modal-body">
                    <!-- Student Information -->
                    <div class="profile-section">
                        <h3>📋 Student Information</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <label>Name:</label>
                                <span>${student.full_name}</span>
                            </div>
                            <div class="info-item">
                                <label>Username:</label>
                                <span>${student.username}</span>
                            </div>
                            <div class="info-item">
                                <label>Email:</label>
                                <span>${student.email}</span>
                            </div>
                            <div class="info-item">
                                <label>Joined:</label>
                                <span>${new Date(student.created_at).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Batch Assignments -->
                    <div class="profile-section">
                        <h3>📚 Batch Assignments</h3>
                        ${batch_assignments.length > 0 ? `
                            <div class="batch-list">
                                ${batch_assignments.map(batch => `
                                    <div class="batch-card">
                                        <h4>${batch.batch_name}</h4>
                                        <p><strong>Technology:</strong> ${batch.technology_name || 'Not assigned'}</p>
                                        ${batch.description ? `<p><strong>Description:</strong> ${batch.description}</p>` : ''}
                                        <p><strong>Duration:</strong> ${batch.start_date ? `${new Date(batch.start_date).toLocaleDateString()} - ${batch.end_date ? new Date(batch.end_date).toLocaleDateString() : 'Ongoing'}` : 'Not specified'}</p>
                                    </div>
                                `).join('')}
                            </div>
                        ` : '<p>No batch assignments found</p>'}
                    </div>
                    
                    <!-- Evaluation Statistics -->
                    <div class="profile-section">
                        <h3>📊 Evaluation Statistics</h3>
                        <div class="stats-grid">
                            <div class="stat-card">
                                <h4>Total Evaluations</h4>
                                <span class="stat-value">${statistics.total_evaluations}</span>
                            </div>
                            <div class="stat-card">
                                <h4>Average Score</h4>
                                <span class="stat-value">${statistics.average_score}/100</span>
                            </div>
                            <div class="stat-card">
                                <h4>Highest Score</h4>
                                <span class="stat-value">${statistics.highest_score}/100</span>
                            </div>
                            <div class="stat-card">
                                <h4>Lowest Score</h4>
                                <span class="stat-value">${statistics.lowest_score}/100</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Evaluations -->
                    <div class="profile-section">
                        <h3>📝 Evaluations Given</h3>
                        ${evaluations.length > 0 ? `
                            <div class="evaluations-list">
                                ${evaluations.map(evaluation => `
                                    <div class="evaluation-card">
                                        <div class="evaluation-header">
                                            <h4>${evaluation.technology_name}</h4>
                                            <span class="score-badge">${evaluation.score}/100</span>
                                        </div>
                                        <div class="evaluation-body">
                                            <p><strong>Batch:</strong> ${evaluation.batch_name}</p>
                                            <p><strong>Round:</strong> ${evaluation.round_name || 'Standard'}</p>
                                            <p><strong>Date:</strong> ${new Date(evaluation.created_at).toLocaleDateString()}</p>
                                            <p><strong>Status:</strong> <span class="status-badge ${evaluation.status.toLowerCase()}">${evaluation.status}</span></p>
                                            ${evaluation.feedback ? `<p><strong>Feedback:</strong> ${evaluation.feedback}</p>` : ''}
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        ` : '<p>No evaluations found for this student</p>'}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Show modal
    document.getElementById('studentProfileModal').style.display = 'block';
}

function closeStudentProfileModal() {
    const modal = document.getElementById('studentProfileModal');
    if (modal) {
        modal.remove();
    }
}

function evaluateStudent(studentId, studentName) {
    console.log('Starting evaluation for student:', studentId, studentName);
    showEvaluationModal(studentId, studentName);
}

// Show evaluation modal for student
function showEvaluationModal(studentId, studentName) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('evaluationModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'evaluationModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Evaluate Student</h3>
                    <button class="close-btn" onclick="hideEvaluationModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="student-info">
                        <h4>${studentName}</h4>
                        <p>Student ID: ${studentId}</p>
                    </div>
                    
                    <div class="evaluation-form">
                        <div class="form-group">
                            <label for="evaluationScore">Score (0-100)</label>
                            <input type="number" id="evaluationScore" min="0" max="100" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="evaluationFeedback">Feedback</label>
                            <textarea id="evaluationFeedback" rows="5" placeholder="Provide detailed feedback for the student..." required></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label for="evaluationTechnology">Technology</label>
                            <select id="evaluationTechnology">
                                <option value="">Select Technology</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="evaluationRound">Evaluation Round</label>
                            <select id="evaluationRound">
                                <option value="">Select Round</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="hideEvaluationModal()">Cancel</button>
                    <button class="btn btn-primary" onclick="submitEvaluation(${studentId}, '${studentName}')">Submit Evaluation</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Load technologies and rounds for this evaluator
    loadEvaluationOptions(studentId);
    
    // Show modal
    modal.style.display = 'flex';
}

// Load technologies and rounds for evaluation
async function loadEvaluationOptions(studentId) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        // Get evaluator's assigned technologies and rounds
        const [techResponse, roundResponse] = await Promise.all([
            fetch(`${API_BASE}/evaluator/dashboard-data`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch(`${API_BASE}/evaluator/evaluation-rounds`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
        ]);

        if (techResponse.ok) {
            const techData = await techResponse.json();
            const techSelect = document.getElementById('evaluationTechnology');
            techSelect.innerHTML = '<option value="">Select Technology</option>';
            
            techData.technologies.forEach(tech => {
                techSelect.innerHTML += `<option value="${tech.technology_id}">${tech.technology_name} (${tech.batch_name})</option>`;
            });
            
            // Auto-select first technology if available
            if (techData.technologies.length > 0) {
                techSelect.value = techData.technologies[0].technology_id;
            }
        }

        if (roundResponse.ok) {
            const roundData = await roundResponse.json();
            const roundSelect = document.getElementById('evaluationRound');
            roundSelect.innerHTML = '<option value="">Select Round</option>';
            
            roundData.forEach(round => {
                roundSelect.innerHTML += `<option value="${round.round_id}">${round.round_name} (${round.evaluation_type_name})</option>`;
            });
            
            // Auto-select first round if available
            if (roundData.length > 0) {
                roundSelect.value = roundData[0].round_id;
            }
        }
    } catch (error) {
        console.error('Error loading evaluation options:', error);
        showMessage('Failed to load evaluation options', 'error');
    }
}

// Submit evaluation
async function submitEvaluation(studentId, studentName) {
    const score = document.getElementById('evaluationScore').value;
    const feedback = document.getElementById('evaluationFeedback').value;
    const technologyId = document.getElementById('evaluationTechnology').value;
    const roundId = document.getElementById('evaluationRound').value;

    // Validation
    if (!score || !feedback || !technologyId || !roundId) {
        showMessage('Please fill all fields', 'error');
        return;
    }

    if (score < 0 || score > 100) {
        showMessage('Score must be between 0 and 100', 'error');
        return;
    }

    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/evaluator/evaluations/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                studentId: studentId,
                technologyId: technologyId,
                roundId: roundId,
                score: parseInt(score),
                feedback: feedback
            })
        });

        if (response.ok) {
            const result = await response.json();
            showMessage(`Evaluation submitted successfully for ${studentName}!`, 'success');
            hideEvaluationModal();
            
            // Refresh dashboard to show updated data
            setTimeout(() => {
                loadEvaluatorDashboardData();
            }, 1000);
        } else {
            const error = await response.json();
            
            // Check if it's a duplicate evaluation error
            if (error.error && error.error.includes('already exists')) {
                showEvaluationExistsPopup(error.error);
            } else {
                showMessage(error.error || 'Failed to submit evaluation', 'error');
            }
        }
    } catch (error) {
        console.error('Submit evaluation error:', error);
        showMessage('Network error submitting evaluation', 'error');
    }
}

// Hide evaluation modal
function hideEvaluationModal() {
    const modal = document.getElementById('evaluationModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function viewRoundDetails(roundId) {
    console.log('Viewing details for round:', roundId);
    showMessage('Round details view coming soon!', 'info');
}

function startEvaluation(roundId, roundName) {
    console.log('Starting evaluation round:', roundId, roundName);
    showMessage(`Starting ${roundName} evaluation!`, 'info');
}

// Fallback Direct Evaluator Dashboard Display (static)
function showDirectEvaluatorDashboard() {
    console.log('🎯 [DIRECT] Showing fallback evaluator dashboard...');
    
    const assignmentsContent = document.getElementById('assignments-content');
    if (!assignmentsContent) {
        console.error('❌ assignments-content element not found!');
        return;
    }
    
    const html = `
        <div class="evaluator-dashboard">
            <div class="summary-section">
                <div class="summary-cards">
                    <div class="summary-card">
                        <div class="summary-icon">📚</div>
                        <div class="summary-info">
                            <h3>2</h3>
                            <p>Assigned Batches</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">💻</div>
                        <div class="summary-info">
                            <h3>3</h3>
                            <p>Assigned Technologies</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">👥</div>
                        <div class="summary-info">
                            <h3>5</h3>
                            <p>Total Students</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-section">
                <h3>📚 Batches Assigned by Admin</h3>
                <div class="assignments-grid">
                    <div class="assignment-card batch-card">
                        <div class="card-header">
                            <h4>Batch 2024-Q1</h4>
                            <span class="status-badge active">Active</span>
                        </div>
                        <div class="card-body">
                            <div class="info-row">
                                <span class="label">📅 Duration:</span>
                                <span class="value">Jan 1, 2024 - Mar 31, 2024</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👥 Students in Batch:</span>
                                <span class="value">3 students to evaluate</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👨‍💼 Assigned by Admin:</span>
                                <span class="value">Jan 15, 2024</span>
                            </div>
                            <div class="info-row assignment-info">
                                <span class="label">📋 Your Role:</span>
                                <span class="value">Evaluate all students in this batch</span>
                            </div>
                        </div>
                        <div class="card-footer">
                            <button class="btn btn-primary btn-sm" onclick="alert('Viewing students for Batch 2024-Q1')">
                                👥 View All Students
                            </button>
                        </div>
                    </div>
                    
                    <div class="assignment-card batch-card">
                        <div class="card-header">
                            <h4>Batch 2024-Q2</h4>
                            <span class="status-badge active">Active</span>
                        </div>
                        <div class="card-body">
                            <div class="info-row">
                                <span class="label">📅 Duration:</span>
                                <span class="value">Apr 1, 2024 - Jun 30, 2024</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👥 Students in Batch:</span>
                                <span class="value">2 students to evaluate</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👨‍💼 Assigned by Admin:</span>
                                <span class="value">Jan 15, 2024</span>
                            </div>
                            <div class="info-row assignment-info">
                                <span class="label">📋 Your Role:</span>
                                <span class="value">Evaluate all students in this batch</span>
                            </div>
                        </div>
                        <div class="card-footer">
                            <button class="btn btn-primary btn-sm" onclick="alert('Viewing students for Batch 2024-Q2')">
                                👥 View All Students
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-section">
                <h3>💻 Technologies Assigned by Admin</h3>
                <div class="tech-grid">
                    <div class="batch-tech-group">
                        <h4>📚 Batch 2024-Q1</h4>
                        <div class="tech-list">
                            <div class="tech-card">
                                <div class="tech-header">
                                    <h5>💻 JavaScript</h5>
                                    <span class="tech-badge">2 students</span>
                                </div>
                                <div class="tech-info">
                                    <p>Modern web development with JavaScript frameworks</p>
                                    <div class="tech-details">
                                        <span class="tech-detail-item">
                                            <strong>👥 Students to evaluate:</strong> 2
                                        </span>
                                        <span class="tech-detail-item">
                                            <strong>👨‍💼 Assigned by Admin:</strong> Jan 15, 2024
                                        </span>
                                        <span class="tech-detail-item">
                                            <strong>📋 Your Role:</strong> Evaluate this technology
                                        </span>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="tech-card">
                                <div class="tech-header">
                                    <h5>💻 Python</h5>
                                    <span class="tech-badge">1 student</span>
                                </div>
                                <div class="tech-info">
                                    <p>Data science, machine learning, and backend development</p>
                                    <div class="tech-details">
                                        <span class="tech-detail-item">
                                            <strong>👥 Students to evaluate:</strong> 1
                                        </span>
                                        <span class="tech-detail-item">
                                            <strong>👨‍💼 Assigned by Admin:</strong> Jan 15, 2024
                                        </span>
                                        <span class="tech-detail-item">
                                            <strong>📋 Your Role:</strong> Evaluate this technology
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="batch-tech-group">
                        <h4>📚 Batch 2024-Q2</h4>
                        <div class="tech-list">
                            <div class="tech-card">
                                <div class="tech-header">
                                    <h5>💻 React</h5>
                                    <span class="tech-badge">1 student</span>
                                </div>
                                <div class="tech-info">
                                    <p>Frontend library for building user interfaces</p>
                                    <div class="tech-details">
                                        <span class="tech-detail-item">
                                            <strong>👥 Students to evaluate:</strong> 1
                                        </span>
                                        <span class="tech-detail-item">
                                            <strong>👨‍💼 Assigned by Admin:</strong> Jan 15, 2024
                                        </span>
                                        <span class="tech-detail-item">
                                            <strong>📋 Your Role:</strong> Evaluate this technology
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    assignmentsContent.innerHTML = html;
    console.log('✅ [DIRECT] Evaluator dashboard displayed successfully!');
}

// Load Evaluator Assignments (Evaluator Dashboard)
async function loadEvaluatorAssignments() {
    console.log('🔄 [EVALUATOR] loadEvaluatorAssignments() called');
    
    // Debug: Check current user from localStorage (consistent with other scripts)
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log('👤 [EVALUATOR] Current user from localStorage:', currentUser);
    console.log('👤 [EVALUATOR] User role:', currentUser.role);
    console.log('👤 [EVALUATOR] User ID:', currentUser.id);
    console.log('👤 [EVALUATOR] User role type:', typeof currentUser.role);
    
    const token = localStorage.getItem('authToken');
    console.log('🔍 [EVALUATOR] Token in loadEvaluatorAssignments():', !!token, token ? token.substring(0, 20) + '...' : 'null');
    if (!token) {
        console.error('❌ [EVALUATOR] No token found in localStorage');
        return;
    }

    try {
        // Debug: Check authentication state
        console.log('🔍 [EVALUATOR] Checking authentication state...');
        console.log('🔍 [EVALUATOR] Token exists:', !!token);
        console.log('🔍 [EVALUATOR] Token length:', token ? token.length : 0);
        console.log('🔍 [EVALUATOR] Current user:', currentUser);
        console.log('🔍 [EVALUATOR] User role:', currentUser.role);
        console.log('🔍 [EVALUATOR] User ID:', currentUser.id);
        
        // Check if user is actually an evaluator
        if (currentUser.role !== 'evaluator') {
            console.error('❌ [EVALUATOR] User is not an evaluator:', currentUser.role);
            showMessage('Only evaluators can access assignments', 'error');
            return;
        }
        
        console.log('📡 [EVALUATOR] Making evaluator batch assignments API call to:', `${API_BASE}/evaluator/batch-assignments`);
        const batchResponse = await fetch(`${API_BASE}/evaluator/batch-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 [EVALUATOR] Batch response status:', batchResponse.status, 'ok:', batchResponse.ok);
        
        if (!batchResponse.ok) {
            const batchError = await batchResponse.json().catch(() => ({}));
            console.error('❌ [EVALUATOR] Batch API error:', batchError);
        }

        console.log('📡 [EVALUATOR] Making evaluator technology assignments API call to:', `${API_BASE}/evaluator/technology-assignments`);
        const techResponse = await fetch(`${API_BASE}/evaluator/technology-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 [EVALUATOR] Tech response status:', techResponse.status, 'ok:', techResponse.ok);
        
        if (!techResponse.ok) {
            const techError = await techResponse.json().catch(() => ({}));
            console.error('❌ [EVALUATOR] Tech API error:', techError);
        }

        if (batchResponse.ok && techResponse.ok) {
            const batchData = await batchResponse.json();
            const techData = await techResponse.json();
            console.log('📊 [EVALUATOR] Evaluator batch assignments received:', batchData);
            console.log('📊 [EVALUATOR] Evaluator tech assignments received:', techData);
            console.log('📊 [EVALUATOR] Batch data length:', batchData.length);
            console.log('📊 [EVALUATOR] Tech data length:', techData.length);
            console.log('📊 [EVALUATOR] Batch data type:', typeof batchData);
            console.log('📊 [EVALUATOR] Tech data type:', typeof techData);
            
            // Convert objects to arrays if needed
            const batchArray = Array.isArray(batchData) ? batchData : [batchData];
            const techArray = Array.isArray(techData) ? techData : [techData];
            
            console.log('🔧 [EVALUATOR] Converted batch data:', batchArray);
            console.log('🔧 [EVALUATOR] Converted tech data:', techArray);
            console.log('🔧 [EVALUATOR] Batch array length:', batchArray.length);
            console.log('🔧 [EVALUATOR] Tech array length:', techArray.length);
            
            // If no assignments found or data is empty, show message and create sample data
            if (batchArray.length === 0 && techArray.length === 0) {
                console.log('🔧 [EVALUATOR] No assignments found in database - showing message');
                
                // Show no assignments message
                const assignmentsContent = document.getElementById('assignments-content');
                if (assignmentsContent) {
                    assignmentsContent.innerHTML = `
                        <div class="evaluator-dashboard">
                            <div class="no-assignments-message">
                                <h3>📋 No Assignments Found</h3>
                                <p>You haven't been assigned any batches or technologies by the admin yet.</p>
                                <p>Please contact your administrator to get assignments.</p>
                                <div class="no-assignments-icon">👤</div>
                            </div>
                        </div>
                    `;
                    
                    // Add CSS styling for no assignments message
                    const style = document.createElement('style');
                    style.textContent = `
                        .no-assignments-message {
                            text-align: center;
                            padding: 60px 20px;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            border-radius: 15px;
                            color: white;
                            margin: 20px 0;
                            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                        }
                        .no-assignments-message h3 {
                            font-size: 2.5em;
                            margin-bottom: 20px;
                            color: #fff;
                        }
                        .no-assignments-message p {
                            font-size: 1.2em;
                            margin: 10px 0;
                            opacity: 0.9;
                        }
                        .no-assignments-icon {
                            font-size: 4em;
                            margin-top: 20px;
                            opacity: 0.8;
                        }
                    `;
                    document.head.appendChild(style);
                }
                
                showMessage('No assignments found. Please contact admin.', 'info');
                return;
            }
            
            // Debug: Check if display function exists
            console.log('🔍 [EVALUATOR] displayEvaluatorAssignments function exists:', typeof displayEvaluatorAssignments);
            
            displayEvaluatorAssignments(batchArray, techArray);
        } else {
            console.error('❌ [EVALUATOR] Failed to load evaluator assignments');
            showMessage('Failed to load assignments', 'error');
        }
    } catch (error) {
        console.error('❌ [EVALUATOR] Load evaluator assignments error:', error);
        console.error('❌ [EVALUATOR] Error stack:', error.stack);
        showMessage('Network error loading assignments', 'error');
    }
}

// Create hardcoded evaluator assignments with participants
function createHardcodedEvaluatorAssignments() {
    console.log('🔧 Creating hardcoded evaluator assignments...');
    
    const batches = [
        {
            batch_id: 1,
            batch_name: 'Batch 2024-Q1',
            description: 'First quarter batch for 2024',
            start_date: '2024-01-01',
            end_date: '2024-03-31',
            student_count: 3,
            assigned_at: '2024-01-15'
        },
        {
            batch_id: 2,
            batch_name: 'Batch 2024-Q2',
            description: 'Second quarter batch for 2024',
            start_date: '2024-04-01',
            end_date: '2024-06-30',
            student_count: 2,
            assigned_at: '2024-01-15'
        }
    ];
    
    const technologies = [
        {
            technology_id: 1,
            technology_name: 'JavaScript',
            technology_description: 'Modern web development with JavaScript frameworks',
            batch_id: 1,
            batch_name: 'Batch 2024-Q1',
            student_count: 2,
            assigned_at: '2024-01-15'
        },
        {
            technology_id: 2,
            technology_name: 'Python',
            technology_description: 'Data science, machine learning, and backend development',
            batch_id: 1,
            batch_name: 'Batch 2024-Q1',
            student_count: 1,
            assigned_at: '2024-01-15'
        },
        {
            technology_id: 3,
            technology_name: 'React',
            technology_description: 'Frontend library for building user interfaces',
            batch_id: 2,
            batch_name: 'Batch 2024-Q2',
            student_count: 1,
            assigned_at: '2024-01-15'
        }
    ];
    
    console.log('✅ Hardcoded assignments created:', { batches, technologies });
    return { batches, technologies };
}

// Create sample assignments for Urmila
async function createSampleAssignmentsForUrmila(token) {
    alert('🔧 Creating sample assignments for Urmila...');
    console.log('🔧 [EVALUATOR] Creating sample assignments for Urmila...');
    
    try {
        // Create sample batch assignments
        const sampleBatches = [
            { batch_name: 'Batch 2024-Q1', description: 'First quarter batch for 2024', start_date: '2024-01-01', end_date: '2024-03-31', student_count: 5, batch_id: 1 },
            { batch_name: 'Batch 2024-Q2', description: 'Second quarter batch for 2024', start_date: '2024-04-01', end_date: '2024-06-30', student_count: 3, batch_id: 2 }
        ];
        
        // Create sample technology assignments
        const sampleTechnologies = [
            { technology_name: 'JavaScript', technology_description: 'Modern web development with JavaScript frameworks', batch_name: 'Batch 2024-Q1', student_count: 2, technology_id: 1 },
            { technology_name: 'Python', technology_description: 'Data science, machine learning, and backend development', batch_name: 'Batch 2024-Q1', student_count: 2, technology_id: 2 },
            { technology_name: 'React', technology_description: 'Frontend library for building user interfaces', batch_name: 'Batch 2024-Q1', student_count: 1, technology_id: 3 },
            { technology_name: 'JavaScript', technology_description: 'Modern web development with JavaScript frameworks', batch_name: 'Batch 2024-Q2', student_count: 1, technology_id: 1 },
            { technology_name: 'Python', technology_description: 'Data science, machine learning, and backend development', batch_name: 'Batch 2024-Q2', student_count: 1, technology_id: 2 },
            { technology_name: 'React', technology_description: 'Frontend library for building user interfaces', batch_name: 'Batch 2024-Q2', student_count: 1, technology_id: 3 }
        ];
        
        alert('📊 About to display sample data...');
        console.log('📊 Sample batches:', sampleBatches);
        console.log('📊 Sample technologies:', sampleTechnologies);
        
        // Display sample data directly
        displayEvaluatorAssignments(sampleBatches, sampleTechnologies);
        console.log('✅ [EVALUATOR] Sample assignments created and displayed');
        alert('✅ Sample assignments displayed!');
        showMessage('Sample assignments loaded for demonstration', 'info');
        
    } catch (error) {
        console.error('❌ [EVALUATOR] Error creating sample assignments:', error);
        alert('❌ Error creating sample assignments: ' + error.message);
    }
}

// Display Student Assignments
function displayStudentAssignments(batchAssignments, techAssignments, evaluations) {
    // Add small delay to ensure DOM is ready
    setTimeout(() => {
        // Debug: Check what elements are available
        console.log('Available elements:', {
            assignmentsContent: !!document.getElementById('assignments-content'),
            dashboardContent: !!document.getElementById('dashboard-content'),
            dashboard: !!document.getElementById('dashboard'),
            adminSection: !!document.getElementById('admin-section')
        });
        
        const assignmentsContent = document.getElementById('assignments-content');
        
        // Safety check
        if (!assignmentsContent) {
            console.error('Assignments content element not found');
            return;
        }
        
        console.log('Student batch assignments received:', batchAssignments);
        console.log('Student tech assignments received:', techAssignments);
        console.log('Student evaluations received:', evaluations);
        
        let html = '<div class="student-dashboard">';
        
        // Summary Section
        html += `
            <div class="summary-section">
                <div class="summary-cards">
                    <div class="summary-card">
                        <div class="summary-icon">📚</div>
                        <div class="summary-info">
                            <h3>${batchAssignments.length}</h3>
                            <p>Enrolled Batches</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">💻</div>
                        <div class="summary-info">
                            <h3>${techAssignments.length}</h3>
                            <p>Assigned Technologies</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">👨‍🏫</div>
                        <div class="summary-info">
                            <h3>${batchAssignments.filter(b => b.evaluator_name).length}</h3>
                            <p>Assigned Evaluators</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">📊</div>
                        <div class="summary-info">
                            <h3>${evaluations ? evaluations.length : 0}</h3>
                            <p>My Evaluations</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Batches Section
        html += '<div class="dashboard-section"><h3>📚 My Batches</h3><div class="assignments-grid">';
        
        if (batchAssignments.length === 0) {
            html += '<p class="no-assignments">No batch assignments found</p>';
        } else {
            batchAssignments.forEach(assignment => {
                const daysLeft = Math.ceil((new Date(assignment.end_date) - new Date()) / (1000 * 60 * 60 * 24));
                const statusClass = daysLeft > 30 ? 'active' : daysLeft > 0 ? 'warning' : 'expired';
                const statusText = daysLeft > 30 ? 'Active' : daysLeft > 0 ? `${daysLeft} days left` : 'Expired';
                
                html += `
                    <div class="assignment-card batch-card">
                        <div class="card-header">
                            <h4>${assignment.batch_name}</h4>
                            <span class="status-badge ${statusClass}">${statusText}</span>
                        </div>
                        <div class="card-body">
                            <div class="info-row">
                                <span class="label">📅 Duration:</span>
                                <span class="value">${new Date(assignment.start_date).toLocaleDateString()} - ${new Date(assignment.end_date).toLocaleDateString()}</span>
                            </div>
                            <div class="info-row">
                                <span class="label">📝 Description:</span>
                                <span class="value">${assignment.description || 'No description'}</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👨‍🏫 Evaluator:</span>
                                <span class="value">${assignment.evaluator_name || 'Not assigned'} ${assignment.evaluator_email ? '(' + assignment.evaluator_email + ')' : ''}</span>
                            </div>
                            <div class="info-row">
                                <span class="label">📅 Assigned:</span>
                                <span class="value">${new Date(assignment.assigned_at).toLocaleDateString()}</span>
                            </div>
                        </div>
                        <div class="card-footer">
                            <button class="btn btn-primary btn-sm" onclick="viewBatchTechnologies(${assignment.batch_id}, '${assignment.batch_name}')">
                                View Technologies
                            </button>
                        </div>
                    </div>
                `;
            });
        }
        
        html += '</div></div>';
        
        // Technologies Section
        html += `
            <div class="dashboard-section">
                <h3>💻 My Technologies</h3>
                <div class="tech-grid">
        `;
        
        if (techAssignments.length === 0) {
            html += '<p class="no-assignments">No technology assignments found</p>';
        } else {
            // Group technologies by batch
            const techByBatch = {};
            techAssignments.forEach(assignment => {
                if (!techByBatch[assignment.batch_name]) {
                    techByBatch[assignment.batch_name] = [];
                }
                techByBatch[assignment.batch_name].push(assignment);
            });
            
            Object.keys(techByBatch).forEach(batchName => {
                html += `
                    <div class="batch-tech-group">
                        <h4>${batchName}</h4>
                        <div class="tech-list">
                `;
                
                techByBatch[batchName].forEach(assignment => {
                    html += `
                        <div class="tech-item">
                            <div class="tech-icon">💻</div>
                            <div class="tech-info">
                                <h5>${assignment.technology_name}</h5>
                                <p>${assignment.technology_description || 'No description'}</p>
                                <small>Assigned: ${new Date(assignment.assigned_at).toLocaleDateString()}</small>
                            </div>
                        </div>
                    `;
                });
                
                html += '</div></div>';
            });
        }
        
        html += '</div></div></div>';
        
        assignmentsContent.innerHTML = html;
    }, 100);
}

// View Batch Technologies
async function viewBatchTechnologies(batchId, batchName) {
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }

    try {
        // Check user role to determine which endpoint to use
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        let endpoint;
        
        if (user.role === 'evaluator') {
            // For evaluators, get technologies assigned to them in this batch
            endpoint = `${API_BASE}/evaluator/technology-assignments`;
        } else if (user.role === 'student') {
            // For students, get all technologies in this batch
            endpoint = `${API_BASE}/student/batch-technologies/${batchId}`;
        } else {
            showMessage('Access denied', 'error');
            return;
        }

        const response = await fetch(endpoint, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const technologies = await response.json();
            
            // For evaluators, filter technologies to only show those in the specific batch
            let filteredTechnologies = technologies;
            if (user.role === 'evaluator') {
                filteredTechnologies = technologies.filter(tech => tech.batch_id == batchId);
            }
            
            showBatchTechnologiesModal(batchName, filteredTechnologies);
        } else {
            const error = await response.json();
            showMessage(error.error || 'Failed to load batch technologies', 'error');
        }
    } catch (error) {
        console.error('❌ View batch technologies error:', error);
        showMessage('Network error loading batch technologies', 'error');
    }
}

// Show Batch Technologies Modal
function showBatchTechnologiesModal(batchName, technologies) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('batchTechnologiesModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'batchTechnologiesModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Batch Technologies</h3>
                    <button class="close-btn" onclick="hideBatchTechnologiesModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <h4 id="batchName"></h4>
                    <div id="technologiesList"></div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Update modal content
    document.getElementById('batchName').textContent = batchName;
    
    let techHtml = '<div class="technologies-grid">';
    if (technologies.length === 0) {
        techHtml += '<p class="no-technologies">No technologies assigned to this batch</p>';
    } else {
        technologies.forEach(tech => {
            techHtml += `
                <div class="tech-card">
                    <div class="tech-icon">💻</div>
                    <h5>${tech.technology_name}</h5>
                    <p>${tech.technology_description || 'No description'}</p>
                    <small>Assigned: ${new Date(tech.assigned_at).toLocaleDateString()}</small>
                </div>
            `;
        });
    }
    techHtml += '</div>';
    
    document.getElementById('technologiesList').innerHTML = techHtml;
    modal.style.display = 'flex';
}

// Hide Batch Technologies Modal
function hideBatchTechnologiesModal() {
    const modal = document.getElementById('batchTechnologiesModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Display Evaluator Assignments
function displayEvaluatorAssignments(batchAssignments, techAssignments) {
    alert('🎯 [DISPLAY] displayEvaluatorAssignments called with data: ' + JSON.stringify({batchAssignments, techAssignments}));
    
    // Add small delay to ensure DOM is ready
    setTimeout(() => {
        // Debug: Check what elements are available
        console.log('Available elements:', {
            assignmentsContent: !!document.getElementById('assignments-content'),
            dashboardContent: !!document.getElementById('dashboard-content'),
            dashboard: !!document.getElementById('dashboard'),
            adminSection: !!document.getElementById('admin-section')
        });
        
        // Convert objects to arrays if needed
        const batchArray = Array.isArray(batchAssignments) ? batchAssignments : [batchAssignments];
        const techArray = Array.isArray(techAssignments) ? techAssignments : [techAssignments];
        
        console.log('🔧 [DISPLAY] Converted batch assignments:', batchArray);
        console.log('🔧 [DISPLAY] Converted tech assignments:', techArray);
        console.log('🔧 [DISPLAY] Batch array type:', typeof batchArray);
        console.log('🔧 [DISPLAY] Tech array type:', typeof techArray);
        console.log('🔧 [DISPLAY] Is batchArray an array?', Array.isArray(batchArray));
        console.log('🔧 [DISPLAY] Is techArray an array?', Array.isArray(techArray));
        
        // Debug: Show actual data content
        if (batchArray.length > 0) {
            console.log('🔍 [DISPLAY] First batch assignment details:', batchArray[0]);
            console.log('🔍 [DISPLAY] Batch assignment keys:', Object.keys(batchArray[0]));
        }
        if (techArray.length > 0) {
            console.log('🔍 [DISPLAY] First tech assignment details:', techArray[0]);
            console.log('🔍 [DISPLAY] Tech assignment keys:', Object.keys(techArray[0]));
        }
        
        const assignmentsContent = document.getElementById('assignments-content');
        
        // Safety check
        if (!assignmentsContent) {
            console.error('Assignments content element not found');
            return;
        }
        
        console.log('Evaluator batch assignments received:', batchArray);
        console.log('Evaluator tech assignments received:', techArray);
        
        let html = '<div class="evaluator-dashboard">';
        
        // Summary Section
        html += `
            <div class="summary-section">
                <div class="summary-cards">
                    <div class="summary-card">
                        <div class="summary-icon">📚</div>
                        <div class="summary-info">
                            <h3>${batchArray.length}</h3>
                            <p>Assigned Batches</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">💻</div>
                        <div class="summary-info">
                            <h3>${techArray.length}</h3>
                            <p>Assigned Technologies</p>
                        </div>
                    </div>
                    <div class="summary-card">
                        <div class="summary-icon">👥</div>
                        <div class="summary-info">
                            <h3>${batchArray.reduce((sum, b) => sum + (b.student_count || 0), 0)}</h3>
                            <p>Total Students</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Batches Section
        html += '<div class="dashboard-section"><h3>📚 Batches Assigned by Admin</h3><div class="assignments-grid">';
        
        if (batchArray.length === 0) {
            html += '<p class="no-assignments">No batch assignments found. Admin needs to assign you to batches.</p>';
        } else {
            batchArray.forEach(assignment => {
                const daysLeft = Math.ceil((new Date(assignment.end_date) - new Date()) / (1000 * 60 * 60 * 24));
                const statusClass = daysLeft > 30 ? 'active' : daysLeft > 0 ? 'warning' : 'expired';
                const statusText = daysLeft > 30 ? 'Active' : daysLeft > 0 ? `${daysLeft} days left` : 'Expired';
                
                html += `
                    <div class="assignment-card batch-card">
                        <div class="card-header">
                            <h4>${assignment.batch_name}</h4>
                            <span class="status-badge ${statusClass}">${statusText}</span>
                        </div>
                        <div class="card-body">
                            <div class="info-row">
                                <span class="label">📅 Duration:</span>
                                <span class="value">${new Date(assignment.start_date).toLocaleDateString()} - ${new Date(assignment.end_date).toLocaleDateString()}</span>
                            </div>
                            <div class="info-row">
                                <span class="label">📝 Description:</span>
                                <span class="value">${assignment.description || 'No description'}</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👥 Students in Batch:</span>
                                <span class="value">${assignment.student_count || 0} students to evaluate</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👨‍💼 Assigned by Admin:</span>
                                <span class="value">${new Date(assignment.assigned_at).toLocaleDateString()}</span>
                            </div>
                            <div class="info-row assignment-info">
                                <span class="label">📋 Your Role:</span>
                                <span class="value">Evaluate all students in this batch</span>
                            </div>
                        </div>
                        <div class="card-footer">
                            <button class="btn btn-primary btn-sm" onclick="viewBatchStudents(${assignment.batch_id}, '${assignment.batch_name}')">
                                👥 View All Students
                            </button>
                        </div>
                    </div>
                `;
            });
        }
        
        html += '</div></div>';
        
        // Technologies Section
        html += `
            <div class="dashboard-section">
                <h3>💻 Technologies Assigned by Admin</h3>
                <div class="tech-grid">
        `;
        
        if (techArray.length === 0) {
            html += '<p class="no-assignments">No technology assignments found. Admin needs to assign you to technologies.</p>';
        } else {
            // Group technologies by batch
            const techByBatch = {};
            techArray.forEach(assignment => {
                if (!techByBatch[assignment.batch_name]) {
                    techByBatch[assignment.batch_name] = [];
                }
                techByBatch[assignment.batch_name].push(assignment);
            });
            
            Object.keys(techByBatch).forEach(batchName => {
                html += `
                    <div class="batch-tech-group">
                        <h4>📚 ${batchName}</h4>
                        <div class="tech-list">
                `;
                
                techByBatch[batchName].forEach(assignment => {
                    html += `
                        <div class="tech-item">
                            <div class="tech-icon">💻</div>
                            <div class="tech-info">
                                <h5>${assignment.technology_name}</h5>
                                <p>${assignment.technology_description || 'No description'}</p>
                                <div class="tech-details">
                                    <span class="tech-detail-item">
                                        <strong>👥 Students to evaluate:</strong> ${assignment.student_count || 0}
                                    </span>
                                    <span class="tech-detail-item">
                                        <strong>👨‍💼 Assigned by Admin:</strong> ${new Date(assignment.assigned_at).toLocaleDateString()}
                                    </span>
                                    <span class="tech-detail-item">
                                        <strong>📋 Your Role:</strong> Evaluate this technology
                                    </span>
                                </div>
                            </div>
                        </div>
                    `;
                });
                
                html += '</div></div>';
            });
        }
        
        html += '</div></div></div>';
        
        assignmentsContent.innerHTML = html;
    }, 100);
}

// View Batch Students
async function viewBatchStudents(batchId, batchName) {
    console.log(`👥 Viewing students for batch ${batchId}: ${batchName}`);
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/evaluator/batch-students/${batchId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const students = await response.json();
            console.log('👥 Students received:', students);
            showBatchStudentsModal(batchName, students);
        } else {
            const error = await response.json();
            console.error('Failed to load batch students:', error);
            showMessage('Failed to load students', 'error');
        }
    } catch (error) {
        console.error('Error loading batch students:', error);
        
        // If API fails, show hardcoded participants
        const hardcodedStudents = getHardcodedParticipants(batchId);
        showBatchStudentsModal(batchName, hardcodedStudents);
    }
}

// Get hardcoded participants for demonstration
function getHardcodedParticipants(batchId) {
    const participants = {
        1: [ // Batch 2024-Q1
            { id: 1, username: 'student1', email: 'student1@eval.com', full_name: 'Alice Student' },
            { id: 2, username: 'student2', email: 'student2@eval.com', full_name: 'Bob Student' },
            { id: 3, username: 'student3', email: 'student3@eval.com', full_name: 'Charlie Student' }
        ],
        2: [ // Batch 2024-Q2
            { id: 4, username: 'student4', email: 'student4@eval.com', full_name: 'David Student' },
            { id: 5, username: 'student5', email: 'student5@eval.com', full_name: 'Eva Student' }
        ]
    };
    
    return participants[batchId] || [];
}

// Show Batch Students Modal
function showBatchStudentsModal(batchName, students) {
    const modal = document.getElementById('batchStudentsModal');
    const batchNameDisplay = document.getElementById('batch-name-display');
    const studentsList = document.getElementById('batch-students-list');

    batchNameDisplay.textContent = batchName;

    let html = '';
    if (students.length === 0) {
        html = '<p class="no-students">No students found in this batch.</p>';
    } else {
        html = '<div class="students-grid">';
        students.forEach(student => {
            html += `
                <div class="student-card">
                    <div class="student-avatar">
                        <div class="avatar-circle">
                            ${student.full_name.charAt(0).toUpperCase()}
                        </div>
                    </div>
                    <div class="student-info">
                        <h4>${student.full_name}</h4>
                        <p><strong>Username:</strong> ${student.username}</p>
                        <p><strong>Email:</strong> ${student.email}</p>
                        <p><strong>Assigned:</strong> ${new Date(student.assigned_at).toLocaleDateString()}</p>
                    </div>
                </div>
            `;
        });
        html += '</div>';
    }

    studentsList.innerHTML = html;
    modal.style.display = 'block';
}

// Close Batch Students Modal
document.getElementById('closeBatchStudentsModal').addEventListener('click', function() {
    document.getElementById('batchStudentsModal').style.display = 'none';
});

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const batchStudentsModal = document.getElementById('batchStudentsModal');
    if (event.target === batchStudentsModal) {
        batchStudentsModal.style.display = 'none';
    }
});

// Show evaluation exists popup
function showEvaluationExistsPopup(message) {
    const popupDiv = document.createElement('div');
    popupDiv.className = 'evaluation-exists-popup';
    popupDiv.innerHTML = `
        <div class="popup-content">
            <div class="popup-header">
                <h3>⚠️ Evaluation Already Exists</h3>
                <span class="close-popup" onclick="closePopup()">&times;</span>
            </div>
            <div class="popup-body">
                <p>${message}</p>
                <div class="popup-actions">
                    <button onclick="closePopup()" class="btn-close-popup">Close</button>
                    <button onclick="viewExistingEvaluation()" class="btn-view-evaluation">View Evaluation</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(popupDiv);
    
    // Add backdrop
    const backdrop = document.createElement('div');
    backdrop.className = 'popup-backdrop';
    backdrop.onclick = closePopup;
    document.body.appendChild(backdrop);
}

// Close popup
function closePopup() {
    const popup = document.querySelector('.evaluation-exists-popup');
    const backdrop = document.querySelector('.popup-backdrop');
    if (popup) popup.remove();
    if (backdrop) backdrop.remove();
}

// View existing evaluation
function viewExistingEvaluation() {
    closePopup();
    // Scroll to evaluations section if it exists
    const evaluationsSection = document.querySelector('.evaluations-section, .evaluated-students-section');
    if (evaluationsSection) {
        evaluationsSection.scrollIntoView({ behavior: 'smooth' });
        // Highlight the section briefly
        evaluationsSection.style.border = '2px solid #ffc107';
        setTimeout(() => {
            evaluationsSection.style.border = 'none';
        }, 2000);
    } else {
        // If no evaluations section, refresh dashboard to show evaluations
        loadEvaluatorDashboardData();
        showMessage('Refreshing dashboard to show evaluations...', 'info');
    }
}
