// Enhanced Student Evaluations Display
// This file adds comprehensive evaluations display to the student dashboard

// Override the displayStudentAssignments function to include detailed evaluations
function enhanceStudentDashboard() {
    // Store the original function
    if (typeof window.originalDisplayStudentAssignments === 'undefined') {
        window.originalDisplayStudentAssignments = window.displayStudentAssignments;
        
        // Override with enhanced version
        window.displayStudentAssignments = function(batchAssignments, techAssignments, evaluations) {
            // Call original function first
            window.originalDisplayStudentAssignments(batchAssignments, techAssignments, evaluations);
            
            // Wait for original to complete, then add evaluations section
            setTimeout(() => {
                addEnhancedEvaluationsSection(evaluations);
            }, 200);
        };
    }
}

// Add enhanced evaluations section to student dashboard
function addEnhancedEvaluationsSection(evaluations) {
    const assignmentsContent = document.getElementById('assignments-content');
    if (!assignmentsContent) return;
    
    // Find the student dashboard container
    const studentDashboard = assignmentsContent.querySelector('.student-dashboard');
    if (!studentDashboard) return;
    
    // Remove existing evaluations section if present
    const existingSection = studentDashboard.querySelector('.evaluations-enhanced-section');
    if (existingSection) {
        existingSection.remove();
    }
    
    // Create enhanced evaluations section
    const evaluationsSection = document.createElement('div');
    evaluationsSection.className = 'dashboard-section evaluations-enhanced-section';
    
    let sectionHTML = `
        <h3>📝 My Detailed Evaluations</h3>
        <div class="evaluations-enhanced-container">
    `;
    
    if (!evaluations || evaluations.length === 0) {
        sectionHTML += '<p class="no-assignments">No evaluations found</p>';
    } else {
        // Calculate statistics
        const totalEvaluations = evaluations.length;
        const averageScore = evaluations.reduce((sum, eval) => sum + eval.score, 0) / totalEvaluations;
        const highestScore = Math.max(...evaluations.map(eval => eval.score));
        const lowestScore = Math.min(...evaluations.map(eval => eval.score));
        
        // Show statistics cards
        sectionHTML += `
            <div class="evaluation-stats-enhanced">
                <div class="stat-card-enhanced">
                    <h4>Total Evaluations</h4>
                    <span class="stat-value">${totalEvaluations}</span>
                </div>
                <div class="stat-card-enhanced">
                    <h4>Average Score</h4>
                    <span class="stat-value">${averageScore.toFixed(2)}/100</span>
                </div>
                <div class="stat-card-enhanced">
                    <h4>Highest Score</h4>
                    <span class="stat-value">${highestScore}/100</span>
                </div>
                <div class="stat-card-enhanced">
                    <h4>Lowest Score</h4>
                    <span class="stat-value">${lowestScore}/100</span>
                </div>
            </div>
        `;
        
        // Show individual evaluations
        sectionHTML += '<div class="evaluations-enhanced-list">';
        evaluations.forEach(evaluation => {
            const scoreClass = evaluation.score >= 80 ? 'excellent' : evaluation.score >= 60 ? 'good' : 'needs-improvement';
            const statusClass = evaluation.status.toLowerCase();
            
            sectionHTML += `
                <div class="evaluation-card-enhanced">
                    <div class="evaluation-header-enhanced">
                        <h4>${evaluation.technology_name}</h4>
                        <div class="evaluation-meta-enhanced">
                            <span class="score-badge-enhanced ${scoreClass}">${evaluation.score}/100</span>
                            <span class="status-badge-enhanced ${statusClass}">${evaluation.status}</span>
                        </div>
                    </div>
                    <div class="evaluation-body-enhanced">
                        <div class="evaluation-details-enhanced">
                            <p><strong>📚 Batch:</strong> ${evaluation.batch_name}</p>
                            <p><strong>🔄 Round:</strong> ${evaluation.round_name || 'Standard'}</p>
                            <p><strong>👨‍🏫 Evaluator:</strong> ${evaluation.evaluator_name}</p>
                            <p><strong>📅 Date:</strong> ${new Date(evaluation.created_at).toLocaleDateString()}</p>
                        </div>
                        ${evaluation.feedback ? `
                            <div class="evaluation-feedback-enhanced">
                                <h5>💬 Feedback:</h5>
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
    
    console.log('✅ Enhanced evaluations section added to student dashboard');
}

// Initialize the enhancement when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Wait a bit for everything to load
    setTimeout(() => {
        enhanceStudentDashboard();
    }, 1000);
});

// Also enhance when user logs in
const originalLogin = window.login;
if (originalLogin) {
    window.login = function() {
        const result = originalLogin.apply(this, arguments);
        setTimeout(() => {
            enhanceStudentDashboard();
        }, 2000);
        return result;
    };
}
