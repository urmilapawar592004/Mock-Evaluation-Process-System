// Assignment Notifications JavaScript

// Load assignment status notifications
async function loadAssignmentNotifications() {
    console.log('🔄 Loading assignment notifications...');
    console.log('🔍 Checking DOM elements...');
    
    const notificationArea = document.getElementById('assignment-notifications');
    const messagesContainer = document.getElementById('assignment-messages');
    
    console.log('📋 Notification area:', notificationArea);
    console.log('📋 Messages container:', messagesContainer);
    
    if (!notificationArea || !messagesContainer) {
        console.log('❌ Notification elements not found');
        return;
    }

    const token = localStorage.getItem('authToken');
    console.log('🔑 Token exists:', !!token);
    
    if (!token) {
        console.log('❌ No token found');
        return;
    }

    try {
        console.log('📡 Making API call to:', API_BASE + '/admin/evaluator-round-assignments');
        const response = await fetch(API_BASE + '/admin/evaluator-round-assignments', {
            headers: { 'Authorization': 'Bearer ' + token }
        });

        console.log('📡 Response status:', response.status);
        console.log('📡 Response headers:', response.headers);

        if (response.ok) {
            const assignments = await response.json();
            console.log('📊 Assignment data for notifications:', assignments);
            console.log('📊 Assignments length:', assignments?.length);
            displayAssignmentNotifications(assignments);
        } else {
            console.error('❌ Failed to load assignment notifications');
            const errorText = await response.text();
            console.log('❌ Error response:', errorText);
        }
    } catch (error) {
        console.error('❌ Load assignment notifications error:', error);
    }
}

// Display assignment status notifications
function displayAssignmentNotifications(assignments) {
    const notificationArea = document.getElementById('assignment-notifications');
    const messagesContainer = document.getElementById('assignment-messages');
    
    if (!notificationArea || !messagesContainer) {
        console.log('❌ Notification elements not found');
        return;
    }

    if (!assignments || assignments.length === 0) {
        notificationArea.style.display = 'none';
        return;
    }

    // Show notification area
    notificationArea.style.display = 'block';
    
    // Check for duplicates or issues
    let messages = [];
    
    // Group assignments by evaluator-round-batch combinations
    const assignmentMap = {};
    assignments.forEach(assignment => {
        const key = `${assignment.evaluator_id}-${assignment.evaluation_round_id}-${assignment.batch_id}`;
        if (assignmentMap[key]) {
            messages.push({
                type: 'warning',
                text: `⚠️ Duplicate assignment detected: ${assignment.evaluator_full_name} is already assigned to ${assignment.round_name} for ${assignment.batch_name}`
            });
        }
        assignmentMap[key] = true;
    });

    // Check for recent assignments
    const recentAssignments = assignments.filter(assignment => {
        const assignmentDate = new Date(assignment.assigned_at);
        const daysSinceAssignment = Math.floor((new Date() - assignmentDate) / (1000 * 60 * 60 * 24));
        return daysSinceAssignment <= 7; // Recent if within 7 days
    });

    if (recentAssignments.length > 0) {
        messages.push({
            type: 'success',
            text: `✅ ${recentAssignments.length} new assignment${recentAssignments.length > 1 ? 's' : ''} created in the last week`
        });
    }

    // Check for unassigned evaluators
    const unassignedCount = assignments.filter(a => !a.evaluator_id).length;
    if (unassignedCount > 0) {
        messages.push({
            type: 'warning',
            text: `⚠️ ${unassignedCount} assignment${unassignedCount > 1 ? 's' : ''} without assigned evaluators`
        });
    }

    // Display messages
    if (messages.length === 0) {
        messages.push({
            type: 'info',
            text: '📋 All assignments are properly configured'
        });
    }

    messagesContainer.innerHTML = messages.map(msg => 
        '<div class="notification-message ' + msg.type + '">' + msg.text + '</div>'
    ).join('');
}

// Make functions globally accessible
window.loadAssignmentNotifications = loadAssignmentNotifications;
window.displayAssignmentNotifications = displayAssignmentNotifications;
