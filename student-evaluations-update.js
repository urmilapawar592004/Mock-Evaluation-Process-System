// This file contains the updated student assignments function with evaluations display
// Use this to replace the existing function in script.js

// Updated loadStudentAssignments function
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

// Updated displayStudentAssignments function with evaluations section
function displayStudentAssignments(batchAssignments, techAssignments, evaluations) {
    setTimeout(() => {
        const assignmentsContent = document.getElementById('assignments-content');
        
        if (!assignmentsContent) {
            console.error('Assignments content element not found');
            return;
        }
        
        console.log('Student batch assignments received:', batchAssignments);
        console.log('Student tech assignments received:', techAssignments);
        console.log('Student evaluations received:', evaluations);
        
        let html = '<div class="student-dashboard">';
        
        // Summary Section with evaluations card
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
        
        // Batches Section (keep existing logic)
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
                                <span class="label">👨‍🏫 Evaluator:</span>
                                <span class="value">${assignment.evaluator_name || 'Not assigned'}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
        }
        
        html += '</div></div>';
        
        // Technologies Section (keep existing logic)
        html += '<div class="dashboard-section"><h3>💻 My Technologies</h3><div class="tech-grid">';
        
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
                    <div class="tech-batch-group">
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
        
        html += '</div></div>';
        
        // NEW: Evaluations Section
        html += '<div class="dashboard-section"><h3>📊 My Evaluations</h3><div class="evaluations-grid">';
        
        if (!evaluations || evaluations.length === 0) {
            html += '<p class="no-assignments">No evaluations completed yet</p>';
        } else {
            evaluations.forEach(evaluation => {
                const statusClass = evaluation.status === 'Completed' ? 'completed' : 'pending';
                const score = evaluation.score || 'N/A';
                const evaluatorName = evaluation.evaluator_name || 'Not assigned';
                const technologyName = evaluation.technology_name || 'General';
                const roundName = evaluation.round_name || 'Standard';
                
                html += `
                    <div class="evaluation-card">
                        <div class="card-header">
                            <h4>${technologyName} - ${roundName}</h4>
                            <span class="status-badge ${statusClass}">${evaluation.status}</span>
                        </div>
                        <div class="card-body">
                            <div class="info-row">
                                <span class="label">📊 Score:</span>
                                <span class="value score-value">${score}/100</span>
                            </div>
                            <div class="info-row">
                                <span class="label">👨‍🏫 Evaluator:</span>
                                <span class="value">${evaluatorName}</span>
                            </div>
                            <div class="info-row">
                                <span class="label">📅 Date:</span>
                                <span class="value">${new Date(evaluation.created_at).toLocaleDateString()}</span>
                            </div>
                            ${evaluation.feedback ? `
                            <div class="feedback-section">
                                <div class="info-row">
                                    <span class="label">💬 Feedback:</span>
                                </div>
                                <div class="feedback-text">${evaluation.feedback}</div>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            });
        }
        
        html += '</div></div>';
        
        html += '</div></div></div>';
        
        assignmentsContent.innerHTML = html;
    }, 100);
}

console.log('✅ Student evaluations functionality ready!');
