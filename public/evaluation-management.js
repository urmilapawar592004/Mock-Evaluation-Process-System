// Evaluation Management JavaScript

// DOM Elements
let evaluationTab;
let evalTabButtons;
let evalTabContents;
let pendingFilterBatch, pendingFilterTechnology;
let completedFilterBatch, completedFilterTechnology;

// Initialize evaluation management
document.addEventListener('DOMContentLoaded', function() {
    initializeEvaluationManagement();
});

function initializeEvaluationManagement() {
    // Get DOM elements
    evaluationTab = document.querySelector('[data-tab="evaluation"]');
    evalTabButtons = document.querySelectorAll('.eval-tab-btn');
    evalTabContents = document.querySelectorAll('.eval-tab-content');
    pendingFilterBatch = document.getElementById('pending-filter-batch');
    pendingFilterTechnology = document.getElementById('pending-filter-technology');
    completedFilterBatch = document.getElementById('completed-filter-batch');
    completedFilterTechnology = document.getElementById('completed-filter-technology');

    // Add event listeners
    setupEventListeners();
    
    console.log('✅ Evaluation management initialized');
}

function setupEventListeners() {
    // Evaluation tab click
    if (evaluationTab) {
        evaluationTab.addEventListener('click', function() {
            setTimeout(() => {
                loadEvaluationData();
            }, 100);
        });
    }

    // Evaluation sub-tab clicks
    evalTabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabName = this.getAttribute('data-eval-tab');
            switchEvalTab(tabName);
        });
    });

    // Filter controls
    if (pendingFilterBatch) {
        pendingFilterBatch.addEventListener('change', loadPendingEvaluations);
    }
    if (pendingFilterTechnology) {
        pendingFilterTechnology.addEventListener('change', loadPendingEvaluations);
    }
    if (completedFilterBatch) {
        completedFilterBatch.addEventListener('change', loadCompletedEvaluations);
    }
    if (completedFilterTechnology) {
        completedFilterTechnology.addEventListener('change', loadCompletedEvaluations);
    }

    // Refresh buttons
    const refreshPending = document.getElementById('refresh-pending');
    if (refreshPending) {
        refreshPending.addEventListener('click', loadPendingEvaluations);
    }
    const refreshCompleted = document.getElementById('refresh-completed');
    if (refreshCompleted) {
        refreshCompleted.addEventListener('click', loadCompletedEvaluations);
    }
    const generateReport = document.getElementById('generate-report-btn');
    if (generateReport) {
        generateReport.addEventListener('click', showGenerateReportModal);
    }
}

function switchEvalTab(tabName) {
    // Update button states
    evalTabButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-eval-tab') === tabName) {
            btn.classList.add('active');
        }
    });

    // Update content visibility
    evalTabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === `${tabName}-evaluations` || content.id === 'evaluation-reports') {
            content.classList.add('active');
        }
    });

    // Load data based on tab
    switch(tabName) {
        case 'pending':
            loadPendingEvaluations();
            break;
        case 'completed':
            loadCompletedEvaluations();
            break;
        case 'reports':
            loadEvaluationReports();
            break;
    }
}

async function loadEvaluationData() {
    console.log('🔄 Loading evaluation data...');
    
    // Load filter options
    await loadFilterOptions();
    
    // Load current tab data
    const activeTab = document.querySelector('.eval-tab-btn.active');
    if (activeTab) {
        const tabName = activeTab.getAttribute('data-eval-tab');
        switch(tabName) {
            case 'pending':
                loadPendingEvaluations();
                break;
            case 'completed':
                loadCompletedEvaluations();
                break;
            case 'reports':
                loadEvaluationReports();
                break;
        }
    }
}

async function loadFilterOptions() {
    console.log('🔄 Loading filter options...');
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.log('❌ No token found');
        return;
    }

    try {
        console.log('📡 Loading batches...');
        // Load batches
        const batchesResponse = await fetch(`${API_BASE}/admin/batches`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log('📡 Batches response status:', batchesResponse.status);
        
        if (batchesResponse.ok) {
            const batches = await batchesResponse.json();
            console.log('📊 Batches data:', batches);
            populateFilterSelect(pendingFilterBatch, batches, 'id', 'name');
            populateFilterSelect(completedFilterBatch, batches, 'id', 'name');
        } else {
            console.error('❌ Failed to load batches');
            const errorData = await batchesResponse.json();
            console.error('Batches error:', errorData);
        }

        console.log('📡 Loading technologies...');
        // Load technologies
        const techResponse = await fetch(`${API_BASE}/admin/technologies`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        console.log('📡 Technologies response status:', techResponse.status);
        
        if (techResponse.ok) {
            const technologies = await techResponse.json();
            console.log('📊 Technologies data:', technologies);
            populateFilterSelect(pendingFilterTechnology, technologies, 'id', 'name');
            populateFilterSelect(completedFilterTechnology, technologies, 'id', 'name');
        } else {
            console.error('❌ Failed to load technologies');
            const errorData = await techResponse.json();
            console.error('Technologies error:', errorData);
        }
    } catch (error) {
        console.error('❌ Load filter options error:', error);
    }
}

function populateFilterSelect(selectElement, items, valueField, labelField) {
    if (!selectElement) return;
    
    const currentValue = selectElement.value;
    selectElement.innerHTML = '<option value="">All</option>';
    
    items.forEach(item => {
        // FIXED - String concatenation
        selectElement.innerHTML += '<option value="' + item[valueField] + '">' + item[labelField] + '</option>';
    });
    
    selectElement.value = currentValue;
}

async function loadPendingEvaluations() {
    console.log('🔄 Loading pending evaluations...');
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const batchId = pendingFilterBatch?.value || '';
        const techId = pendingFilterTechnology?.value || '';
        
        let url = API_BASE + '/evaluations/pending';
        const params = new URLSearchParams();
        if (batchId) params.append('batch_id', batchId);
        if (techId) params.append('technology_id', techId);
        if (params.toString()) url += '?' + params.toString();

        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const evaluations = await response.json();
            displayPendingEvaluations(evaluations);
        } else {
            console.error('Failed to load pending evaluations');
        }
    } catch (error) {
        console.error('❌ Load pending evaluations error:', error);
    }
}

function displayPendingEvaluations(evaluations) {
    const container = document.getElementById('pending-evaluations-list');
    if (!container) return;

    if (!evaluations || evaluations.length === 0) {
        container.innerHTML = '<p>No pending evaluations found.</p>';
        return;
    }

    container.innerHTML = evaluations.map(evaluation => 
        '<div class="evaluation-item">' +
        '<h4>' + evaluation.title + '</h4>' +
        '<p><strong>Student:</strong> ' + evaluation.student_name + '</p>' +
        '<p><strong>Batch:</strong> ' + evaluation.batch_name + '</p>' +
        '<p><strong>Technology:</strong> ' + evaluation.technology_name + '</p>' +
        '<p><strong>Submitted:</strong> ' + new Date(evaluation.submitted_at).toLocaleDateString() + '</p>' +
        '<button class="action-btn-small" onclick="viewEvaluationDetails(' + evaluation.id + ')">View Details</button>' +
        '<button class="action-btn-small" onclick="assignEvaluator(' + evaluation.id + ')">Assign Evaluator</button>' +
        '</div>'
    ).join('');
}

async function loadCompletedEvaluations() {
    console.log('🔄 loadCompletedEvaluations() called');
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const batchId = completedFilterBatch?.value || '';
        const techId = completedFilterTechnology?.value || '';
        
        let url = API_BASE + '/evaluations/completed';
        const params = new URLSearchParams();
        if (batchId) params.append('batch_id', batchId);
        if (techId) params.append('technology_id', techId);
        if (params.toString()) url += '?' + params.toString();
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const evaluations = await response.json();
            displayCompletedEvaluations(evaluations);
        } else {
            console.error('Failed to load completed evaluations');
        }
    } catch (error) {
        console.error('❌ Load completed evaluations error:', error);
    }
}

function displayCompletedEvaluations(evaluations) {
    const container = document.getElementById('completed-evaluations-list');
    if (!container) return;

    if (!evaluations || evaluations.length === 0) {
        container.innerHTML = '<p>No completed evaluations found.</p>';
        return;
    }

    container.innerHTML = evaluations.map(evaluation => 
        '<div class="evaluation-card">' +
            '<div class="evaluation-header">' +
                '<h5>' + evaluation.student_name + ' - ' + evaluation.technology_name + '</h5>' +
                '<span class="status-badge status-completed">Completed</span>' +
            '</div>' +
            '<div class="evaluation-details">' +
                '<p><strong>Batch:</strong> ' + evaluation.batch_name + '</p>' +
                '<p><strong>Evaluator:</strong> ' + evaluation.evaluator_name + '</p>' +
                '<p><strong>Score:</strong> ' + evaluation.score + '/100</p>' +
                '<p><strong>Grade:</strong> ' + (evaluation.grade || 'N/A') + '</p>' +
                '<p><strong>Completed:</strong> ' + new Date(evaluation.completed_at).toLocaleDateString() + '</p>' +
            '</div>' +
            '<div class="evaluation-actions">' +
                '<button class="action-btn" onclick="viewEvaluationDetails(' + evaluation.id + ')">View Details</button>' +
                '<button class="action-btn" onclick="viewEvaluationReport(' + evaluation.id + ')">View Report</button>' +
            '</div>' +
        '</div>'
    ).join('');
}

async function loadEvaluationReports() {
    console.log('🔄 Loading evaluated students by batches...');
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        // Load evaluated students data
        const [evaluatedStudentsResponse, batchesResponse] = await Promise.all([
            fetch(API_BASE + '/admin/evaluated-students/detailed', {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch(API_BASE + '/admin/batches', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
        ]);

        if (evaluatedStudentsResponse.ok && batchesResponse.ok) {
            const evaluatedStudents = await evaluatedStudentsResponse.json();
            const batches = await batchesResponse.json();
            
            // Display evaluated students organized by batches
            displayEvaluatedStudentsByBatches(evaluatedStudents.evaluations || [], batches);
        } else {
            console.error('Failed to load evaluated students data');
            const container = document.getElementById('evaluation-reports-list');
            if (container) {
                container.innerHTML = '<p>Failed to load evaluated students data.</p>';
            }
        }
    } catch (error) {
        console.error('Load evaluated students error:', error);
        const container = document.getElementById('evaluation-reports-list');
        if (container) {
            container.innerHTML = '<p>Error loading evaluated students data.</p>';
        }
    }
}

function displayEvaluatedStudentsByBatches(evaluatedStudents, batches) {
    const container = document.getElementById('evaluation-reports-list');
    if (!container) return;

    if (!evaluatedStudents || evaluatedStudents.length === 0) {
        container.innerHTML = '<p>No evaluated students found.</p>';
        return;
    }

    // Group evaluated students by batch
    const studentsByBatch = {};
    evaluatedStudents.forEach(student => {
        const batchId = student.batch_id;
        if (!studentsByBatch[batchId]) {
            studentsByBatch[batchId] = {
                batchInfo: batches.find(b => b.id == batchId) || { name: 'Unknown Batch' },
                students: []
            };
        }
        studentsByBatch[batchId].students.push(student);
    });

    // Generate HTML for batches and evaluated students
    let html = '<div class="evaluated-students-container">';
    html += '<h3>📊 Evaluated Students by Batch</h3>';
    html += '<p>Click "Generate Report" to create reports for specific batches</p>';

    Object.keys(studentsByBatch).forEach(batchId => {
        const batchData = studentsByBatch[batchId];
        const batch = batchData.batchInfo;
        const students = batchData.students;
        
        html += `
            <div class="batch-section">
                <div class="batch-header">
                    <h4>📚 ${batch.name}</h4>
                    <span class="student-count">${students.length} evaluated students</span>
                    <button class="btn btn-primary" onclick="generateBatchReport(${batchId}, '${batch.name.replace(/'/g, "\\'")}')">
                        📊 Generate Report
                    </button>
                </div>
                <div class="students-grid">
        `;
        
        students.forEach(student => {
            const scoreClass = student.score >= 80 ? 'excellent' : student.score >= 60 ? 'good' : 'needs-improvement';
            const evaluationDate = new Date(student.evaluated_at || student.updated_at).toLocaleDateString();
            
            html += `
                <div class="student-card">
                    <div class="student-info">
                        <h5>${student.student_name || student.student_username}</h5>
                        <p><strong>ID:</strong> ${student.student_id}</p>
                        <p><strong>Technology:</strong> ${student.technology_name}</p>
                        <p><strong>Evaluator:</strong> ${student.evaluator_name || student.evaluator_username}</p>
                    </div>
                    <div class="evaluation-info">
                        <div class="score-badge ${scoreClass}">${student.score}%</div>
                        <p><strong>Status:</strong> ${student.status || 'Completed'}</p>
                        <p><strong>Date:</strong> ${evaluationDate}</p>
                        <p><strong>Feedback:</strong> ${student.feedback ? student.feedback.substring(0, 50) + '...' : 'No feedback'}</p>
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;
}

function generateBatchReport(batchId, batchName) {
    console.log('Generate report for batch:', batchId, batchName);
    
    // Create report generation modal with batch pre-selected
    const modalHtml = `
        <div id="generate-report-modal" class="modal" style="display: flex;">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>📊 Generate Report for ${batchName}</h2>
                    <span class="close" onclick="closeGenerateReportModal()">&times;</span>
                </div>
                <div class="modal-body">
                    <div class="report-options">
                        <h3>Filter Options:</h3>
                        <div class="filter-section">
                            <div class="filter-row">
                                <div class="filter-group">
                                    <label for="student-filter">Student:</label>
                                    <select id="student-filter" class="filter-select">
                                        <option value="">All Students in Batch</option>
                                    </select>
                                </div>
                                <div class="filter-group">
                                    <label for="batch-filter">Batch:</label>
                                    <select id="batch-filter" class="filter-select">
                                        <option value="${batchId}">${batchName}</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <h3>Choose Report Type:</h3>
                        <div class="report-type-buttons">
                            <button onclick="generateAndShowReport('summary')" class="btn btn-primary">
                                📈 Generate Summary Report
                            </button>
                            <button onclick="generateAndShowReport('detailed')" class="btn btn-success">
                                📝 Generate Detailed Report
                            </button>
                        </div>
                        <p class="report-description">
                            Generate comprehensive evaluation reports for ${batchName} with statistics, student information, and detailed analysis from evaluated_students table.
                        </p>
                    </div>
                </div>
                <div class="modal-footer">
                    <button onclick="closeGenerateReportModal()" class="btn btn-secondary">Cancel</button>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if present
    const existingModal = document.getElementById('generate-report-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Load students for this batch
    loadStudentsForBatch(batchId);
}

// Load students for specific batch
async function loadStudentsForBatch(batchId) {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        // Load evaluated students for this specific batch
        const response = await fetch(`${API_BASE}/admin/evaluated-students/detailed?batch_id=${batchId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const data = await response.json();
            const students = data.evaluations || [];
            
            // Populate student filter with students from this batch
            const studentFilter = document.getElementById('student-filter');
            if (studentFilter) {
                studentFilter.innerHTML = '<option value="">All Students in Batch</option>';
                
                // Get unique students
                const uniqueStudents = [];
                const studentIds = new Set();
                
                students.forEach(student => {
                    if (!studentIds.has(student.student_id)) {
                        studentIds.add(student.student_id);
                        uniqueStudents.push(student);
                    }
                });
                
                uniqueStudents.forEach(student => {
                    studentFilter.innerHTML += `<option value="${student.student_id}">${student.student_name || student.student_username}</option>`;
                });
            }
        }
    } catch (error) {
        console.error('Error loading students for batch:', error);
    }
}

function displayEvaluationReports(reports) {
    const container = document.getElementById('evaluation-reports-list');
    if (!container) return;

    if (!reports || reports.length === 0) {
        container.innerHTML = '<p>No evaluation reports found.</p>';
        return;
    }

    container.innerHTML = reports.map(report => 
        '<div class="report-card">' +
            '<div class="report-header">' +
                '<h5>' + report.report_name + '</h5>' +
                '<span class="status-badge status-' + report.status.toLowerCase() + '">' + report.status + '</span>' +
            '</div>' +
            '<div class="report-details">' +
                '<p><strong>Type:</strong> ' + report.report_type + '</p>' +
                '<p><strong>Generated:</strong> ' + new Date(report.generated_at).toLocaleDateString() + '</p>' +
                '<p><strong>Generated By:</strong> ' + report.generated_by_name + '</p>' +
            '</div>' +
            '<div class="report-actions">' +
                '<button class="action-btn" onclick="viewReport(' + report.id + ')">View Report</button>' +
                '<button class="action-btn" onclick="downloadReport(' + report.id + ')">Download</button>' +
                '<button class="action-btn delete-btn" onclick="deleteReport(' + report.id + ')">Delete</button>' +
            '</div>' +
        '</div>'
    ).join('');
}

// Placeholder functions for actions
function viewEvaluationDetails(evaluationId) {
    console.log('View evaluation details:', evaluationId);
    showMessage('Evaluation details view coming soon!', 'info');
}

function assignEvaluator(evaluationId) {
    console.log('Assign evaluator:', evaluationId);
    showMessage('Evaluator assignment coming soon!', 'info');
}

function viewEvaluationReport(evaluationId) {
    console.log('View evaluation report:', evaluationId);
    showMessage('Evaluation report view coming soon!', 'info');
}

function showGenerateReportModal() {
    console.log('Show generate report modal');
    
    // First load students and batches for filtering
    loadStudentsAndBatches().then(() => {
        // Create report generation modal
        const modalHtml = `
            <div id="generate-report-modal" class="modal" style="display: flex;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>📊 Generate Evaluation Report</h2>
                        <span class="close" onclick="closeGenerateReportModal()">&times;</span>
                    </div>
                    <div class="modal-body">
                        <div class="report-options">
                            <h3>Filter Options:</h3>
                            <div class="filter-section">
                                <div class="filter-row">
                                    <div class="filter-group">
                                        <label for="student-filter">Student:</label>
                                        <select id="student-filter" class="filter-select">
                                            <option value="">All Students</option>
                                        </select>
                                    </div>
                                    <div class="filter-group">
                                        <label for="batch-filter">Batch:</label>
                                        <select id="batch-filter" class="filter-select">
                                            <option value="">All Batches</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            
                            <h3>Choose Report Type:</h3>
                            <div class="report-type-buttons">
                                <button onclick="generateAndShowReport('summary')" class="btn btn-primary">
                                    📈 Generate Summary Report
                                </button>
                                <button onclick="generateAndShowReport('detailed')" class="btn btn-success">
                                    📝 Generate Detailed Report
                                </button>
                            </div>
                            <p class="report-description">
                                Generate comprehensive evaluation reports with statistics, student information, and detailed analysis from evaluated_students table.
                            </p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button onclick="closeGenerateReportModal()" class="btn btn-secondary">Cancel</button>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing modal if present
        const existingModal = document.getElementById('generate-report-modal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    });
}

// Load students and batches for filtering
async function loadStudentsAndBatches() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        console.error('No token found');
        return;
    }

    try {
        // Load students
        const studentsResponse = await fetch(`${API_BASE}/admin/students`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        // Load batches
        const batchesResponse = await fetch(`${API_BASE}/admin/batches`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (studentsResponse.ok && batchesResponse.ok) {
            const students = await studentsResponse.json();
            const batches = await batchesResponse.json();
            
            // Populate student filter
            const studentFilter = document.getElementById('student-filter');
            if (studentFilter) {
                studentFilter.innerHTML = '<option value="">All Students</option>';
                students.forEach(student => {
                    studentFilter.innerHTML += `<option value="${student.id}">${student.full_name || student.username}</option>`;
                });
            }
            
            // Populate batch filter
            const batchFilter = document.getElementById('batch-filter');
            if (batchFilter) {
                batchFilter.innerHTML = '<option value="">All Batches</option>';
                batches.forEach(batch => {
                    batchFilter.innerHTML += `<option value="${batch.id}">${batch.name}</option>`;
                });
            }
        }
    } catch (error) {
        console.error('Error loading students and batches:', error);
    }
}

function closeGenerateReportModal() {
    const modal = document.getElementById('generate-report-modal');
    if (modal) {
        modal.remove();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        addReportGenerationButtons();
    }, 2000);
});

const originalSwitchTab = window.switchManagementTab;
if (originalSwitchTab) {
    window.switchManagementTab = function(tabName) {
        const result = originalSwitchTab.apply(this, arguments);
        if (tabName === 'evaluations') {
            setTimeout(() => {
                addReportGenerationButtons();
            }, 500);
        }
        return result;
    };
}

async function generateAndShowReport(reportType) {
    console.log('Generate and show report:', reportType);
    
    // Close any existing modal
    closeGenerateReportModal();
    
    // Get filter values
    const studentId = document.getElementById('student-filter')?.value || '';
    const batchId = document.getElementById('batch-filter')?.value || '';
    
    console.log('Filters applied:', { studentId, batchId });
    
    // Check if correct function is available
    if (typeof generateEvaluationReportFromEvaluatedStudents === 'function') {
        console.log('🔄 [EVAL-MGMT] Using generateEvaluationReportFromEvaluatedStudents');
        generateEvaluationReportFromEvaluatedStudents(reportType, { studentId, batchId });
    } else {
        console.log('🔄 [EVAL-MGMT] Using direct fallback function');
        generateReportDirectly(reportType, { studentId, batchId });
    }
}

function viewReport(reportId) {
    console.log('View report:', reportId);
    
    // For now, generate a detailed report when view is clicked
    if (typeof generateEvaluationReportFromEvaluatedStudents === 'function') {
        generateEvaluationReportFromEvaluatedStudents('detailed');
    } else {
        showMessage('Report generation function not available', 'error');
    }
}

function downloadReport(reportId) {
    console.log('Download report:', reportId);
    
    // Check if report is already generated in modal
    const reportModal = document.getElementById('report-modal');
    if (reportModal && reportModal.style.display === 'block') {
        // Report is already displayed, provide download options
        const downloadOptions = `
            <div id="download-options-modal" class="modal" style="display: flex;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>📥 Download Report</h2>
                        <span class="close" onclick="closeDownloadOptions()">&times;</span>
                    </div>
                    <div class="modal-body">
                        <h3>Choose Download Format:</h3>
                        <div class="download-options">
                            <button onclick="exportReportToPDF()" class="btn btn-primary">
                                📄 Download as PDF
                            </button>
                            <button onclick="exportReportToExcel()" class="btn btn-success">
                                📊 Download as Excel
                            </button>
                            <button onclick="printReport()" class="btn btn-info">
                                🖨️ Print Report
                            </button>
                        </div>
                        <p class="download-description">
                            Download the generated report in your preferred format for sharing or archiving.
                        </p>
                    </div>
                    <div class="modal-footer">
                        <button onclick="closeDownloadOptions()" class="btn btn-secondary">Cancel</button>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing download modal if present
        const existingDownloadModal = document.getElementById('download-options-modal');
        if (existingDownloadModal) {
            existingDownloadModal.remove();
        }
        
        // Add download modal to body
        document.body.insertAdjacentHTML('beforeend', downloadOptions);
    } else {
        // Generate report first, then show download options
        if (typeof generateEvaluationReport === 'function') {
            generateEvaluationReport('detailed').then(() => {
                // After report is generated, show download options
                setTimeout(() => {
                    downloadReport(reportId);
                }, 1000);
            });
        } else {
            showMessage('Report download coming soon!', 'info');
        }
    }
}

function closeDownloadOptions() {
    const modal = document.getElementById('download-options-modal');
    if (modal) {
        modal.remove();
    }
}

function deleteReport(reportId) {
    console.log('Delete report:', reportId);
    showMessage('Report deletion coming soon!', 'info');
}

// Helper function to show messages
function showMessage(message, type = 'info') {
    console.log(type.toUpperCase() + ': ' + message);
    // You can also implement a toast notification here if needed
}

// Make functions globally accessible
window.switchEvalTab = switchEvalTab;
window.viewEvaluationDetails = viewEvaluationDetails;
window.assignEvaluator = assignEvaluator;
window.viewEvaluationReport = viewEvaluationReport;
window.showGenerateReportModal = showGenerateReportModal;
window.closeGenerateReportModal = closeGenerateReportModal;
window.generateAndShowReport = generateAndShowReport;
window.viewReport = viewReport;
window.downloadReport = downloadReport;
window.closeDownloadOptions = closeDownloadOptions;
window.deleteReport = deleteReport;
window.loadFilterOptions = loadFilterOptions;
window.displayEvaluatedStudentsByBatches = displayEvaluatedStudentsByBatches;
window.generateBatchReport = generateBatchReport;
window.loadStudentsForBatch = loadStudentsForBatch;

// Direct fallback function for report generation
async function generateReportDirectly(reportType, filters = {}) {
    console.log('🔄 [DIRECT] Generating report directly...', { reportType, filters });
    
    try {
        // Show loading state
        showMessage('Generating report...', 'info');
        
        // Fetch real evaluation data from database
        const token = localStorage.getItem('authToken');
        if (!token) {
            showMessage('Please login to generate reports', 'error');
            return;
        }
        
        // Build query parameters
        const queryParams = new URLSearchParams();
        if (filters.studentId) queryParams.append('student_id', filters.studentId);
        if (filters.batchId) queryParams.append('batch_id', filters.batchId);
        
        const endpoint = reportType === 'detailed'
            ? `api/admin/evaluated-students/detailed?${queryParams.toString()}`
            : `api/admin/evaluated-students/summary?${queryParams.toString()}`;
        
        console.log('📡 [DIRECT] Fetching evaluation data from:', endpoint);
        
        const response = await fetch(`http://localhost:3001/${endpoint}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`Failed to fetch evaluation data: ${response.status}`);
        }
        
        const reportData = await response.json();
        console.log('✅ [DIRECT] Evaluation data fetched:', reportData);
        
        // Create CSV content from real data
        let csvContent = 'Evaluation ID,Student ID,Student Name,Evaluator ID,Evaluator Name,Technology ID,Technology Name,Batch ID,Batch Name,Score,Status,Evaluated Date,Feedback\n';
        
        if (reportData.evaluations && Array.isArray(reportData.evaluations)) {
            reportData.evaluations.forEach(evaluation => {
                const row = [
                    evaluation.id || '',
                    evaluation.student_id || '',
                    `"${(evaluation.student_name || '').replace(/"/g, '""')}"`,
                    evaluation.evaluator_id || '',
                    `"${(evaluation.evaluator_name || '').replace(/"/g, '""')}"`,
                    evaluation.technology_id || '',
                    `"${(evaluation.technology_name || '').replace(/"/g, '""')}"`,
                    evaluation.batch_id || '',
                    `"${(evaluation.batch_name || '').replace(/"/g, '""')}"`,
                    evaluation.score || '',
                    evaluation.status || 'Completed',
                    evaluation.evaluated_at ? new Date(evaluation.evaluated_at).toLocaleDateString() : '',
                    `"${(evaluation.feedback || '').replace(/"/g, '""')}"`
                ].join(',');
                csvContent += row + '\n';
            });
        } else {
            // Add summary row if no detailed evaluations
            const summaryRow = [
                'Summary',
                reportData.totalEvaluations || 0,
                `"${reportData.dataSource || 'evaluated_students table'}"`,
                '',
                '',
                '',
                '',
                '',
                reportData.averageScore || 0,
                'Summary',
                new Date().toLocaleDateString(),
                `"${reportData.generatedAt || new Date().toISOString()}"`
            ].join(',');
            csvContent += summaryRow + '\n';
        }
        
        // Create and download CSV file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        const filterString = filters.studentId ? `_student_${filters.studentId}` : '';
        const filterString2 = filters.batchId ? `_batch_${filters.batchId}` : '';
        const filename = `evaluated_students_${reportType}_report${filterString}${filterString}_${new Date().toISOString().split('T')[0]}.csv`;
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('✅ [DIRECT] CSV downloaded successfully:', filename);
        showMessage(`Report generated successfully! CSV file "${filename}" downloaded with real evaluation scores.`, 'success');
        
    } catch (error) {
        console.error('❌ [DIRECT] Error generating report:', error);
        showMessage('Failed to generate report. Please try again.', 'error');
    }
}
