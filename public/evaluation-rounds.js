// Evaluation Rounds Management Functions

// DOM Elements
const addEvalTypeBtn = document.getElementById('addEvalTypeBtn');
const addEvalRoundBtn = document.getElementById('addEvalRoundBtn');
const manageEvalAssignmentsBtn = document.getElementById('manageEvalAssignmentsBtn');
const closeAddEvalTypeModal = document.getElementById('closeAddEvalTypeModal');
const closeAddEvalRoundModal = document.getElementById('closeAddEvalRoundModal');
const addEvalTypeForm = document.getElementById('addEvalTypeForm');
const addEvalRoundForm = document.getElementById('addEvalRoundForm');

// Event Listeners
if (addEvalTypeBtn) {
    addEvalTypeBtn.addEventListener('click', showAddEvalTypeModal);
}
if (addEvalRoundBtn) {
    addEvalRoundBtn.addEventListener('click', showAddEvalRoundModal);
}
if (manageEvalAssignmentsBtn) {
    manageEvalAssignmentsBtn.addEventListener('click', showManageEvalAssignmentsModal);
}
if (closeAddEvalTypeModal) {
    closeAddEvalTypeModal.addEventListener('click', hideAddEvalTypeModal);
}
if (closeAddEvalRoundModal) {
    closeAddEvalRoundModal.addEventListener('click', hideAddEvalRoundModal);
}
if (addEvalTypeForm) {
    addEvalTypeForm.addEventListener('submit', handleAddEvalType);
}
if (addEvalRoundForm) {
    addEvalRoundForm.addEventListener('submit', handleAddEvalRound);
}

// Functions
function showAddEvalTypeModal() {
    document.getElementById('addEvalTypeModal').style.display = 'flex';
}

function hideAddEvalTypeModal() {
    document.getElementById('addEvalTypeModal').style.display = 'none';
    document.getElementById('addEvalTypeForm').reset();
}

function showAddEvalRoundModal() {
    loadEvaluationTypes();
    document.getElementById('addEvalRoundModal').style.display = 'flex';
}

function hideAddEvalRoundModal() {
    document.getElementById('addEvalRoundModal').style.display = 'none';
    document.getElementById('addEvalRoundForm').reset();
}

function showManageEvalAssignmentsModal() {
    console.log('🔄 Opening manage evaluator assignments modal...');
    loadAdminEvaluatorAssignments();
    const modal = document.getElementById('manageEvalAssignmentsModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

async function loadAdminEvaluatorAssignments() {
    console.log('🔄 Loading evaluator assignments...');
    
    // Debug: Check what's in localStorage
    const token = localStorage.getItem('authToken');
    const currentUserRaw = localStorage.getItem('currentUser');
    console.log('🔍 Token exists:', !!token);
    console.log('🔍 CurrentUser raw:', currentUserRaw);
    console.log('🔍 CurrentUser type:', typeof currentUserRaw);
    
    if (!token) {
        console.error('❌ No token found in localStorage');
        return;
    }

    // Check if user is admin
    let user;
    try {
        user = JSON.parse(currentUserRaw || '{}');
        console.log('👤 Parsed user:', user);
        console.log('👤 User role:', user.role);
        console.log('👤 User role type:', typeof user.role);
    } catch (error) {
        console.error('❌ Error parsing currentUser:', error);
        user = {};
    }
    
    if (user.role !== 'admin') {
        console.log('❌ Access denied - user is not admin:', user.role);
        console.log('❌ Full user object:', user);
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/evaluator-round-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const assignments = await response.json();
            console.log('📊 Evaluator assignments:', assignments);
            displayEvaluatorAssignments(assignments);
        } else {
            console.error('Failed to load evaluator assignments');
        }
    } catch (error) {
        console.error('Load evaluator assignments error:', error);
    }
}

function displayEvaluatorAssignments(assignments) {
    const container = document.getElementById('evaluator-assignments-content');
    if (!container) return;

    // Debug: Show current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log('🔍 [DISPLAY] Current user:', currentUser);
    console.log('🔍 [DISPLAY] User role:', currentUser.role);
    console.log('🔍 [DISPLAY] Is admin?', currentUser.role === 'admin');

    if (!assignments || assignments.length === 0) {
        container.innerHTML = '<p>No evaluator assignments found.</p>';
        return;
    }

    container.innerHTML = assignments.map(assignment => `
        <div class="assignment-card">
            <div class="assignment-header">
                <h5>${assignment.evaluator_name} - ${assignment.round_name}</h5>
                <span class="status-badge status-${assignment.is_active ? 'active' : 'inactive'}">
                    ${assignment.is_active ? 'Active' : 'Inactive'}
                </span>
            </div>
            <div class="assignment-details">
                <p><strong>Batch:</strong> ${assignment.batch_name}</p>
                <p><strong>Evaluation Type:</strong> ${assignment.evaluation_type_name}</p>
                <p><strong>Assigned:</strong> ${new Date(assignment.assigned_at).toLocaleDateString()}</p>
                <p><strong>Assigned By:</strong> ${assignment.assigned_by_name}</p>
            </div>
            <div class="assignment-actions">
                <button class="action-btn edit-btn" onclick="handleEditAssignment(${assignment.id})">Edit</button>
                ${assignment.is_active ? '' : `<button class="action-btn activate-btn" onclick="handleActivateAssignment(${assignment.id})">Make Active</button>`}
                <button class="action-btn delete-btn" onclick="handleDeleteAssignment(${assignment.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function hideManageEvalAssignmentsModal() {
    const modal = document.getElementById('manageEvalAssignmentsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Handle Edit Assignment with permission check
function handleEditAssignment(assignmentId) {
    console.log('🔧 [HANDLE] Edit assignment called with ID:', assignmentId);
    
    // Check current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log('🔍 [HANDLE] Current user:', currentUser);
    console.log('🔍 [HANDLE] User role:', currentUser.role);
    
    if (currentUser.role !== 'admin') {
        showMessage('Only admins can edit assignments', 'error');
        console.log('❌ [HANDLE] Edit blocked - user is not admin');
        return;
    }
    
    console.log('✅ [HANDLE] User is admin, proceeding with edit');
    editAssignment(assignmentId);
}

// Handle Activate Assignment with permission check
function handleActivateAssignment(assignmentId) {
    console.log('✅ [HANDLE] Activate assignment called with ID:', assignmentId);
    
    // Check current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log('🔍 [HANDLE] Current user:', currentUser);
    console.log('🔍 [HANDLE] User role:', currentUser.role);
    
    if (currentUser.role !== 'admin') {
        showMessage('Only admins can activate assignments', 'error');
        console.log('❌ [HANDLE] Activate blocked - user is not admin');
        return;
    }
    
    if (!confirm('Are you sure you want to activate this assignment?')) {
        return;
    }
    
    console.log('✅ [HANDLE] User is admin, proceeding with activation');
    activateAssignment(assignmentId);
}

// Activate Assignment (API call)
async function activateAssignment(assignmentId) {
    console.log('🔄 [ACTIVATE] Activating assignment:', assignmentId);
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/evaluator-round-assignments/${assignmentId}/activate`, {
            method: 'PUT',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const result = await response.json();
            console.log('✅ [ACTIVATE] Assignment activated:', result);
            showMessage('Assignment activated successfully!', 'success');
            await loadAdminEvaluatorAssignments(); // Refresh the list
        } else {
            const errorData = await response.json().catch(() => ({}));
            console.log('❌ [ACTIVATE] Activation failed:', errorData);
            showMessage(errorData.error || 'Failed to activate assignment', 'error');
        }
    } catch (error) {
        console.error('❌ [ACTIVATE] Error activating assignment:', error);
        showMessage('Network error activating assignment', 'error');
    }
}

// Handle Delete Assignment with permission check
function handleDeleteAssignment(assignmentId) {
    console.log('🗑️ [HANDLE] Delete assignment called with ID:', assignmentId);
    
    // Check current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log('🔍 [HANDLE] Current user:', currentUser);
    console.log('🔍 [HANDLE] User role:', currentUser.role);
    
    if (currentUser.role !== 'admin') {
        showMessage('Only admins can delete assignments', 'error');
        console.log('❌ [HANDLE] Delete blocked - user is not admin');
        return;
    }
    
    console.log('✅ [HANDLE] User is admin, proceeding with delete');
    deleteAssignment(assignmentId);
}

function showAddAssignmentModal() {
    console.log('🔄 Opening add assignment modal...');
    loadAssignmentDropdowns();
    const modal = document.getElementById('addAssignmentModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function hideAddAssignmentModal() {
    const modal = document.getElementById('addAssignmentModal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('addAssignmentForm').reset();
        // Remove any duplicate warnings
        const warning = document.getElementById('duplicate-warning');
        if (warning) warning.remove();
    }
}

async function loadAssignmentDropdowns() {
    console.log('🔄 Loading assignment dropdown data...');
    const token = localStorage.getItem('authToken');
    console.log('🔍 Token check in loadAssignmentDropdowns:', !!token, token ? token.substring(0, 20) + '...' : 'null');
    
    if (!token) {
        console.log('❌ No token found in loadAssignmentDropdowns');
        return;
    }

    try {
        // Load technologies
        console.log('📡 Making technologies API call...');
        console.log('📡 Tech API URL:', `${API_BASE}/admin/technologies`);
        
        try {
            const techResponse = await fetch(`${API_BASE}/admin/technologies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            console.log('📡 Technologies response status:', techResponse.status);
            console.log('📡 Technologies response ok:', techResponse.ok);
            
            if (techResponse.ok) {
                const technologies = await techResponse.json();
                console.log('📊 Technologies data received:', technologies);
                console.log('📊 Technologies type:', typeof technologies);
                console.log('📊 Technologies length:', technologies?.length);
                console.log('📊 Technologies is array:', Array.isArray(technologies));
                
                // Check if technologies is an array and has items
                if (Array.isArray(technologies) && technologies.length > 0) {
                    console.log('✅ Technologies data is valid, but not used in assignments');
                    // Note: Technology is handled through evaluation_round, not directly in assignments
                } else {
                    console.log('⚠️ Technologies data is not a valid array or is empty:', technologies);
                }
            } else {
                console.error('❌ Failed to load technologies - Status:', techResponse.status);
                const errorText = await techResponse.text();
                console.error('❌ Technologies error response:', errorText);
                console.log('🧪 Technologies not needed for assignments - handled through evaluation_round');
            }
        } catch (error) {
            console.error('❌ Technologies API call error:', error);
            console.log('🧪 Technologies not needed for assignments - handled through evaluation_round');
        }

        // Load evaluators
        const evaluatorsResponse = await fetch(`${API_BASE}/admin/evaluators`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (evaluatorsResponse.ok) {
            const evaluators = await evaluatorsResponse.json();
            populateAssignmentDropdown('assignment-evaluator', evaluators, 'id', 'full_name');
            populateAssignmentDropdown('edit-evaluator-id', evaluators, 'id', 'full_name');
        }

        // Load evaluation rounds
        const roundsResponse = await fetch(`${API_BASE}/admin/evaluation-rounds`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (roundsResponse.ok) {
            const rounds = await roundsResponse.json();
            populateAssignmentDropdown('assignment-round', rounds, 'id', 'round_name');
            populateAssignmentDropdown('edit-evaluation-round-id', rounds, 'id', 'round_name');
        }

        // Load batches
        console.log('📡 Making batches API call...');
        console.log('📡 API URL:', `${API_BASE}/admin/batches`);
        console.log('📡 Token exists:', !!token);
        console.log('📡 Token length:', token?.length);
        
        try {
            const batchesResponse = await fetch(`${API_BASE}/admin/batches`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            console.log('📡 Batches response status:', batchesResponse.status);
            console.log('📡 Batches response ok:', batchesResponse.ok);
            
            if (batchesResponse.ok) {
                const batches = await batchesResponse.json();
                console.log('📊 Batches data received:', batches);
                console.log('📊 Batches type:', typeof batches);
                console.log('📊 Batches length:', batches?.length);
                console.log('📊 Batches is array:', Array.isArray(batches));
                
                // Check if batches is an array and has items
                if (Array.isArray(batches) && batches.length > 0) {
                    console.log('✅ Batches data is valid, populating dropdowns...');
                    populateAssignmentDropdown('assignment-batch', batches, 'id', 'name');
                    populateAssignmentDropdown('edit-assignment-batch-id', batches, 'id', 'name');
                } else {
                    console.log('⚠️ Batches data is not a valid array or is empty:', batches);
                    
                    // Test with hardcoded data
                    console.log('🧪 Testing with hardcoded batches...');
                    const testBatches = [
                        { id: 5, name: 'Full stack Development' },
                        { id: 7, name: 'web development' }
                    ];
                    populateAssignmentDropdown('assignment-batch', testBatches, 'id', 'name');
                    populateAssignmentDropdown('edit-assignment-batch-id', testBatches, 'id', 'name');
                }
            } else {
                console.error('❌ Failed to load batches - Status:', batchesResponse.status);
                const errorText = await batchesResponse.text();
                console.error('❌ Batches error response:', errorText);
                
                // Test with hardcoded data even if API fails
                console.log('🧪 Testing with hardcoded batches due to API failure...');
                const testBatches = [
                    { id: 5, name: 'Full stack Development' },
                    { id: 7, name: 'web development' }
                ];
                populateAssignmentDropdown('assignment-batch', testBatches, 'id', 'name');
                populateAssignmentDropdown('edit-assignment-batch-id', testBatches, 'id', 'name');
            }
        } catch (error) {
            console.error('❌ Batches API call error:', error);
            
            // Test with hardcoded data even if there's an error
            console.log('🧪 Testing with hardcoded batches due to error...');
            const testBatches = [
                { id: 5, name: 'Full stack Development' },
                { id: 7, name: 'web development' }
            ];
            populateAssignmentDropdown('assignment-batch', testBatches, 'id', 'name');
            populateAssignmentDropdown('edit-assignment-batch-id', testBatches, 'id', 'name');
        }
    } catch (error) {
        console.error('Load assignment dropdowns error:', error);
    }
}

function populateAssignmentDropdown(selectId, items, valueField, labelField) {
    console.log('🎨 Populating dropdown:', selectId, items);
    console.log('🎨 Items type:', typeof items);
    console.log('🎨 Items length:', items?.length);
    
    const select = document.getElementById(selectId);
    if (!select) {
        console.log('❌ Select element not found:', selectId);
        console.log('🔍 Available elements:', document.querySelectorAll('select'));
        return;
    }
    
    console.log('✅ Found select element:', select);
    console.log('🔍 Current select HTML before:', select.innerHTML);
    
    // Clear existing options
    select.innerHTML = '';
    
    // Add default option
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = `Select ${selectId.replace('assignment-', '').replace('edit-', '').replace('-', ' ').charAt(0).toUpperCase() + selectId.replace('assignment-', '').replace('edit-', '').replace('-', ' ').slice(1)}`;
    select.appendChild(defaultOption);
    
    if (Array.isArray(items) && items.length > 0) {
        console.log(`✅ Adding ${items.length} items to ${selectId}`);
        items.forEach((item, index) => {
            console.log(`🎨 Adding option ${index + 1}:`, item[valueField], item[labelField]);
            const option = document.createElement('option');
            option.value = item[valueField];
            option.textContent = item[labelField];
            select.appendChild(option);
        });
        console.log(`✅ ${selectId} populated with ${items.length} items`);
        console.log('🔍 Final select HTML after:', select.innerHTML);
    } else {
        console.log('⚠️ No items available for:', selectId, items);
    }
}

async function handleAddAssignment(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const assignmentData = {
        evaluator_id: formData.get('evaluator_id'),
        evaluation_round_id: formData.get('evaluation_round_id'),
        batch_id: formData.get('batch_id')
    };

    console.log('📝 Submitting assignment data:', assignmentData);

    if (!assignmentData.evaluator_id || !assignmentData.evaluation_round_id || !assignmentData.batch_id) {
        console.log('❌ Validation failed:', assignmentData);
        showMessage('All fields are required', 'error');
        return;
    }

    // Client-side duplicate check
    console.log('🔍 Checking for existing assignments...');
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Authentication required', 'error');
        return;
    }

    try {
        // Get current assignments to check for duplicates
        const assignmentsResponse = await fetch(`${API_BASE}/admin/evaluator-round-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (assignmentsResponse.ok) {
            const existingAssignments = await assignmentsResponse.json();
            const isDuplicate = existingAssignments.some(assignment => 
                assignment.evaluator_id == assignmentData.evaluator_id &&
                assignment.evaluation_round_id == assignmentData.evaluation_round_id &&
                assignment.batch_id == assignmentData.batch_id
            );

            if (isDuplicate) {
                showMessage('⚠️ Evaluator is already assigned to this round for this batch. Please choose a different combination.', 'error');
                return;
            }
        }
    } catch (error) {
        console.error('Error checking existing assignments:', error);
        // Continue with API call if client-side check fails
    }

    const submitBtn = e.target.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        console.log('📡 Sending POST request to create assignment...');
        const response = await fetch(`${API_BASE}/admin/evaluator-round-assignments/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(assignmentData)
        });

        console.log('📡 Response status:', response.status);
        const data = await response.json();
        console.log('📊 Response data:', data);

        if (response.ok) {
            showMessage('Assignment created successfully!', 'success');
            hideAddAssignmentModal();
            
            // Load appropriate assignments based on user role
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            if (currentUser.role === 'admin') {
                await loadAdminEvaluatorAssignments();
            } else if (currentUser.role === 'evaluator') {
                await loadEvaluatorDashboardData();
            }
        } else {
            if (data.error && data.error.includes('already assigned')) {
                // Show a more user-friendly message with explanation
                const message = `⚠️ This assignment already exists!\n\nThe evaluator is already assigned to this evaluation round for this batch.\n\nPlease choose a different combination of evaluator, evaluation round, or batch.`;
                showMessage('Evaluator is already assigned to this round for this batch. Please choose a different combination.', 'error');
                
                // Also show a popup for better visibility
                if (confirm(message + '\n\nClick OK to continue editing or Cancel to close.')) {
                    // User wants to continue editing - keep modal open
                    return;
                } else {
                    // User wants to close modal
                    hideAddAssignmentModal();
                }
            } else if (data.error && data.error.includes('already exists')) {
                const message = `⚠️ This assignment already exists!\n\nPlease choose a different combination of evaluator, evaluation round, and batch.`;
                showMessage('This assignment already exists. Please choose a different combination.', 'error');
                
                if (confirm(message + '\n\nClick OK to continue editing or Cancel to close.')) {
                    return;
                } else {
                    hideAddAssignmentModal();
                }
            } else {
                console.error('❌ Server error:', data);
                showMessage(data.error || 'Failed to create assignment', 'error');
            }
        }
    } catch (error) {
        console.error('❌ Network error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function editAssignment(assignmentId) {
    console.log('🔧 Edit assignment called with ID:', assignmentId);
    console.log('🔧 Type of assignmentId:', typeof assignmentId);
    console.log('🔧 assignmentId value:', assignmentId);
    
    // Check token first
    const token = localStorage.getItem('authToken');
    console.log('🔍 Token check:', !!token, token ? token.substring(0, 20) + '...' : 'null');
    
    if (!token) {
        console.log('❌ No token found, redirecting to login');
        window.location.href = '/login.html';
        return;
    }
    
    // Find the assignment data
    const assignmentResponse = await fetch(`${API_BASE}/admin/evaluator-round-assignments/${assignmentId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (assignmentResponse.ok) {
        const assignment = await assignmentResponse.json();
        console.log('📊 Assignment data:', assignment);
        
        // Load dropdown options for edit form first
        console.log('🔄 Loading dropdowns for edit modal...');
        await loadAssignmentDropdowns();
        
        // Wait for dropdowns to populate
        console.log('⏳ Waiting for dropdowns to populate...');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Check if dropdown elements exist and have options
        const batchSelect = document.getElementById('edit-assignment-batch-id');
        console.log('🔍 Batch select element:', batchSelect);
        console.log('🔍 Batch select options:', batchSelect?.options?.length);
        
        // Populate edit modal with current data
        console.log('📝 Populating edit modal fields...');
        console.log('📊 Assignment data received:', assignment);
        
        // Set the assignment ID in the hidden field
        const hiddenField = document.getElementById('edit-assignment-id');
        hiddenField.value = assignmentId;
        console.log('🔍 Set assignment ID:', assignmentId);
        console.log('🔍 Hidden field element:', hiddenField);
        console.log('🔍 Hidden field value after setting:', hiddenField.value);
        console.log('🔍 Hidden field value type:', typeof hiddenField.value);
        
        // Set evaluator and evaluation round values
        const evaluatorSelect = document.getElementById('edit-evaluator-id');
        const roundSelect = document.getElementById('edit-evaluation-round-id');
        
        if (evaluatorSelect) {
            evaluatorSelect.value = assignment.evaluator_id;
            console.log('🔍 Set evaluator ID:', assignment.evaluator_id);
        }
        if (roundSelect) {
            roundSelect.value = assignment.evaluation_round_id;
            console.log('🔍 Set evaluation round ID:', assignment.evaluation_round_id);
        }
        if (batchSelect) {
            batchSelect.value = assignment.batch_id;
            console.log('🔍 Set batch ID:', assignment.batch_id);
        }
        // Note: technology is handled through evaluation_round, not directly in assignment
        
        console.log('✅ Edit modal populated, showing modal...');
        // Show edit modal
        document.getElementById('editAssignmentModal').style.display = 'block';
    } else {
        showMessage('Failed to load assignment details', 'error');
    }
}

async function deleteAssignment(assignmentId) {
    console.log('Delete assignment:', assignmentId);
    
    // Debug: Show current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log('🔍 Current user attempting delete:', currentUser);
    console.log('🔍 User role:', currentUser.role);
    console.log('🔍 Is admin?', currentUser.role === 'admin');
    
    // Debug: Show token
    const token = localStorage.getItem('authToken');
    console.log('🔍 Token exists:', !!token);
    console.log('🔍 Token length:', token ? token.length : 0);
    
    if (currentUser.role !== 'admin') {
        showMessage('Only admins can delete assignments', 'error');
        console.log('❌ Delete blocked - user is not admin');
        return;
    }
    
    if (confirm('Are you sure you want to delete this assignment? This action cannot be undone.')) {
        try {
            const apiUrl = `${API_BASE}/admin/evaluator-round-assignments/${assignmentId}`;
            console.log('📡 Making DELETE request to:', apiUrl);
            console.log('📡 Request headers:', {
                'Authorization': `Bearer ${token ? token.substring(0, 20) + '...' : 'null'}`,
                'Content-Type': 'application/json'
            });
            
            const response = await fetch(apiUrl, {
                method: 'DELETE',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            console.log('📡 Response status:', response.status);
            console.log('📡 Response ok:', response.ok);
            console.log('📡 Response headers:', response.headers);
            
            if (response.ok) {
                const responseData = await response.json();
                console.log('✅ Delete successful:', responseData);
                showMessage('Assignment deleted successfully!', 'success');
                await loadAdminEvaluatorAssignments(); // Refresh the list
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.log('❌ Delete failed:', errorData);
                console.log('❌ Response text:', await response.text());
                showMessage(errorData.error || 'Failed to delete assignment', 'error');
            }
        } catch (error) {
            console.error('Delete assignment error:', error);
            showMessage('Network error. Please try again.', 'error');
        }
    }
}

function closeEditAssignmentModal() {
    document.getElementById('editAssignmentModal').style.display = 'none';
    // Remove any duplicate warnings
    const warning = document.getElementById('duplicate-warning');
    if (warning) warning.remove();
}

// Handle edit assignment form submission
async function handleEditAssignment(e) {
    e.preventDefault();
    
    console.log('🚀 Form submitted!');
    
    // Check the hidden field value directly
    const hiddenField = document.getElementById('edit-assignment-id');
    console.log('🔍 Hidden field value at submit:', hiddenField?.value);
    console.log('🔍 Hidden field element at submit:', hiddenField);
    
    const formData = new FormData(e.target);
    const assignmentData = {
        id: formData.get('id'),
        evaluator_id: formData.get('evaluator_id'),
        evaluation_round_id: formData.get('evaluation_round_id'),
        batch_id: formData.get('batch_id')
        // Note: technology_id is not part of evaluator_round_assignments table
    };

    console.log('📝 Updating assignment data:', assignmentData);
    console.log('🔍 Assignment ID from form:', formData.get('id'));
    console.log('🔍 Form data object:');
    for (let [key, value] of formData.entries()) {
        console.log(`  ${key}: ${value}`);
    }

    if (!assignmentData.evaluator_id || !assignmentData.evaluation_round_id || !assignmentData.batch_id) {
        showMessage('All fields are required', 'error');
        return;
    }

    // Client-side duplicate check (exclude current assignment)
    console.log('🔍 Checking for duplicate assignments...');
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Authentication required', 'error');
        return;
    }

    try {
        // Get current assignments to check for duplicates
        const assignmentsResponse = await fetch(`${API_BASE}/admin/evaluator-round-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (assignmentsResponse.ok) {
            const existingAssignments = await assignmentsResponse.json();
            const isDuplicate = existingAssignments.some(assignment => 
                assignment.evaluator_id == assignmentData.evaluator_id &&
                assignment.evaluation_round_id == assignmentData.evaluation_round_id &&
                assignment.batch_id == assignmentData.batch_id &&
                assignment.id != assignmentData.id  // Exclude current assignment
            );

            if (isDuplicate) {
                showMessage('⚠️ Evaluator is already assigned to this round for this batch. Please choose a different combination.', 'error');
                return;
            }
        }
    } catch (error) {
        console.error('Error checking existing assignments:', error);
        // Continue with API call if client-side check fails
    }

    const submitBtn = e.target.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const url = `${API_BASE}/admin/evaluator-round-assignments/${assignmentData.id}`;
        console.log('📡 PUT request URL:', url);
        console.log('📡 Request body:', JSON.stringify(assignmentData));
        
        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(assignmentData)
        });

        console.log('📡 Response status:', response.status);
        console.log('📡 Response ok:', response.ok);

        if (response.ok) {
            showMessage('Assignment updated successfully!', 'success');
            closeEditAssignmentModal();
            await loadEvaluatorDashboardData();
        } else {
            const errorData = await response.json();
            if (errorData.error && errorData.error.includes('already exists')) {
                // Show a more user-friendly message with explanation
                const message = `⚠️ This assignment already exists!\n\nThe evaluator is already assigned to this evaluation round for this batch.\n\nPlease choose a different combination of evaluator, evaluation round, or batch.`;
                showMessage('This assignment already exists. Please choose a different combination.', 'error');
                
                // Also show a popup for better visibility
                if (confirm(message + '\n\nClick OK to continue editing or Cancel to close.')) {
                    // User wants to continue editing - keep modal open
                    return;
                } else {
                    // User wants to close modal
                    closeEditAssignmentModal();
                }
            } else {
                showMessage(errorData.error || 'Failed to update assignment', 'error');
            }
        }
    } catch (error) {
        console.error('❌ Network error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function loadEvaluationTypes() {
    console.log('🔄 Loading evaluation types for dropdown...');
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.log('❌ No token found');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 Evaluation types response status:', response.status);

        if (response.ok) {
            const data = await response.json();
            console.log('📊 Evaluation types for dropdown - Raw response:', data);
            console.log('📊 Data type:', typeof data);
            console.log('📊 Is array:', Array.isArray(data));
            
            if (data) {
                console.log('📊 Data keys:', Object.keys(data));
                console.log('📊 Data length:', data.length);
            }
            
            populateEvaluationTypesDropdown(data); 
        } else {
            const errorData = await response.json();
            console.error('❌ Error loading evaluation types:', errorData);
        }
    } catch (error) {
        console.error('❌ Load evaluation types error:', error);
    }
}

function populateEvaluationTypesDropdown(types) {
    console.log('🎨 Populating evaluation types dropdown:', types);
    const select = document.getElementById('eval-round-type');
    if (select) {
        select.innerHTML = '<option value="">Select Evaluation Type</option>';
        
        // Handle different response formats
        let typesArray = types;
        if (!Array.isArray(types)) {
            if (types && types.types) {
                typesArray = types.types;
            } else if (types && Array.isArray(types.data)) {
                typesArray = types.data;
            } else {
                console.log('⚠️ Invalid data format received:', types);
                return;
            }
        }
        
        if (typesArray && typesArray.length > 0) {
            typesArray.forEach(type => {
                select.innerHTML += `<option value="${type.id}">${type.icon} ${type.name}</option>`;
            });
            console.log('✅ Dropdown populated with', typesArray.length, 'types');
        } else {
            console.log('⚠️ No evaluation types available for dropdown');
        }
    } else {
        console.log('❌ eval-round-type dropdown element not found');
    }
}

async function handleAddEvalType(e) {
    e.preventDefault();
    
    const formData = new FormData(addEvalTypeForm);
    const evalTypeData = {
        name: formData.get('name'),
        description: formData.get('description'),
        icon: formData.get('icon'),
        color: formData.get('color')
    };

    if (!evalTypeData.name) {
        showMessage('Evaluation type name is required', 'error');
        return;
    }

    const submitBtn = addEvalTypeForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(evalTypeData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Evaluation type created successfully!', 'success');
            hideAddEvalTypeModal();
            await loadEvaluationTypesList();
            await loadEvaluationRounds();
        } else {
            showMessage(data.error || 'Failed to create evaluation type', 'error');
        }
    } catch (error) {
        console.error('Add evaluation type error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function handleAddEvalRound(e) {
    e.preventDefault();
    
    const formData = new FormData(addEvalRoundForm);
    const evalRoundData = {
        evaluation_type_id: formData.get('evaluation_type_id'),
        round_number: formData.get('round_number'),
        round_name: formData.get('round_name'),
        description: formData.get('description'),
        start_date: formData.get('start_date'),
        end_date: formData.get('end_date'),
        status: formData.get('status'),
        max_score: formData.get('max_score'),
        pass_score: formData.get('pass_score'),
        duration_minutes: formData.get('duration_minutes'),
        instructions: formData.get('instructions'),
        is_mandatory: formData.get('is_mandatory') ? 1 : 0
    };

    console.log('📝 Submitting evaluation round data:', evalRoundData);

    if (!evalRoundData.evaluation_type_id || !evalRoundData.round_number || !evalRoundData.round_name) {
        console.log('❌ Validation failed:', evalRoundData);
        showMessage('Evaluation type, round number, and round name are required', 'error');
        return;
    }

    const submitBtn = addEvalRoundForm.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        console.log('📡 Sending POST request to create evaluation round...');
        const response = await fetch(`${API_BASE}/admin/evaluation-rounds/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(evalRoundData)
        });

        console.log('📡 Response status:', response.status);
        const data = await response.json();
        console.log('📊 Response data:', data);

        if (response.ok) {
            showMessage('Evaluation round created successfully!', 'success');
            hideAddEvalRoundModal();
            await loadEvaluationRounds();
        } else {
            console.error('❌ Server error:', data);
            showMessage(data.error || 'Failed to create evaluation round', 'error');
        }
    } catch (error) {
        console.error('❌ Network error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

async function loadEvaluationRounds() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-rounds`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const data = await response.json();
            console.log('📊 Evaluation rounds data:', data);
            displayEvaluationRounds(data); // Use data directly, not data.rounds
        } else {
            const errorData = await response.json();
            console.error('❌ Error loading evaluation rounds:', errorData);
        }
    } catch (error) {
        console.error('Load evaluation rounds error:', error);
    }
}

function displayEvaluationRounds(rounds) {
    console.log('🎨 Displaying evaluation rounds:', rounds);
    const roundsList = document.getElementById('evaluation-rounds-list');
    if (!roundsList) {
        console.log('❌ evaluation-rounds-list element not found');
        return;
    }

    if (!rounds || rounds.length === 0) {
        roundsList.innerHTML = '<p>No evaluation rounds found.</p>';
        console.log('📝 No evaluation rounds to display');
        return;
    }

    console.log('📋 Creating HTML for', rounds.length, 'evaluation rounds');
    roundsList.innerHTML = rounds.map(round => `
        <div class="item-card">
            <div class="item-header">
                <h5>${round.round_name}</h5>
                <span class="status-badge status-${round.status.toLowerCase()}">${round.status}</span>
            </div>
            <div class="item-details">
                <p><strong>Type:</strong> ${round.evaluation_type_icon} ${round.evaluation_type_name}</p>
                <p><strong>Round:</strong> ${round.round_number}</p>
                <p><strong>Max Score:</strong> ${round.max_score}</p>
                <p><strong>Pass Score:</strong> ${round.pass_score}</p>
                <p><strong>Duration:</strong> ${round.duration_minutes} minutes</p>
                <p><strong>Mandatory:</strong> ${round.is_mandatory ? 'Yes' : 'No'}</p>
                ${round.description ? `<p><strong>Description:</strong> ${round.description}</p>` : ''}
                ${round.instructions ? `<p><strong>Instructions:</strong> ${round.instructions}</p>` : ''}
            </div>
            <div class="item-actions">
                <button class="action-btn edit-btn" onclick="editEvaluationRound(${round.id})">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteEvaluationRound(${round.id})">Delete</button>
            </div>
        </div>
    `).join('');
    console.log('✅ Evaluation rounds displayed successfully');
}

async function loadEvaluationTypesList() {
    console.log('🔄 Loading evaluation types list...');
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.log('❌ No token found');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 Evaluation types response status:', response.status);

        if (response.ok) {
            const data = await response.json();
            console.log('📊 Evaluation types data:', data);
            displayEvaluationTypes(data); // Use data directly, not data.types
        } else {
            const errorData = await response.json();
            console.error('❌ Error loading evaluation types:', errorData);
        }
    } catch (error) {
        console.error('❌ Load evaluation types error:', error);
    }
}

function displayEvaluationTypes(types) {
    console.log('🎨 Displaying evaluation types:', types);
    const typesList = document.getElementById('evaluation-types-list');
    if (!typesList) {
        console.log('❌ evaluation-types-list element not found');
        return;
    }

    if (types.length === 0) {
        typesList.innerHTML = '<p>No evaluation types found.</p>';
        console.log('📝 No evaluation types to display');
        return;
    }

    console.log('📋 Creating HTML for', types.length, 'evaluation types');
    typesList.innerHTML = types.map(type => `
        <div class="item-card">
            <div class="item-header">
                <h5>${type.icon} ${type.name}</h5>
                <span class="status-badge status-${type.is_active ? 'active' : 'inactive'}">
                    ${type.is_active ? 'Active' : 'Inactive'}
                </span>
            </div>
            <div class="item-details">
                ${type.description ? `<p><strong>Description:</strong> ${type.description}</p>` : ''}
            </div>
            <div class="item-actions">
                <button class="action-btn edit-btn" onclick="editEvaluationType(${type.id})">Edit</button>
            </div>
        </div>
    `).join('');
    console.log('✅ Evaluation types displayed successfully');
}

function editEvaluationType(id) {
    // Load current type data and show edit modal
    loadSingleEvaluationType(id);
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
            showMessage(result.message || 'Evaluation round deleted successfully', 'success');
            loadEvaluationRoundsList(); // Refresh the list
        } else {
            showMessage(result.error || 'Failed to delete evaluation round', 'error');
        }
    } catch (error) {
        console.error('Delete evaluation round error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

function deleteEvaluationType(id) {
    if (!confirm('Are you sure you want to delete this evaluation type? This action cannot be undone.')) {
        return;
    }
    deleteSingleEvaluationType(id);
}

function editEvaluationRound(id) {
    // Load current round data and show edit modal
    loadSingleEvaluationRound(id);
}

function deleteEvaluationRound(id) {
    if (!confirm('Are you sure you want to delete this evaluation round? This action cannot be undone.')) {
        return;
    }
    deleteSingleEvaluationRound(id);
}

// Load single evaluation type for editing
async function loadSingleEvaluationType(id) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const type = await response.json();
            showEditEvalTypeModal(type);
        } else {
            showMessage('Failed to load evaluation type', 'error');
        }
    } catch (error) {
        console.error('Load evaluation type error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Delete single evaluation type
async function deleteSingleEvaluationType(id) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            showMessage('Evaluation type deleted successfully!', 'success');
            await loadEvaluationTypesList();
        } else {
            const data = await response.json();
            showMessage(data.error || 'Failed to delete evaluation type', 'error');
        }
    } catch (error) {
        console.error('Delete evaluation type error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Load single evaluation round for editing
async function loadSingleEvaluationRound(id) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-rounds/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const round = await response.json();
            showEditEvalRoundModal(round);
        } else {
            showMessage('Failed to load evaluation round', 'error');
        }
    } catch (error) {
        console.error('Load evaluation round error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Delete single evaluation round
async function deleteSingleEvaluationRound(id) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-rounds/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            showMessage('Evaluation round deleted successfully!', 'success');
            await loadEvaluationRounds();
        } else {
            const data = await response.json();
            showMessage(data.error || 'Failed to delete evaluation round', 'error');
        }
    } catch (error) {
        console.error('Delete evaluation round error:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Show edit evaluation type modal
function showEditEvalTypeModal(type) {
    // Create edit modal if it doesn't exist
    let editModal = document.getElementById('editEvalTypeModal');
    if (!editModal) {
        editModal = createEditEvalTypeModal();
        document.body.appendChild(editModal);
    }
    
    // Populate form with existing data
    document.getElementById('edit-eval-type-id').value = type.id;
    document.getElementById('edit-eval-type-name').value = type.name;
    document.getElementById('edit-eval-type-description').value = type.description || '';
    document.getElementById('edit-eval-type-icon').value = type.icon || '💻';
    document.getElementById('edit-eval-type-color').value = type.color || '#007bff';
    document.getElementById('edit-eval-type-active').value = type.is_active ? 'true' : 'false';
    
    editModal.style.display = 'flex';
}

// Show edit evaluation round modal
function showEditEvalRoundModal(round) {
    // Create edit modal if it doesn't exist
    let editModal = document.getElementById('editEvalRoundModal');
    if (!editModal) {
        editModal = createEditEvalRoundModal();
        document.body.appendChild(editModal);
    }
    
    // Load evaluation types for dropdown
    loadEvaluationTypesForEdit();
    
    // Populate form with existing data
    setTimeout(() => {
        document.getElementById('edit-eval-round-id').value = round.id;
        document.getElementById('edit-eval-round-type').value = round.evaluation_type_id;
        document.getElementById('edit-eval-round-number').value = round.round_number;
        document.getElementById('edit-eval-round-name').value = round.round_name;
        document.getElementById('edit-eval-round-description').value = round.description || '';
        document.getElementById('edit-eval-round-start-date').value = round.start_date || '';
        document.getElementById('edit-eval-round-end-date').value = round.end_date || '';
        document.getElementById('edit-eval-round-status').value = round.status;
        document.getElementById('edit-eval-round-max-score').value = round.max_score;
        document.getElementById('edit-eval-round-pass-score').value = round.pass_score;
        document.getElementById('edit-eval-round-duration').value = round.duration_minutes;
        document.getElementById('edit-eval-round-instructions').value = round.instructions || '';
        document.getElementById('edit-eval-round-mandatory').checked = round.is_mandatory;
    }, 100);
    
    editModal.style.display = 'flex';
}

// Create edit evaluation type modal
function createEditEvalTypeModal() {
    const modal = document.createElement('div');
    modal.id = 'editEvalTypeModal';
    modal.className = 'modal';
    modal.style.display = 'none';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Edit Evaluation Type</h3>
                <button class="modal-close" onclick="hideEditEvalTypeModal()">&times;</button>
            </div>
            <form class="modal-form" id="editEvalTypeForm">
                <input type="hidden" id="edit-eval-type-id" name="id">
                <div class="form-group">
                    <label for="edit-eval-type-name">Type Name</label>
                    <input type="text" id="edit-eval-type-name" name="name" required>
                </div>
                <div class="form-group">
                    <label for="edit-eval-type-description">Description</label>
                    <textarea id="edit-eval-type-description" name="description" rows="3"></textarea>
                </div>
                <div class="form-group">
                    <label for="edit-eval-type-icon">Icon</label>
                    <input type="text" id="edit-eval-type-icon" name="icon" placeholder="💻">
                </div>
                <div class="form-group">
                    <label for="edit-eval-type-color">Color</label>
                    <input type="color" id="edit-eval-type-color" name="color" value="#007bff">
                </div>
                <div class="form-group">
                    <label for="edit-eval-type-active">Status</label>
                    <select id="edit-eval-type-active" name="is_active">
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                </div>
                <button type="submit" class="auth-btn">Update Evaluation Type</button>
            </form>
        </div>
    `;
    
    // Add submit event listener
    modal.querySelector('#editEvalTypeForm').addEventListener('submit', handleEditEvalType);
    
    return modal;
}

// Create edit evaluation round modal
function createEditEvalRoundModal() {
    const modal = document.createElement('div');
    modal.id = 'editEvalRoundModal';
    modal.className = 'modal';
    modal.style.display = 'none';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Edit Evaluation Round</h3>
                <button class="modal-close" onclick="hideEditEvalRoundModal()">&times;</button>
            </div>
            <form class="modal-form" id="editEvalRoundForm">
                <input type="hidden" id="edit-eval-round-id" name="id">
                <div class="form-group">
                    <label for="edit-eval-round-type">Evaluation Type</label>
                    <select id="edit-eval-round-type" name="evaluation_type_id" required>
                        <option value="">Select Evaluation Type</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-number">Round Number</label>
                    <input type="number" id="edit-eval-round-number" name="round_number" min="1" required>
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-name">Round Name</label>
                    <input type="text" id="edit-eval-round-name" name="round_name" required>
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-description">Description</label>
                    <textarea id="edit-eval-round-description" name="description" rows="3"></textarea>
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-start-date">Start Date</label>
                    <input type="date" id="edit-eval-round-start-date" name="start_date">
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-end-date">End Date</label>
                    <input type="date" id="edit-eval-round-end-date" name="end_date">
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-status">Status</label>
                    <select id="edit-eval-round-status" name="status">
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-max-score">Max Score</label>
                    <input type="number" id="edit-eval-round-max-score" name="max_score" value="100" min="1" max="1000">
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-pass-score">Pass Score</label>
                    <input type="number" id="edit-eval-round-pass-score" name="pass_score" value="60" min="1" max="1000">
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-duration">Duration (minutes)</label>
                    <input type="number" id="edit-eval-round-duration" name="duration_minutes" value="60" min="1">
                </div>
                <div class="form-group">
                    <label for="edit-eval-round-instructions">Instructions</label>
                    <textarea id="edit-eval-round-instructions" name="instructions" rows="4"></textarea>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="edit-eval-round-mandatory" name="is_mandatory">
                        Mandatory Round
                    </label>
                </div>
                <button type="submit" class="auth-btn">Update Evaluation Round</button>
            </form>
        </div>
    `;
    
    // Add submit event listener
    modal.querySelector('#editEvalRoundForm').addEventListener('submit', handleEditEvalRound);
    
    return modal;
}

// Hide edit modals
function hideEditEvalTypeModal() {
    const modal = document.getElementById('editEvalTypeModal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('editEvalTypeForm').reset();
    }
}

function hideEditEvalRoundModal() {
    const modal = document.getElementById('editEvalRoundModal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('editEvalRoundForm').reset();
    }
}

// Load evaluation types for edit dropdown
async function loadEvaluationTypesForEdit() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const types = await response.json();
            const select = document.getElementById('edit-eval-round-type');
            if (select) {
                select.innerHTML = '<option value="">Select Evaluation Type</option>';
                types.forEach(type => {
                    select.innerHTML += `<option value="${type.id}">${type.icon} ${type.name}</option>`;
                });
            }
        }
    } catch (error) {
        console.error('Load evaluation types for edit error:', error);
    }
}

// Handle edit evaluation type form submission
async function handleEditEvalType(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const evalTypeData = {
        id: formData.get('id'),
        name: formData.get('name'),
        description: formData.get('description'),
        icon: formData.get('icon'),
        color: formData.get('color'),
        is_active: formData.get('is_active') === 'true'
    };

    if (!evalTypeData.name) {
        showMessage('Evaluation type name is required', 'error');
        return;
    }

    const submitBtn = e.target.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-types/${evalTypeData.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(evalTypeData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Evaluation type updated successfully!', 'success');
            hideEditEvalTypeModal();
            await loadEvaluationTypesList();
        } else {
            showMessage(data.error || 'Failed to update evaluation type', 'error');
        }
    } catch (error) {
        console.error('Update evaluation type error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Handle edit evaluation round form submission
async function handleEditEvalRound(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const evalRoundData = {
        id: formData.get('id'),
        evaluation_type_id: formData.get('evaluation_type_id'),
        round_number: formData.get('round_number'),
        round_name: formData.get('round_name'),
        description: formData.get('description'),
        start_date: formData.get('start_date'),
        end_date: formData.get('end_date'),
        status: formData.get('status'),
        max_score: formData.get('max_score'),
        pass_score: formData.get('pass_score'),
        duration_minutes: formData.get('duration_minutes'),
        instructions: formData.get('instructions'),
        is_mandatory: formData.get('is_mandatory') ? 1 : 0
    };

    if (!evalRoundData.evaluation_type_id || !evalRoundData.round_number || !evalRoundData.round_name) {
        showMessage('Evaluation type, round number, and round name are required', 'error');
        return;
    }

    const submitBtn = e.target.querySelector('.auth-btn');
    setButtonLoading(submitBtn, true);

    try {
        const response = await fetch(`${API_BASE}/admin/evaluation-rounds/${evalRoundData.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(evalRoundData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Evaluation round updated successfully!', 'success');
            hideEditEvalRoundModal();
            await loadEvaluationRounds();
        } else {
            showMessage(data.error || 'Failed to update evaluation round', 'error');
        }
    } catch (error) {
        console.error('Update evaluation round error:', error);
        showMessage('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Real-time duplicate checking function
async function checkAssignmentDuplicate(evaluatorId, roundId, batchId, excludeId = null) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const assignmentsResponse = await fetch(`${API_BASE}/admin/evaluator-round-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (assignmentsResponse.ok) {
            const existingAssignments = await assignmentsResponse.json();
            const isDuplicate = existingAssignments.some(assignment => 
                assignment.evaluator_id == evaluatorId &&
                assignment.evaluation_round_id == roundId &&
                assignment.batch_id == batchId &&
                (!excludeId || assignment.id != excludeId)
            );

            // Show or hide warning message
            const existingWarning = document.getElementById('duplicate-warning');
            if (isDuplicate) {
                if (!existingWarning) {
                    const warning = document.createElement('div');
                    warning.id = 'duplicate-warning';
                    warning.className = 'duplicate-warning';
                    warning.innerHTML = '⚠️ <strong>Duplicate Assignment:</strong> Evaluator is already assigned to this round for this batch.';
                    warning.style.cssText = `
                        background-color: #fff3cd;
                        border: 1px solid #ffeaa7;
                        color: #856404;
                        padding: 10px;
                        margin: 10px 0;
                        border-radius: 4px;
                        font-size: 14px;
                    `;
                    
                    // Insert after the last form field
                    const form = document.getElementById('addAssignmentForm') || document.getElementById('editAssignmentForm');
                    if (form) {
                        const submitBtn = form.querySelector('.auth-btn');
                        if (submitBtn) {
                            form.insertBefore(warning, submitBtn);
                        }
                    }
                }
            } else {
                if (existingWarning) {
                    existingWarning.remove();
                }
            }
        }
    } catch (error) {
        console.error('Error checking duplicates:', error);
    }
}

// Load evaluation data when evaluation rounds tab is opened
document.addEventListener('DOMContentLoaded', function() {
    // Check if evaluation rounds tab exists and add click listener
    const evalRoundsTab = document.querySelector('[data-tab="evaluation-rounds"]');
    if (evalRoundsTab) {
        evalRoundsTab.addEventListener('click', function() {
            setTimeout(() => {
                loadEvaluationTypesList();
                loadEvaluationRounds();
            }, 100);
        });
    }

    // Add event listeners for evaluator assignment modals
    const closeManageEvalAssignmentsModal = document.getElementById('closeManageEvalAssignmentsModal');
    if (closeManageEvalAssignmentsModal) {
        closeManageEvalAssignmentsModal.addEventListener('click', hideManageEvalAssignmentsModal);
    }

    const closeEditAssignmentModal = document.getElementById('closeEditAssignmentModal');
    if (closeEditAssignmentModal) {
        closeEditAssignmentModal.addEventListener('click', closeEditAssignmentModal);
    }

    const editAssignmentForm = document.getElementById('editAssignmentForm');
    if (editAssignmentForm) {
        editAssignmentForm.addEventListener('submit', handleEditAssignment);
        
        // Add real-time validation for dropdown changes
        const evaluatorSelect = document.getElementById('edit-evaluator-id');
        const roundSelect = document.getElementById('edit-evaluation-round-id');
        const batchSelect = document.getElementById('edit-assignment-batch-id');
        
        function checkForDuplicatesRealTimeEdit() {
            const assignmentId = document.getElementById('edit-assignment-id')?.value;
            if (evaluatorSelect?.value && roundSelect?.value && batchSelect?.value && assignmentId) {
                checkAssignmentDuplicate(
                    evaluatorSelect.value,
                    roundSelect.value, 
                    batchSelect.value,
                    assignmentId // Exclude current assignment ID
                );
            }
        }
        
        if (evaluatorSelect) evaluatorSelect.addEventListener('change', checkForDuplicatesRealTimeEdit);
        if (roundSelect) roundSelect.addEventListener('change', checkForDuplicatesRealTimeEdit);
        if (batchSelect) batchSelect.addEventListener('change', checkForDuplicatesRealTimeEdit);
    }

    const addNewAssignmentBtn = document.getElementById('addNewAssignmentBtn');
    if (addNewAssignmentBtn) {
        addNewAssignmentBtn.addEventListener('click', showAddAssignmentModal);
    }

    const closeAddAssignmentModal = document.getElementById('closeAddAssignmentModal');
    if (closeAddAssignmentModal) {
        closeAddAssignmentModal.addEventListener('click', hideAddAssignmentModal);
    }

    const addAssignmentForm = document.getElementById('addAssignmentForm');
    if (addAssignmentForm) {
        addAssignmentForm.addEventListener('submit', handleAddAssignment);
        
        // Add real-time validation for dropdown changes
        const evaluatorSelect = document.getElementById('assignment-evaluator');
        const roundSelect = document.getElementById('assignment-round');
        const batchSelect = document.getElementById('assignment-batch');
        
        function checkForDuplicatesRealTime() {
            if (evaluatorSelect?.value && roundSelect?.value && batchSelect?.value) {
                checkAssignmentDuplicate(
                    evaluatorSelect.value,
                    roundSelect.value, 
                    batchSelect.value,
                    null // No ID to exclude for new assignments
                );
            }
        }
        
        if (evaluatorSelect) evaluatorSelect.addEventListener('change', checkForDuplicatesRealTime);
        if (roundSelect) roundSelect.addEventListener('change', checkForDuplicatesRealTime);
        if (batchSelect) batchSelect.addEventListener('change', checkForDuplicatesRealTime);
    }
});

// Make functions globally accessible
window.loadEvaluationTypesList = loadEvaluationTypesList;
window.loadEvaluationRounds = loadEvaluationRounds;
window.displayEvaluationTypes = displayEvaluationTypes;
window.displayEvaluationRounds = displayEvaluationRounds;
window.showManageEvalAssignmentsModal = showManageEvalAssignmentsModal;
window.hideManageEvalAssignmentsModal = hideManageEvalAssignmentsModal;
window.showAddAssignmentModal = showAddAssignmentModal;
window.hideAddAssignmentModal = hideAddAssignmentModal;
window.editAssignment = editAssignment;
window.deleteAssignment = deleteAssignment;
window.closeEditAssignmentModal = closeEditAssignmentModal;
window.handleEditAssignment = handleEditAssignment;
