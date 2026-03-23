// Evaluation Rounds Management Functions

console.log('🚀 evaluation-rounds.js script is loading...');
console.log('🔍 Script execution started at:', new Date().toISOString());

// API Base URL
const API_BASE = 'http://localhost:3000/api';

// Test function to verify script is loaded
function testEvaluationRoundsScript() {
    console.log('🧪 Evaluation rounds script test function called');
    return 'Evaluation rounds script is working!';
}

// Make test function globally available immediately
window.testEvaluationRoundsScript = testEvaluationRoundsScript;

console.log('✅ Test function exported to window');
console.log('🔍 Window object test:', {
    hasFunction: typeof window.testEvaluationRoundsScript === 'function',
    functionExists: 'testEvaluationRoundsScript' in window,
    functionName: window.testEvaluationRoundsScript?.name
});

// Utility Functions
function showMessage(text, type = 'info') {
    if (window.showMessage) {
        window.showMessage(text, type);
    } else {
        console.log(`[${type.toUpperCase()}] ${text}`);
        alert(`${type.toUpperCase()}: ${text}`);
    }
}

function formatDate(dateString) {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
}

function closeModal(element) {
    const modal = element.closest('.modal');
    if (modal) {
        modal.remove();
    }
}

// Load Evaluation Types and Rounds
async function loadEvaluationTypesAndRounds() {
    console.log('=== loadEvaluationTypesAndRounds called ===');
    console.log('Current user:', localStorage.getItem('authToken') ? 'Token exists' : 'No token');
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.log('❌ No token found');
        document.getElementById('evaluation-types-list').innerHTML = '<p style="color: red;">Please login to view evaluation types</p>';
        document.getElementById('evaluation-rounds-list').innerHTML = '<p style="color: red;">Please login to view evaluation rounds</p>';
        return;
    }

    console.log('✅ Token found, making API calls...');

    try {
        // Load evaluation types
        console.log('📊 Fetching evaluation types...');
        const typesResponse = await fetch(`${API_BASE}/admin/evaluation-types`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📊 Types response status:', typesResponse.status);
        
        // Load evaluation rounds
        console.log('🔄 Fetching evaluation rounds...');
        const roundsResponse = await fetch(`${API_BASE}/admin/evaluation-rounds`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('🔄 Rounds response status:', roundsResponse.status);

        if (typesResponse.ok && roundsResponse.ok) {
            const types = await typesResponse.json();
            const rounds = await roundsResponse.json();
            
            console.log('✅ Data loaded successfully:');
            console.log('📊 Types count:', types.length);
            console.log('🔄 Rounds count:', rounds.length);
            console.log('📊 Types data:', types);
            console.log('🔄 Rounds data:', rounds);
            
            displayEvaluationTypes(types);
            displayEvaluationRounds(rounds);
        } else {
            console.error('❌ API responses not ok:');
            const typesError = typesResponse.ok ? '' : await typesResponse.text();
            const roundsError = roundsResponse.ok ? '' : await roundsResponse.text();
            console.error('📊 Types error:', typesError);
            console.error('🔄 Rounds error:', roundsError);
            
            showMessage('Failed to load evaluation data', 'error');
            document.getElementById('evaluation-types-list').innerHTML = '<p style="color: red;">Failed to load evaluation types</p>';
            document.getElementById('evaluation-rounds-list').innerHTML = '<p style="color: red;">Failed to load evaluation rounds</p>';
        }
    } catch (error) {
        console.error('❌ Load evaluation data error:', error);
        showMessage('Network error loading evaluation data', 'error');
        document.getElementById('evaluation-types-list').innerHTML = '<p style="color: red;">Network error loading evaluation types</p>';
        document.getElementById('evaluation-rounds-list').innerHTML = '<p style="color: red;">Network error loading evaluation rounds</p>';
    }
    
    console.log('=== loadEvaluationTypesAndRounds finished ===');
}

// Display Evaluation Types
function displayEvaluationTypes(types) {
    console.log('=== displayEvaluationTypes called ===');
    console.log('📊 Types data:', types);
    
    const container = document.getElementById('evaluation-types-list');
    console.log('📊 evaluation-types-list container found:', !!container);
    
    if (!container) {
        console.error('❌ evaluation-types-list container not found');
        return;
    }

    if (!types || types.length === 0) {
        console.log('📊 No types to display');
        container.innerHTML = '<p style="color: #666; font-style: italic;">No evaluation types found. Click "Add Evaluation Type" to create one.</p>';
        return;
    }

    console.log(`📊 Displaying ${types.length} evaluation types`);
    let html = '<div class="evaluation-types-grid">';
    
    types.forEach((type, index) => {
        console.log(`📊 Processing type ${index + 1}:`, type);
        const statusBadge = type.is_active ? 
            '<span class="status-badge active">Active</span>' : 
            '<span class="status-badge inactive">Inactive</span>';
        
        html += `
            <div class="evaluation-type-card">
                <div class="type-header">
                    <span class="type-icon" style="color: ${type.color}">${type.icon}</span>
                    <div class="type-info">
                        <h5>${type.name}</h5>
                        <p>${type.description || 'No description'}</p>
                    </div>
                    <div class="type-actions">
                        ${statusBadge}
                        <button class="btn btn-sm btn-secondary" onclick="editEvaluationType(${type.id})">Edit</button>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
    console.log('📊 Evaluation types HTML set successfully');
    console.log('=== displayEvaluationTypes finished ===');
}

// Display Evaluation Rounds
function displayEvaluationRounds(rounds) {
    console.log('=== displayEvaluationRounds called ===');
    console.log('🔄 Rounds data:', rounds);
    
    const container = document.getElementById('evaluation-rounds-list');
    console.log('🔄 evaluation-rounds-list container found:', !!container);
    
    if (!container) {
        console.error('❌ evaluation-rounds-list container not found');
        return;
    }

    if (!rounds || rounds.length === 0) {
        console.log('🔄 No rounds to display');
        container.innerHTML = '<p style="color: #666; font-style: italic;">No evaluation rounds found. Click "Add Round" to create one.</p>';
        return;
    }

    console.log(`🔄 Displaying ${rounds.length} evaluation rounds`);
    let html = '<div class="evaluation-rounds-grid">';
    
    rounds.forEach((round, index) => {
        console.log(`🔄 Processing round ${index + 1}:`, round);
        const statusClass = round.status.toLowerCase();
        const statusBadge = `<span class="status-badge ${statusClass}">${round.status}</span>`;
        
        html += `
            <div class="round-card">
                <div class="round-header">
                    <div class="round-title">
                        <span class="type-icon" style="color: ${round.color}">${round.icon}</span>
                        <h5>${round.round_name}</h5>
                        <small>${round.evaluation_type_name}</small>
                    </div>
                    <div class="round-actions">
                        ${statusBadge}
                        <button class="btn btn-sm btn-secondary" onclick="editEvaluationRound(${round.id})">Edit</button>
                        
                    </div>
                </div>
                <div class="round-details">
                    <div class="detail-row">
                        <span class="label">📅 Duration:</span>
                        <span class="value">${round.duration_minutes} minutes</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">📊 Score Range:</span>
                        <span class="value">${round.pass_score} - ${round.max_score}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">📅 Period:</span>
                        <span class="value">${formatDate(round.start_date)} - ${formatDate(round.end_date)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">📝 Description:</span>
                        <span class="value">${round.description || 'No description'}</span>
                    </div>
                    ${round.is_mandatory ? '<div class="detail-row"><span class="label">⚠️ Mandatory Round</span></div>' : ''}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
    console.log('🔄 Evaluation rounds HTML set successfully');
    console.log('=== displayEvaluationRounds finished ===');
}

// Add Evaluation Type Modal
function showAddEvaluationTypeModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add Evaluation Type</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <div class="modal-body">
                <form id="addEvaluationTypeForm">
                    <div class="form-group">
                        <label for="evalTypeName">Type Name *</label>
                        <input type="text" id="evalTypeName" name="name" required>
                    </div>
                    <div class="form-group">
                        <label for="evalTypeDescription">Description</label>
                        <textarea id="evalTypeDescription" name="description" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="evalTypeIcon">Icon</label>
                        <input type="text" id="evalTypeIcon" name="icon" placeholder="📋">
                    </div>
                    <div class="form-group">
                        <label for="evalTypeColor">Color</label>
                        <input type="color" id="evalTypeColor" name="color" value="#007bff">
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                        <button type="submit" class="btn btn-primary">Create Type</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    // Handle form submission
    document.getElementById('addEvaluationTypeForm').addEventListener('submit', handleAddEvaluationType);
}

// Add Evaluation Round Modal
function showAddEvaluationRoundModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add Evaluation Round</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <div class="modal-body">
                <form id="addEvaluationRoundForm">
                    <div class="form-group">
                        <label for="roundEvalType">Evaluation Type *</label>
                        <select id="roundEvalType" name="evaluation_type_id" required>
                            <option value="">Select Type</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="roundNumber">Round Number *</label>
                        <input type="number" id="roundNumber" name="round_number" min="1" required>
                    </div>
                    <div class="form-group">
                        <label for="roundName">Round Name *</label>
                        <input type="text" id="roundName" name="round_name" required>
                    </div>
                    <div class="form-group">
                        <label for="roundDescription">Description</label>
                        <textarea id="roundDescription" name="description" rows="3"></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="roundStartDate">Start Date</label>
                            <input type="date" id="roundStartDate" name="start_date">
                        </div>
                        <div class="form-group">
                            <label for="roundEndDate">End Date</label>
                            <input type="date" id="roundEndDate" name="end_date">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="roundMaxScore">Max Score</label>
                            <input type="number" id="roundMaxScore" name="max_score" value="100" min="1" max="100">
                        </div>
                        <div class="form-group">
                            <label for="roundPassScore">Pass Score</label>
                            <input type="number" id="roundPassScore" name="pass_score" value="60" min="1" max="100">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="roundDuration">Duration (minutes)</label>
                            <input type="number" id="roundDuration" name="duration_minutes" value="60" min="1">
                        </div>
                        <div class="form-group">
                            <label for="roundStatus">Status</label>
                            <select id="roundStatus" name="status">
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                                <option value="Upcoming">Upcoming</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="roundInstructions">Instructions</label>
                        <textarea id="roundInstructions" name="instructions" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="roundMandatory" name="is_mandatory">
                            Mandatory Round
                        </label>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                        <button type="submit" class="btn btn-primary">Create Round</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    // Load evaluation types for dropdown
    loadEvaluationTypesForDropdown();
    
    // Handle form submission
    document.getElementById('addEvaluationRoundForm').addEventListener('submit', handleAddEvaluationRound);
}

// Load Evaluation Types for Dropdown
async function loadEvaluationTypesForDropdown() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const types = await response.json();
            const select = document.getElementById('roundEvalType');
            if (select) {
                select.innerHTML = '<option value="">Select Type</option>';
                types.forEach(type => {
                    select.innerHTML += `<option value="${type.id}">${type.icon} ${type.name}</option>`;
                });
            }
        }
    } catch (error) {
        console.error('Load evaluation types for dropdown error:', error);
    }
}

// Handle Add Evaluation Type
async function handleAddEvaluationType(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        
        if (response.ok) {
            showMessage(result.message, 'success');
            closeModal(e.target.closest('.modal'));
            loadEvaluationTypesAndRounds(); // Refresh data
        } else {
            showMessage(result.error || 'Failed to create evaluation type', 'error');
        }
    } catch (error) {
        console.error('Add evaluation type error:', error);
        showMessage('Network error creating evaluation type', 'error');
    }
}

// Handle Add Evaluation Round
async function handleAddEvaluationRound(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-rounds/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        
        if (response.ok) {
            showMessage(result.message, 'success');
            closeModal(e.target.closest('.modal'));
            loadEvaluationTypesAndRounds(); // Refresh data
        } else {
            showMessage(result.error || 'Failed to create evaluation round', 'error');
        }
    } catch (error) {
        console.error('Add evaluation round error:', error);
        showMessage('Network error creating evaluation round', 'error');
    }
}

// Initialize Evaluation Rounds Tab
function initializeEvaluationRounds() {
    console.log('🚀 Initializing evaluation rounds...');
    
    // Add event listeners for evaluation rounds buttons
    const addTypeBtn = document.getElementById('addEvaluationTypeBtn');
    const addRoundBtn = document.getElementById('addEvaluationRoundBtn');
    const addEvaluatorBtn = document.getElementById('addEvaluatorAssignmentBtn');
    const quickSetupBtn = document.getElementById('quickRoundSetupBtn');
    
    console.log('Looking for buttons:', { 
        addTypeBtn: !!addTypeBtn, 
        addRoundBtn: !!addRoundBtn, 
        addEvaluatorBtn: !!addEvaluatorBtn,
        quickSetupBtn: !!quickSetupBtn
    });
    
    if (addTypeBtn) {
        addTypeBtn.addEventListener('click', function() {
            console.log('Add Evaluation Type button clicked');
            showAddEvaluationTypeModal();
        });
    }
    
    if (addRoundBtn) {
        addRoundBtn.addEventListener('click', function() {
            console.log('Add Evaluation Round button clicked');
            showAddEvaluationRoundModal();
        });
    }
    
    if (addEvaluatorBtn) {
        addEvaluatorBtn.addEventListener('click', function() {
            console.log('Add Evaluator Assignment button clicked');
            showAddEvaluatorAssignmentModal();
        });
    }
    
    if (quickSetupBtn) {
        quickSetupBtn.addEventListener('click', function() {
            console.log('Quick Setup button clicked');
            showQuickSetupModal();
        });
    }
    
    // Load evaluation rounds data when tab is clicked
    const evaluationRoundsTab = document.querySelector('[data-tab="evaluation-rounds"]');
    console.log('Looking for evaluation rounds tab:', !!evaluationRoundsTab);
    
    if (evaluationRoundsTab) {
        console.log('Evaluation rounds tab found, adding click listener');
        evaluationRoundsTab.addEventListener('click', function() {
            console.log('Evaluation rounds tab clicked!');
            setTimeout(() => {
                loadEvaluationTypesAndRounds();
                loadEvaluatorDashboardData();
            }, 100); // Small delay to ensure DOM is ready
        });
    } else {
        console.error('Evaluation rounds tab button not found!');
    }
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('📝 DOM loaded, initializing evaluation rounds...');
        setTimeout(initializeEvaluationRounds, 100); // Small delay to ensure other scripts are loaded
    });
} else {
    console.log('📝 DOM already loaded, initializing evaluation rounds...');
    setTimeout(initializeEvaluationRounds, 100); // Small delay to ensure other scripts are loaded
}

// Load Evaluator Assignments
async function loadEvaluatorAssignments() {
    console.log('loadEvaluatorAssignments called');
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.log('No token found');
        return;
    }

    console.log('Token found, fetching evaluator assignments...');

    try {
        const response = await fetch(`${API_BASE}/admin/evaluator-round-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('Evaluator assignments response status:', response.status);

        if (response.ok) {
            const assignments = await response.json();
            console.log('Evaluator assignments loaded:', assignments);
            displayEvaluatorAssignments(assignments);
        } else {
            console.error('Failed to load evaluator assignments');
            showMessage('Failed to load evaluator assignments', 'error');
        }
    } catch (error) {
        console.error('Load evaluator assignments error:', error);
        showMessage('Network error loading evaluator assignments', 'error');
    }
}

// Display Evaluator Assignments
function displayEvaluatorAssignments(assignments) {
    console.log('displayEvaluatorAssignments called with:', assignments);
    
    const container = document.getElementById('evaluator-assignments-list');
    console.log('evaluator-assignments-list container found:', !!container);
    
    if (!container) {
        console.error('evaluator-assignments-list container not found');
        return;
    }

    let html = '<div class="evaluator-assignments-grid">';
    
    assignments.forEach(assignment => {
        const statusBadge = assignment.is_active ? 
            '<span class="status-badge active">Active</span>' : 
            '<span class="status-badge inactive">Inactive</span>';
        
        html += `
            <div class="evaluator-assignment-card">
                <div class="assignment-header">
                    <div class="assignment-info">
                        <span class="type-icon" style="color: ${assignment.color}">${assignment.icon}</span>
                        <div class="assignment-details">
                            <h6>${assignment.evaluation_type_name} - ${assignment.round_name}</h6>
                            <small>${assignment.batch_name}</small>
                        </div>
                    </div>
                    <div class="assignment-actions">
                        ${statusBadge}
                    </div>
                </div>
                <div class="assignment-details">
                    <div class="detail-row">
                        <span class="label">👤 Evaluator:</span>
                        <span class="value">${assignment.evaluator_full_name} (@${assignment.evaluator_name})</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">📅 Assigned:</span>
                        <span class="value">${formatDate(assignment.assigned_at)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">📝 Notes:</span>
                        <span class="value">${assignment.notes || 'No notes'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">👤 Assigned By:</span>
                        <span class="value">${assignment.assigned_by_name}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
    console.log('Evaluator assignments HTML set');
}

// Show Add Evaluator Assignment Modal
function showAddEvaluatorAssignmentModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Assign Evaluator to Round</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <div class="modal-body">
                <form id="addEvaluatorAssignmentForm">
                    <div class="form-group">
                        <label for="evaluator">Evaluator *</label>
                        <select id="evaluator" name="evaluator_id" required>
                            <option value="">Select Evaluator</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="round">Evaluation Round *</label>
                        <select id="round" name="evaluation_round_id" required>
                            <option value="">Select Round</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="batch">Batch *</label>
                        <select id="batch" name="batch_id" required>
                            <option value="">Select Batch</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="notes">Notes</label>
                        <textarea id="notes" name="notes" rows="3" placeholder="Additional notes for this assignment"></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                        <button type="submit" class="btn btn-primary">Assign Evaluator</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    // Load dropdown data
    loadEvaluatorAssignmentDropdowns();
    
    // Handle form submission
    document.getElementById('addEvaluatorAssignmentForm').addEventListener('submit', handleAddEvaluatorAssignment);
}

// Load Dropdown Data for Evaluator Assignment
async function loadEvaluatorAssignmentDropdowns() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        // Load evaluators
        const evalResponse = await fetch(`${API_BASE}/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        // Load evaluation rounds
        const roundsResponse = await fetch(`${API_BASE}/admin/evaluation-rounds`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        // Load batches
        const batchesResponse = await fetch(`${API_BASE}/admin/batches`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (evalResponse.ok && roundsResponse.ok && batchesResponse.ok) {
            const evaluators = await evalResponse.json();
            const rounds = await roundsResponse.json();
            const batches = await batchesResponse.json();
            
            // Populate evaluators dropdown
            const evaluatorSelect = document.getElementById('evaluator');
            if (evaluatorSelect) {
                evaluatorSelect.innerHTML = '<option value="">Select Evaluator</option>';
                evaluators.filter(u => u.role === 'evaluator').forEach(evaluator => {
                    evaluatorSelect.innerHTML += `<option value="${evaluator.id}">${evaluator.full_name} (@${evaluator.username})</option>`;
                });
            }
            
            // Populate rounds dropdown
            const roundSelect = document.getElementById('round');
            if (roundSelect) {
                roundSelect.innerHTML = '<option value="">Select Round</option>';
                rounds.forEach(round => {
                    roundSelect.innerHTML += `<option value="${round.id}">${round.evaluation_type_name} - ${round.round_name}</option>`;
                });
            }
            
            // Populate batches dropdown
            const batchSelect = document.getElementById('batch');
            if (batchSelect) {
                batchSelect.innerHTML = '<option value="">Select Batch</option>';
                batches.forEach(batch => {
                    batchSelect.innerHTML += `<option value="${batch.id}">${batch.name}</option>`;
                });
            }
        }
    } catch (error) {
        console.error('Load dropdown data error:', error);
    }
}

// Handle Add Evaluator Assignment
async function handleAddEvaluatorAssignment(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluator-round-assignments/assign`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        
        if (response.ok) {
            showMessage(result.message, 'success');
            closeModal(e.target.closest('.modal'));
            loadEvaluatorDashboardData(); // Refresh data
        } else {
            showMessage(result.error || 'Failed to assign evaluator', 'error');
        }
    } catch (error) {
        console.error('Add evaluator assignment error:', error);
        showMessage('Network error assigning evaluator', 'error');
    }
}



// Show Quick Setup Modal
function showQuickSetupModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>⚡ Quick Setup - Create Multiple Rounds</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <div class="modal-body">
                <form id="quickSetupForm">
                    <div class="quick-setup-grid">
                        <!-- Technical Test -->
                        <div class="setup-card">
                            <h4>💻 Technical Test</h4>
                            <div class="round-inputs">
                                <div class="form-group">
                                    <label>Number of Rounds</label>
                                    <input type="number" name="technical_rounds" value="2" min="1" max="5">
                                </div>
                                <div class="form-group">
                                    <label>Default Duration (min)</label>
                                    <input type="number" name="technical_duration" value="90" min="15">
                                </div>
                                <div class="form-group">
                                    <label>Default Max Score</label>
                                    <input type="number" name="technical_max_score" value="100" min="1">
                                </div>
                            </div>
                        </div>
                        
                        <!-- HR Interview -->
                        <div class="setup-card">
                            <h4>👥 HR Interview</h4>
                            <div class="round-inputs">
                                <div class="form-group">
                                    <label>Number of Rounds</label>
                                    <input type="number" name="hr_rounds" value="1" min="1" max="3">
                                </div>
                                <div class="form-group">
                                    <label>Default Duration (min)</label>
                                    <input type="number" name="hr_duration" value="60" min="15">
                                </div>
                                <div class="form-group">
                                    <label>Default Max Score</label>
                                    <input type="number" name="hr_max_score" value="100" min="1">
                                </div>
                            </div>
                        </div>
                        
                        <!-- Managerial Interview -->
                        <div class="setup-card">
                            <h4>👔 Managerial Interview</h4>
                            <div class="round-inputs">
                                <div class="form-group">
                                    <label>Number of Rounds</label>
                                    <input type="number" name="managerial_rounds" value="1" min="1" max="3">
                                </div>
                                <div class="form-group">
                                    <label>Default Duration (min)</label>
                                    <input type="number" name="managerial_duration" value="45" min="15">
                                </div>
                                <div class="form-group">
                                    <label>Default Max Score</label>
                                    <input type="number" name="managerial_max_score" value="100" min="1">
                                </div>
                            </div>
                        </div>
                        
                        <!-- Aptitude Test -->
                        <div class="setup-card">
                            <h4>🧠 Aptitude Test</h4>
                            <div class="round-inputs">
                                <div class="form-group">
                                    <label>Number of Rounds</label>
                                    <input type="number" name="aptitude_rounds" value="1" min="1" max="3">
                                </div>
                                <div class="form-group">
                                    <label>Default Duration (min)</label>
                                    <input type="number" name="aptitude_duration" value="120" min="15">
                                </div>
                                <div class="form-group">
                                    <label>Default Max Score</label>
                                    <input type="number" name="aptitude_max_score" value="100" min="1">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                        <button type="submit" class="btn btn-primary">🚀 Create All Rounds</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    // Handle form submission
    document.getElementById('quickSetupForm').addEventListener('submit', handleQuickSetup);
}

// Edit Evaluation Type
function editEvaluationType(typeId) {
    // First fetch the current type data
    const token = localStorage.getItem('authToken');
    if (!token) return;

    fetch(`${API_BASE}/admin/evaluation-types`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(response => response.json())
    .then(types => {
        const type = types.find(t => t.id === typeId);
        if (!type) {
            showMessage('Evaluation type not found', 'error');
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Edit Evaluation Type</h3>
                    <button class="close-btn" onclick="closeModal(this)">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="editEvaluationTypeForm">
                        <input type="hidden" name="id" value="${type.id}">
                        <div class="form-group">
                            <label for="editEvalTypeName">Type Name *</label>
                            <input type="text" id="editEvalTypeName" name="name" value="${type.name}" required>
                        </div>
                        <div class="form-group">
                            <label for="editEvalTypeDescription">Description</label>
                            <textarea id="editEvalTypeDescription" name="description" rows="3">${type.description || ''}</textarea>
                        </div>
                        <div class="form-group">
                            <label for="editEvalTypeIcon">Icon</label>
                            <input type="text" id="editEvalTypeIcon" name="icon" value="${type.icon || '📋'}">
                        </div>
                        <div class="form-group">
                            <label for="editEvalTypeColor">Color</label>
                            <input type="color" id="editEvalTypeColor" name="color" value="${type.color || '#007bff'}">
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="editEvalTypeActive" name="is_active" ${type.is_active ? 'checked' : ''}>
                                Active
                            </label>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                            <button type="submit" class="btn btn-primary">Update Type</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.style.display = 'flex';
        
        // Handle form submission
        document.getElementById('editEvaluationTypeForm').addEventListener('submit', handleEditEvaluationType);
    })
    .catch(error => {
        console.error('Error fetching evaluation type:', error);
        showMessage('Error loading evaluation type', 'error');
    });
}

// Handle Edit Evaluation Type
async function handleEditEvaluationType(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    const typeId = data.id;
    delete data.id; // Remove ID from the data object
    
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types/${typeId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        
        if (response.ok) {
            showMessage(result.message, 'success');
            closeModal(e.target.closest('.modal'));
            loadEvaluationTypesAndRounds(); // Refresh data
        } else {
            showMessage(result.error || 'Failed to update evaluation type', 'error');
        }
    } catch (error) {
        console.error('Update evaluation type error:', error);
        showMessage('Network error updating evaluation type', 'error');
    }
}

// Edit Evaluation Round
function editEvaluationRound(roundId) {
    // First fetch the current round data
    const token = localStorage.getItem('authToken');
    if (!token) return;

    Promise.all([
        fetch(`${API_BASE}/admin/evaluation-rounds`, {
            headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_BASE}/admin/evaluation-types`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
    ])
    .then(async ([roundsResponse, typesResponse]) => {
        const rounds = await roundsResponse.json();
        const types = await typesResponse.json();
        
        const round = rounds.find(r => r.id === roundId);
        if (!round) {
            showMessage('Evaluation round not found', 'error');
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Edit Evaluation Round</h3>
                    <button class="close-btn" onclick="closeModal(this)">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="editEvaluationRoundForm">
                        <input type="hidden" name="id" value="${round.id}">
                        <div class="form-group">
                            <label for="editRoundEvalType">Evaluation Type *</label>
                            <select id="editRoundEvalType" name="evaluation_type_id" required>
                                ${types.map(type => 
                                    `<option value="${type.id}" ${type.id === round.evaluation_type_id ? 'selected' : ''}>${type.icon} ${type.name}</option>`
                                ).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="editRoundNumber">Round Number *</label>
                            <input type="number" id="editRoundNumber" name="round_number" value="${round.round_number}" min="1" required>
                        </div>
                        <div class="form-group">
                            <label for="editRoundName">Round Name *</label>
                            <input type="text" id="editRoundName" name="round_name" value="${round.round_name}" required>
                        </div>
                        <div class="form-group">
                            <label for="editRoundDescription">Description</label>
                            <textarea id="editRoundDescription" name="description" rows="3">${round.description || ''}</textarea>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editRoundStartDate">Start Date</label>
                                <input type="date" id="editRoundStartDate" name="start_date" value="${round.start_date || ''}">
                            </div>
                            <div class="form-group">
                                <label for="editRoundEndDate">End Date</label>
                                <input type="date" id="editRoundEndDate" name="end_date" value="${round.end_date || ''}">
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editRoundMaxScore">Max Score</label>
                                <input type="number" id="editRoundMaxScore" name="max_score" value="${round.max_score}" min="1" max="100">
                            </div>
                            <div class="form-group">
                                <label for="editRoundPassScore">Pass Score</label>
                                <input type="number" id="editRoundPassScore" name="pass_score" value="${round.pass_score}" min="1" max="100">
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editRoundDuration">Duration (minutes)</label>
                                <input type="number" id="editRoundDuration" name="duration_minutes" value="${round.duration_minutes}" min="1">
                            </div>
                            <div class="form-group">
                                <label for="editRoundStatus">Status</label>
                                <select id="editRoundStatus" name="status">
                                    <option value="Active" ${round.status === 'Active' ? 'selected' : ''}>Active</option>
                                    <option value="Inactive" ${round.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                                    <option value="Upcoming" ${round.status === 'Upcoming' ? 'selected' : ''}>Upcoming</option>
                                    <option value="Completed" ${round.status === 'Completed' ? 'selected' : ''}>Completed</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="editRoundInstructions">Instructions</label>
                            <textarea id="editRoundInstructions" name="instructions" rows="3">${round.instructions || ''}</textarea>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="editRoundMandatory" name="is_mandatory" ${round.is_mandatory ? 'checked' : ''}>
                                Mandatory Round
                            </label>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                            <button type="submit" class="btn btn-primary">Update Round</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.style.display = 'flex';
        
        // Handle form submission
        document.getElementById('editEvaluationRoundForm').addEventListener('submit', handleEditEvaluationRound);
    })
    .catch(error => {
        console.error('Error fetching evaluation round:', error);
        showMessage('Error loading evaluation round', 'error');
    });
}

// Handle Edit Evaluation Round
async function handleEditEvaluationRound(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    const roundId = data.id;
    delete data.id; // Remove ID from the data object
    
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-rounds/${roundId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        
        if (response.ok) {
            showMessage(result.message, 'success');
            closeModal(e.target.closest('.modal'));
            loadEvaluationTypesAndRounds(); // Refresh data
        } else {
            showMessage(result.error || 'Failed to update evaluation round', 'error');
        }
    } catch (error) {
        console.error('Update evaluation round error:', error);
        showMessage('Network error updating evaluation round', 'error');
    }
}

// Delete Evaluation Round
async function deleteEvaluationRound(roundId) {
    if (!confirm('Are you sure you want to delete this evaluation round? This action cannot be undone.')) {
        return;
    }
    
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-rounds/${roundId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();
        
        if (response.ok) {
            showMessage(result.message, 'success');
            loadEvaluationTypesAndRounds(); // Refresh data
        } else {
            showMessage(result.error || 'Failed to delete evaluation round', 'error');
        }
    } catch (error) {
        console.error('Delete evaluation round error:', error);
        showMessage('Network error deleting evaluation round', 'error');
    }
}

// Handle Quick Setup
async function handleQuickSetup(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        // Get evaluation types
        const typesResponse = await fetch(`${API_BASE}/admin/evaluation-types`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!typesResponse.ok) {
            showMessage('Failed to load evaluation types', 'error');
            return;
        }

        const types = await typesResponse.json();
        const typeMap = {
            'technical': types.find(t => t.name.toLowerCase().includes('technical')),
            'hr': types.find(t => t.name.toLowerCase().includes('hr')),
            'managerial': types.find(t => t.name.toLowerCase().includes('managerial')),
            'aptitude': types.find(t => t.name.toLowerCase().includes('aptitude'))
        };

        // Create rounds for each type
        const roundsToCreate = [];
        
        // Technical rounds
        for (let i = 1; i <= parseInt(data.technical_rounds); i++) {
            if (typeMap.technical) {
                roundsToCreate.push({
                    evaluation_type_id: typeMap.technical.id,
                    round_number: i,
                    round_name: `Technical Round ${i}`,
                    description: `Technical assessment round ${i} for programming and technical skills evaluation`,
                    max_score: parseInt(data.technical_max_score),
                    pass_score: 60,
                    duration_minutes: parseInt(data.technical_duration),
                    status: 'Active'
                });
            }
        }

        // HR rounds
        for (let i = 1; i <= parseInt(data.hr_rounds); i++) {
            if (typeMap.hr) {
                roundsToCreate.push({
                    evaluation_type_id: typeMap.hr.id,
                    round_number: i,
                    round_name: `HR Interview Round ${i}`,
                    description: `HR interview round ${i} for soft skills and cultural fit assessment`,
                    max_score: parseInt(data.hr_max_score),
                    pass_score: 60,
                    duration_minutes: parseInt(data.hr_duration),
                    status: 'Active'
                });
            }
        }

        // Managerial rounds
        for (let i = 1; i <= parseInt(data.managerial_rounds); i++) {
            if (typeMap.managerial) {
                roundsToCreate.push({
                    evaluation_type_id: typeMap.managerial.id,
                    round_number: i,
                    round_name: `Managerial Interview Round ${i}`,
                    description: `Managerial interview round ${i} for leadership and decision-making assessment`,
                    max_score: parseInt(data.managerial_max_score),
                    pass_score: 60,
                    duration_minutes: parseInt(data.managerial_duration),
                    status: 'Active'
                });
            }
        }

        // Aptitude rounds
        for (let i = 1; i <= parseInt(data.aptitude_rounds); i++) {
            if (typeMap.aptitude) {
                roundsToCreate.push({
                    evaluation_type_id: typeMap.aptitude.id,
                    round_number: i,
                    round_name: `Aptitude Test Round ${i}`,
                    description: `Aptitude test round ${i} for logical reasoning and problem-solving assessment`,
                    max_score: parseInt(data.aptitude_max_score),
                    pass_score: 60,
                    duration_minutes: parseInt(data.aptitude_duration),
                    status: 'Active'
                });
            }
        }

        // Create all rounds
        let successCount = 0;
        for (const round of roundsToCreate) {
            const response = await fetch(`${API_BASE}/admin/evaluation-rounds/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(round)
            });

            if (response.ok) {
                successCount++;
            }
        }

        if (successCount > 0) {
            showMessage(`Successfully created ${successCount} evaluation rounds!`, 'success');
            closeModal(e.target.closest('.modal'));
            loadEvaluationTypesAndRounds(); // Refresh data
        } else {
            showMessage('Failed to create evaluation rounds', 'error');
        }

    } catch (error) {
        console.error('Quick setup error:', error);
        showMessage('Network error during quick setup', 'error');
    }
}

// Confirm script is loaded
console.log('Evaluation Rounds script loaded successfully!');

// Make functions globally accessible
window.loadEvaluationTypesAndRounds = loadEvaluationTypesAndRounds;
window.loadEvaluatorAssignments = loadEvaluatorAssignments;
window.showAddEvaluationTypeModal = showAddEvaluationTypeModal;
window.showAddEvaluationRoundModal = showAddEvaluationRoundModal;
window.editEvaluationType = editEvaluationType;
window.editEvaluationRound = editEvaluationRound;
window.deleteEvaluationRound = deleteEvaluationRound;
window.showAddEvaluatorAssignmentModal = showAddEvaluatorAssignmentModal;
window.handleQuickSetup = handleQuickSetup;
window.testEvaluationRoundsScript = testEvaluationRoundsScript; // Add this line!

console.log('Available functions:', {
    loadEvaluationTypesAndRounds: typeof loadEvaluationTypesAndRounds,
    loadEvaluatorAssignments: typeof loadEvaluatorAssignments,
    showAddEvaluationTypeModal: typeof showAddEvaluationTypeModal,
    showAddEvaluationRoundModal: typeof showAddEvaluationRoundModal
});

console.log('🎉 evaluation-rounds.js script finished loading!');
