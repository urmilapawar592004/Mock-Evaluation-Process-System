// View Batch Students (for evaluators)
async function viewBatchStudents(batchId, batchName) {
    console.log('viewBatchStudents called with:', { batchId, batchName });
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login first', 'error');
        return;
    }

    try {
        console.log('Making request to:', `${API_BASE}/evaluator/batch-students/${batchId}`);
        
        const response = await fetch(`${API_BASE}/evaluator/batch-students/${batchId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);

        if (response.ok) {
            const students = await response.json();
            console.log('Students received:', students);
            showBatchStudentsModal(batchName, students);
        } else {
            const error = await response.json();
            console.error('Error response:', error);
            showMessage(error.error || 'Failed to load batch students', 'error');
        }
    } catch (error) {
        console.error('View batch students error:', error);
        showMessage('Network error loading batch students', 'error');
    }
}

// Show Batch Students Modal
function showBatchStudentsModal(batchName, students) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('batchStudentsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'batchStudentsModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Batch Students</h3>
                    <button class="close-btn" onclick="hideBatchStudentsModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <h4 id="batchName"></h4>
                    <div id="studentsList"></div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Update modal content
    document.getElementById('batchName').textContent = batchName;
    
    let studentsHtml = '<div class="students-grid">';
    if (students.length === 0) {
        studentsHtml += '<p class="no-students">No students found in this batch</p>';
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
    
    document.getElementById('studentsList').innerHTML = studentsHtml;
    modal.style.display = 'flex';
}

// Hide Batch Students Modal
function hideBatchStudentsModal() {
    const modal = document.getElementById('batchStudentsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}
