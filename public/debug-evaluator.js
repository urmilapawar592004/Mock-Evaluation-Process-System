// Debug Evaluator Assignment Loading
console.log('Debug: Adding debugging to loadEvaluatorAssignments');

// Override the loadEvaluatorAssignments function with debugging
async function loadEvaluatorAssignmentsDebug() {
    console.log('loadEvaluatorAssignmentsDebug called');
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.log('No token found');
        return;
    }

    console.log('Token found:', token.substring(0, 20) + '...');

    try {
        console.log('Making batch assignments request...');
        
        // Get evaluator's batch assignments
        const batchResponse = await fetch(`${API_BASE}/evaluator/batch-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('Batch response status:', batchResponse.status);

        // Get evaluator's technology assignments
        const techResponse = await fetch(`${API_BASE}/evaluator/technology-assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('Tech response status:', techResponse.status);

        if (batchResponse.ok && techResponse.ok) {
            const batchData = await batchResponse.json();
            const techData = await techResponse.json();
            console.log('Batch data received:', batchData);
            console.log('Tech data received:', techData);
            displayEvaluatorAssignments(batchData, techData);
        } else {
            console.error('Failed to load assignments');
            console.error('Batch response:', await batchResponse.text());
            console.error('Tech response:', await techResponse.text());
            showMessage('Failed to load assignments', 'error');
        }
    } catch (error) {
        console.error('Load evaluator assignments error:', error);
        showMessage('Network error loading assignments', 'error');
    }
}

// Auto-call debug function when page loads for evaluators
if (typeof currentUser !== 'undefined' && currentUser !== null && currentUser.role === 'evaluator') {
    console.log('User is evaluator, calling debug function');
    setTimeout(() => {
        loadEvaluatorAssignmentsDebug();
    }, 500);
}
