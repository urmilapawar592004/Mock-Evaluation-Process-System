// Evaluated Students JavaScript
const API_BASE = 'http://localhost:3001/api';

// Load evaluated students on page load
document.addEventListener('DOMContentLoaded', function() {
    loadEvaluatedStudents();
    loadAssignedStudents();
    setupEvaluationForm();
});

// Load evaluated students
async function loadEvaluatedStudents() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/evaluator/evaluated-students`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            displayEvaluatedStudents(data);
        } else {
            console.error('Failed to load evaluated students');
        }
    } catch (error) {
        console.error('Error loading evaluated students:', error);
    }
}

// Display evaluated students
function displayEvaluatedStudents(data) {
    const { evaluated_students, summary } = data;
    
    // Update summary statistics
    document.getElementById('totalEvaluated').textContent = summary.total_evaluated;
    document.getElementById('averageScore').textContent = summary.average_score;
    document.getElementById('highestScore').textContent = summary.highest_score;
    document.getElementById('lowestScore').textContent = summary.lowest_score;
    
    // Display evaluated students list
    const evaluatedList = document.getElementById('evaluatedStudentsList');
    
    if (evaluated_students.length === 0) {
        evaluatedList.innerHTML = `
            <div class="no-evaluations">
                <p>No evaluations completed yet. Start evaluating students to see them here!</p>
            </div>
        `;
        return;
    }
    
    evaluatedList.innerHTML = evaluated_students.map(student => `
        <div class="student-card">
            <div class="card-header">
                <h4>${student.student_name}</h4>
                <span class="score-badge">${student.score}/100</span>
            </div>
            <div class="card-body">
                <p><strong>Technology:</strong> ${student.technology_name}</p>
                <p><strong>Batch:</strong> ${student.batch_name}</p>
                <p><strong>Round:</strong> ${student.round_name}</p>
                <p><strong>Date:</strong> ${new Date(student.evaluated_at).toLocaleDateString()}</p>
                <p><strong>Feedback:</strong> ${student.feedback ? student.feedback.substring(0, 50) + '...' : 'No feedback'}</p>
            </div>
            <div class="card-footer">
                <span class="status-badge completed">${student.status}</span>
            </div>
        </div>
    `).join('');
}

// Load assigned students
async function loadAssignedStudents() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/evaluator/dashboard-data`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            displayAssignedStudents(data.students);
        } else {
            console.error('Failed to load assigned students');
        }
    } catch (error) {
        console.error('Error loading assigned students:', error);
    }
}

// Display assigned students
function displayAssignedStudents(students) {
    const studentsGrid = document.getElementById('assignedStudents');
    
    if (!students || students.length === 0) {
        studentsGrid.innerHTML = `
            <div class="no-students">
                <p>No students assigned to you yet.</p>
            </div>
        `;
        return;
    }
    
    studentsGrid.innerHTML = students.map(student => `
        <div class="student-card assigned">
            <div class="card-header">
                <h4>${student.full_name}</h4>
                <span class="batch-badge">${student.batch_name}</span>
            </div>
            <div class="card-body">
                <p><strong>Email:</strong> ${student.email}</p>
                <p><strong>Technology:</strong> ${student.technology_name}</p>
                <p><strong>Status:</strong> ${student.evaluation_status || 'Pending'}</p>
            </div>
            <div class="card-footer">
                <button onclick="evaluateStudent(${student.id}, '${student.full_name}', '${student.email}', ${student.technology_id}, '${student.technology_name}', ${student.batch_id}, '${student.batch_name}', ${student.evaluation_round_id || 'null'}, '${student.round_name || 'Standard'}')" class="btn-evaluate">
                    Evaluate
                </button>
            </div>
        </div>
    `).join('');
}

// Setup evaluation form
function setupEvaluationForm() {
    const form = document.getElementById('evaluationForm');
    const scoreInput = document.getElementById('score');
    const scoreFill = document.getElementById('scoreFill');
    
    // Score input handler
    scoreInput.addEventListener('input', function() {
        const score = Math.min(100, Math.max(0, parseInt(this.value) || 0));
        scoreFill.style.width = score + '%';
    });
    
    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        await submitEvaluation();
    });
}

// Show evaluation modal
function evaluateStudent(studentId, studentName, studentEmail, technologyId, technologyName, batchId, batchName, roundId, roundName) {
    // Set form values
    document.getElementById('studentId').value = studentId;
    document.getElementById('technologyId').value = technologyId;
    document.getElementById('batchId').value = batchId;
    document.getElementById('roundId').value = roundId || 1;
    
    document.getElementById('studentName').value = studentName;
    document.getElementById('technologyName').value = technologyName;
    document.getElementById('batchName').value = batchName;
    document.getElementById('roundName').value = roundName || 'Standard';
    
    // Reset form
    document.getElementById('score').value = '';
    document.getElementById('feedback').value = '';
    document.getElementById('scoreFill').style.width = '0%';
    
    // Show modal
    document.getElementById('evaluationModal').style.display = 'block';
}

// Close evaluation modal
function closeEvaluationModal() {
    document.getElementById('evaluationModal').style.display = 'none';
}

// Submit evaluation
async function submitEvaluation() {
    try {
        const formData = {
            studentId: document.getElementById('studentId').value,
            technologyId: document.getElementById('technologyId').value,
            roundId: document.getElementById('roundId').value,
            score: document.getElementById('score').value,
            feedback: document.getElementById('feedback').value
        };

        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/evaluator/evaluations/create`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            const result = await response.json();
            
            // ✅ STEP 1: Show success message
            showSuccessMessage('Evaluation submitted successfully!');
            
            // ✅ STEP 2: Add to evaluated students
            await addToEvaluatedList({
                evaluation_id: result.evaluationId,
                student_id: formData.studentId,
                technology_id: formData.technologyId,
                round_id: formData.roundId,
                score: formData.score,
                feedback: formData.feedback
            });
            
            // ✅ STEP 3: Display evaluation on screen immediately
            displayNewEvaluation({
                id: result.evaluationId,
                student_name: document.getElementById('studentName').value,
                student_email: document.getElementById('studentEmail') ? document.getElementById('studentEmail').value : '',
                technology_name: document.getElementById('technologyName').value,
                batch_name: document.getElementById('batchName').value,
                round_name: document.getElementById('roundName').value,
                score: formData.score,
                feedback: formData.feedback,
                status: 'Completed',
                evaluated_at: new Date().toISOString()
            });
            
            // ✅ STEP 4: Close modal and refresh data
            closeEvaluationModal();
            loadEvaluatedStudents(); // Refresh the evaluated students list
            loadAssignedStudents(); // Refresh assigned students
            
        } else {
            const error = await response.json();
            
            // Check if it's a duplicate evaluation error
            if (error.error && error.error.includes('already exists')) {
                showEvaluationExistsPopup(error.error);
            } else {
                showError(error.error || 'Failed to submit evaluation');
            }
        }
    } catch (error) {
        console.error('Error submitting evaluation:', error);
        showError('Error submitting evaluation');
    }
}

// Add to evaluated list
async function addToEvaluatedList(evaluationData) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/evaluator/add-to-evaluated`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(evaluationData)
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('✅ Added to evaluated list:', result.message);
        } else {
            console.error('Failed to add to evaluated list');
        }
    } catch (error) {
        console.error('Error adding to evaluated list:', error);
    }
}

// Display new evaluation immediately on screen
function displayNewEvaluation(evaluation) {
    console.log('🎉 Showing evaluation on screen:', evaluation);
    
    // Create evaluation card HTML
    const evaluationCard = `
        <div class="student-card new-evaluation" style="animation: slideIn 0.5s ease-out;">
            <div class="card-header">
                <h4>${evaluation.student_name}</h4>
                <span class="score-badge">${evaluation.score}/100</span>
            </div>
            <div class="card-body">
                <p><strong>Technology:</strong> ${evaluation.technology_name}</p>
                <p><strong>Batch:</strong> ${evaluation.batch_name}</p>
                <p><strong>Round:</strong> ${evaluation.round_name}</p>
                <p><strong>Date:</strong> ${new Date(evaluation.evaluated_at).toLocaleDateString()}</p>
                <p><strong>Feedback:</strong> ${evaluation.feedback ? evaluation.feedback.substring(0, 50) + '...' : 'No feedback'}</p>
            </div>
            <div class="card-footer">
                <span class="status-badge just-evaluated">Just Evaluated</span>
            </div>
        </div>
    `;
    
    // Add to top of evaluated students list
    const evaluatedList = document.getElementById('evaluatedStudentsList');
    if (evaluatedList) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = evaluationCard;
        const newCard = tempDiv.firstElementChild;
        
        // Remove "no evaluations" message if exists
        const noEvaluations = evaluatedList.querySelector('.no-evaluations');
        if (noEvaluations) {
            noEvaluations.remove();
        }
        
        evaluatedList.insertBefore(newCard, evaluatedList.firstChild);
        
        // Remove "new-evaluation" class after animation
        setTimeout(() => {
            newCard.classList.remove('new-evaluation');
            // Change badge to "Completed"
            const badge = newCard.querySelector('.status-badge');
            if (badge) {
                badge.className = 'status-badge completed';
                badge.textContent = 'Completed';
            }
        }, 5000);
    }
    
    // Update summary statistics
    updateSummaryStatistics();
    
    // Show notification
    showNotification(`✅ Evaluation for ${evaluation.student_name} completed! Score: ${evaluation.score}/100`);
}

// Update summary statistics
async function updateSummaryStatistics() {
    // Refresh the evaluated students to get updated statistics
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/evaluator/evaluated-students`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data && data.summary) {
                // Update summary cards
                document.getElementById('totalEvaluated').textContent = data.summary.total_evaluated;
                document.getElementById('averageScore').textContent = data.summary.average_score;
                document.getElementById('highestScore').textContent = data.summary.highest_score;
                document.getElementById('lowestScore').textContent = data.summary.lowest_score;
            }
        }
    } catch (error) {
        console.error('Error updating statistics:', error);
    }
}

// Show success message
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <div class="success-content">
            <h3>✅ ${message}</h3>
            <p>The evaluation has been added to your evaluated students list.</p>
        </div>
    `;
    
    document.body.appendChild(successDiv);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <div class="error-content">
            <h3>❌ Error</h3>
            <p>${message}</p>
        </div>
    `;
    
    document.body.appendChild(errorDiv);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 3000);
}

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
    // Scroll to evaluated students section
    const evaluatedSection = document.querySelector('.evaluated-students-section');
    if (evaluatedSection) {
        evaluatedSection.scrollIntoView({ behavior: 'smooth' });
        // Highlight the section briefly
        evaluatedSection.style.border = '2px solid #ffc107';
        setTimeout(() => {
            evaluatedSection.style.border = 'none';
        }, 2000);
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Load user info
function loadUserInfo() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    document.getElementById('userName').textContent = user.full_name || 'Evaluator';
}

// Initialize user info
loadUserInfo();
