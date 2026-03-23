// Student Evaluations from evaluated_student Table
// This fetches evaluation data from evaluated_student table and displays on student dashboard

// Function to load student's evaluations from evaluations table
async function loadStudentEvaluationsFromTable() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        console.log('🔄 [STUDENT] Loading evaluations from evaluations table...');
        
        // Get current user info
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        
        const response = await fetch(`${API_BASE}/student/evaluations`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('📡 [STUDENT] Evaluations API response status:', response.status);

        if (response.ok) {
            const evaluations = await response.json();
            console.log('✅ [STUDENT] Evaluations loaded from evaluations table:', evaluations);
            
            // Display evaluations on student dashboard
            displayStudentEvaluationsFromTable(evaluations);
        } else {
            const error = await response.json();
            console.error('❌ [STUDENT] Failed to load evaluations:', error);
            showMessage('Failed to load evaluations', 'error');
        }
    } catch (error) {
        console.error('❌ [STUDENT] Error loading evaluations:', error);
        showMessage('Network error loading evaluations', 'error');
    }
}

// Function to display evaluations from evaluations table on student dashboard
function displayStudentEvaluationsFromTable(evaluations) {
    // Find student dashboard container
    const assignmentsContent = document.getElementById('assignments-content');
    if (!assignmentsContent) return;

    // Find student dashboard element
    const studentDashboard = assignmentsContent.querySelector('.student-dashboard');
    if (!studentDashboard) return;

    // Remove existing evaluations section if present
    const existingSection = studentDashboard.querySelector('.evaluations-from-table-section');
    if (existingSection) {
        existingSection.remove();
    }

    // Create new evaluations section
    const evaluationsSection = document.createElement('div');
    evaluationsSection.className = 'dashboard-section evaluations-from-table-section';
    
    let sectionHTML = `
        <h3>📝 My Evaluations</h3>
        <div class="evaluations-from-table-container">
    `;

    if (!evaluations || evaluations.length === 0) {
        sectionHTML += '<p class="no-evaluations">No evaluations found. You have not been evaluated yet.</p>';
    } else {
        // Calculate statistics
        const totalEvaluations = evaluations.length;
        const averageScore = evaluations.reduce((sum, evaluation) => sum + evaluation.score, 0) / totalEvaluations;
        const highestScore = Math.max(...evaluations.map(evaluation => evaluation.score));
        const lowestScore = Math.min(...evaluations.map(evaluation => evaluation.score));

        // Show statistics cards
        sectionHTML += `
            <div class="evaluation-stats-from-table">
                <div class="stat-card-evaluated">
                    <h4>Total Evaluations</h4>
                    <span class="stat-value">${totalEvaluations}</span>
                </div>
                <div class="stat-card-evaluated">
                    <h4>Average Score</h4>
                    <span class="stat-value">${averageScore.toFixed(2)}/100</span>
                </div>
                <div class="stat-card-evaluated">
                    <h4>Highest Score</h4>
                    <span class="stat-value">${highestScore}/100</span>
                </div>
                <div class="stat-card-evaluated">
                    <h4>Lowest Score</h4>
                    <span class="stat-value">${lowestScore}/100</span>
                </div>
            </div>
        `;

        // Show individual evaluations
        sectionHTML += '<div class="evaluations-from-table-list">';
        
        evaluations.forEach(evaluation => {
            const scoreClass = evaluation.score >= 80 ? 'excellent' : evaluation.score >= 60 ? 'good' : 'needs-improvement';
            const statusClass = evaluation.status ? evaluation.status.toLowerCase() : 'completed';
            const evaluationDate = new Date(evaluation.created_at || evaluation.evaluation_date).toLocaleDateString();
            
            sectionHTML += `
                <div class="evaluation-card-evaluated">
                    <div class="evaluation-header-evaluated">
                        <h4>${evaluation.technology_name || 'Evaluation'}</h4>
                        <div class="evaluation-meta-evaluated">
                            <span class="score-badge-evaluated ${scoreClass}">${evaluation.score}/100</span>
                            <span class="status-badge-evaluated ${statusClass}">${evaluation.status || 'Completed'}</span>
                        </div>
                    </div>
                    <div class="evaluation-body-evaluated">
                        <div class="evaluation-details-evaluated">
                            <p><strong>📚 Technology:</strong> ${evaluation.technology_name || 'N/A'}</p>
                            <p><strong>👨‍🏫 Evaluator:</strong> ${evaluation.evaluator_name || evaluation.evaluator_username || 'N/A'}</p>
                            <p><strong>📅 Evaluation Date:</strong> ${evaluationDate}</p>
                            <p><strong>🔄 Round:</strong> ${evaluation.round_name || 'Standard Evaluation'}</p>
                            <p><strong>📊 Score:</strong> ${evaluation.score}/100</p>
                        </div>
                        ${evaluation.feedback ? `
                            <div class="evaluation-feedback-evaluated">
                                <h5>💬 Evaluator Feedback:</h5>
                                <p>${evaluation.feedback}</p>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        
        sectionHTML += '</div>';
    }

    sectionHTML += '</div>';
    evaluationsSection.innerHTML = sectionHTML;
    
    // Add to student dashboard
    studentDashboard.appendChild(evaluationsSection);
    
    console.log('✅ [STUDENT] Evaluations from evaluations table displayed on dashboard');
}

// Function to display evaluations from evaluated_student table on student dashboard
function displayStudentEvaluationsFromEvaluatedTable(evaluations) {
    // Find the student dashboard container
    const assignmentsContent = document.getElementById('assignments-content');
    if (!assignmentsContent) return;

    // Find the student dashboard element
    const studentDashboard = assignmentsContent.querySelector('.student-dashboard');
    if (!studentDashboard) return;

    // Remove existing evaluations section if present
    const existingSection = studentDashboard.querySelector('.evaluations-from-evaluated-table-section');
    if (existingSection) {
        existingSection.remove();
    }

    // Create new evaluations section
    const evaluationsSection = document.createElement('div');
    evaluationsSection.className = 'dashboard-section evaluations-from-evaluated-table-section';
    
    let sectionHTML = `
        <h3>📝 My Evaluations (Completed)</h3>
        <div class="evaluations-from-evaluated-container">
    `;

    if (!evaluations || evaluations.length === 0) {
        sectionHTML += '<p class="no-evaluations">No evaluations found. You have not been evaluated yet.</p>';
    } else {
        // Calculate statistics
        const totalEvaluations = evaluations.length;
        const averageScore = evaluations.reduce((sum, eval) => sum + eval.score, 0) / totalEvaluations;
        const highestScore = Math.max(...evaluations.map(eval => eval.score));
        const lowestScore = Math.min(...evaluations.map(eval => eval.score));

        // Show statistics cards
        sectionHTML += `
            <div class="evaluation-stats-from-evaluated">
                <div class="stat-card-evaluated">
                    <h4>Total Evaluations</h4>
                    <span class="stat-value">${totalEvaluations}</span>
                </div>
                <div class="stat-card-evaluated">
                    <h4>Average Score</h4>
                    <span class="stat-value">${averageScore.toFixed(2)}/100</span>
                </div>
                <div class="stat-card-evaluated">
                    <h4>Highest Score</h4>
                    <span class="stat-value">${highestScore}/100</span>
                </div>
                <div class="stat-card-evaluated">
                    <h4>Lowest Score</h4>
                    <span class="stat-value">${lowestScore}/100</span>
                </div>
            </div>
        `;

        // Show individual evaluations
        sectionHTML += '<div class="evaluations-from-evaluated-list">';
        
        evaluations.forEach(evaluation => {
            const scoreClass = evaluation.score >= 80 ? 'excellent' : evaluation.score >= 60 ? 'good' : 'needs-improvement';
            const statusClass = evaluation.status.toLowerCase();
            const evaluationDate = new Date(evaluation.evaluation_date).toLocaleDateString();
            
            sectionHTML += `
                <div class="evaluation-card-evaluated">
                    <div class="evaluation-header-evaluated">
                        <h4>${evaluation.technology_name}</h4>
                        <div class="evaluation-meta-evaluated">
                            <span class="score-badge-evaluated ${scoreClass}">${evaluation.score}/100</span>
                            <span class="status-badge-evaluated ${statusClass}">${evaluation.status}</span>
                        </div>
                    </div>
                    <div class="evaluation-body-evaluated">
                        <div class="evaluation-details-evaluated">
                            <p><strong>📚 Technology:</strong> ${evaluation.technology_name}</p>
                            <p><strong>👨‍🏫 Evaluator:</strong> ${evaluation.evaluator_name}</p>
                            <p><strong>📅 Evaluation Date:</strong> ${evaluationDate}</p>
                            <p><strong>🔄 Round:</strong> ${evaluation.round_name || 'Standard Evaluation'}</p>
                            <p><strong>📊 Score:</strong> ${evaluation.score}/100</p>
                        </div>
                        ${evaluation.feedback ? `
                            <div class="evaluation-feedback-evaluated">
                                <h5>💬 Evaluator Feedback:</h5>
                                <p>${evaluation.feedback}</p>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        
        sectionHTML += '</div>';
    }

    sectionHTML += '</div>';
    evaluationsSection.innerHTML = sectionHTML;
    
    // Add to student dashboard
    studentDashboard.appendChild(evaluationsSection);
    
    console.log('✅ [STUDENT] Evaluations from evaluated_student table displayed on dashboard');
}

// Function to enhance existing student dashboard with evaluations table data
function enhanceStudentDashboardWithEvaluationsTable() {
    // Store original loadStudentAssignments function
    if (typeof window.originalLoadStudentAssignments === 'undefined') {
        window.originalLoadStudentAssignments = window.loadStudentAssignments;
        
        // Override with enhanced version
        window.loadStudentAssignments = function(batchAssignments, techAssignments, evaluations) {
            // Call original function first
            window.originalLoadStudentAssignments(batchAssignments, techAssignments, evaluations);
            
            // Then load evaluations from evaluations table
            setTimeout(() => {
                loadStudentEvaluationsFromTable();
            }, 500);
        };
    }
}

// Initialize the enhancement when page loads
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        enhanceStudentDashboardWithEvaluatedTable();
    }, 1000);
});

// Also enhance when user logs in
const originalLogin = window.login;
if (originalLogin) {
    window.login = function() {
        const result = originalLogin.apply(this, arguments);
        setTimeout(() => {
            enhanceStudentDashboardWithEvaluatedTable();
        }, 2000);
        return result;
    };
}
