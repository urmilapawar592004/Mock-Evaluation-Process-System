// Admin Report Generation for Evaluations
// This creates comprehensive reports from evaluation data

// API Base URL
const API_BASE = 'http://localhost:3001';

// Function to generate evaluation report
async function generateEvaluationReport(reportType = 'summary') {
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login to generate reports', 'error');
        return;
    }

    try {
        console.log('🔄 [ADMIN] Generating evaluation report...');
        
        // Show loading state
        showReportLoading(true);
        
        // Fetch evaluation data based on report type
        const endpoint = reportType === 'detailed' 
            ? 'api/admin/evaluated-students/detailed'
            : 'api/admin/evaluated-students/summary';
            
        console.log('📡 [ADMIN] Report type:', reportType);
        console.log('📡 [ADMIN] Endpoint:', endpoint);
        console.log('📡 [ADMIN] Requesting URL:', `${API_BASE}/${endpoint}`);
            
        const response = await fetch(`${API_BASE}/${endpoint}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('📡 [ADMIN] Report API response status:', response.status);

        if (response.ok) {
            const reportData = await response.json();
            console.log('✅ [ADMIN] Report data loaded:', reportData);
            
            // Generate and display report
            displayEvaluationReport(reportData, reportType);
        } else {
            const error = await response.json();
            console.error('❌ [ADMIN] Failed to generate report:', error);
            showMessage('Failed to generate report: ' + (error.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('❌ [ADMIN] Error generating report:', error);
        showMessage('Network error generating report', 'error');
    } finally {
        showReportLoading(false);
    }
}

// Function to display evaluation report
function displayEvaluationReport(reportData, reportType) {
    // Create or update report modal
    let reportModal = document.getElementById('report-modal');
    if (!reportModal) {
        reportModal = createReportModal();
        document.body.appendChild(reportModal);
    }

    // Generate report HTML
    const reportHTML = generateReportHTML(reportData, reportType);
    document.getElementById('report-content').innerHTML = reportHTML;
    
    // Show modal
    reportModal.style.display = 'block';
    
    console.log('✅ [ADMIN] Evaluation report displayed');
}

// Function to create report modal
function createReportModal() {
    const modal = document.createElement('div');
    modal.id = 'report-modal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content report-modal-content">
            <div class="modal-header">
                <h2>📊 Evaluation Report</h2>
                <span class="close" onclick="closeReportModal()">&times;</span>
            </div>
            <div class="modal-body">
                <div id="report-content"></div>
            </div>
            <div class="modal-footer">
                <button onclick="exportReportToPDF()" class="btn btn-primary">
                    📄 Export to PDF
                </button>
                <button onclick="exportReportToExcel()" class="btn btn-success">
                    📊 Export to Excel
                </button>
                <button onclick="printReport()" class="btn btn-info">
                    🖨️ Print Report
                </button>
                <button onclick="closeReportModal()" class="btn btn-secondary">
                    Close
                </button>
            </div>
        </div>
    `;
    return modal;
}

// Function to generate report HTML
function generateReportHTML(reportData, reportType) {
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();
    
    let html = `
        <div class="report-header">
            <div class="report-title">
                <h1>Evaluation Report</h1>
                <p class="report-subtitle">${reportType === 'detailed' ? 'Detailed Analysis' : 'Summary Report'}</p>
            </div>
            <div class="report-meta">
                <p><strong>Generated:</strong> ${currentDate} at ${currentTime}</p>
                <p><strong>Total Evaluations:</strong> ${reportData.totalEvaluations || 0}</p>
            </div>
        </div>
        
        <div class="report-summary">
            <h2>📈 Executive Summary</h2>
            <div class="summary-grid">
                <div class="summary-card">
                    <h3>Total Evaluations</h3>
                    <div class="summary-value">${reportData.totalEvaluations || 0}</div>
                </div>
                <div class="summary-card">
                    <h3>Average Score</h3>
                    <div class="summary-value">${(reportData.averageScore || 0).toFixed(2)}%</div>
                </div>
                <div class="summary-card">
                    <h3>Highest Score</h3>
                    <div class="summary-value">${reportData.highestScore || 0}%</div>
                </div>
                <div class="summary-card">
                    <h3>Lowest Score</h3>
                    <div class="summary-value">${reportData.lowestScore || 0}%</div>
                </div>
            </div>
        </div>
    `;

    // Add detailed evaluations if detailed report
    if (reportType === 'detailed' && reportData.evaluations) {
        html += `
            <div class="detailed-evaluations">
                <h2>📝 Detailed Evaluation Results</h2>
                <div class="evaluations-table-container">
                    <table class="evaluations-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Student Information</th>
                                <th>Evaluator</th>
                                <th>Technology</th>
                                <th>Batch</th>
                                <th>Score</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Evaluator Feedback</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        reportData.evaluations.forEach((evaluation, index) => {
            const scoreClass = evaluation.score >= 80 ? 'excellent' : evaluation.score >= 60 ? 'good' : 'needs-improvement';
            const statusClass = evaluation.status ? evaluation.status.toLowerCase() : 'completed';
            const evaluationDate = new Date(evaluation.created_at || evaluation.evaluation_date).toLocaleDateString();
            
            // Format student information
            const studentInfo = evaluation.student_name && evaluation.student_username 
                ? `${evaluation.student_name} (${evaluation.student_username})`
                : evaluation.student_name || evaluation.student_username || 'N/A';
            
            html += `
                <tr>
                    <td>${evaluation.id}</td>
                    <td class="student-info-cell">
                        <div class="student-details">
                            <strong>${studentInfo}</strong>
                            ${evaluation.student_id ? `<br><small>ID: ${evaluation.student_id}</small>` : ''}
                        </div>
                    </td>
                    <td class="evaluator-info-cell">
                        <div class="evaluator-details">
                            <strong>${evaluation.evaluator_name || evaluation.evaluator_username || 'N/A'}</strong>
                            ${evaluation.evaluator_id ? `<br><small>ID: ${evaluation.evaluator_id}</small>` : ''}
                        </div>
                    </td>
                    <td>${evaluation.technology_name || 'N/A'}</td>
                    <td>${evaluation.batch_name || 'N/A'}</td>
                    <td><span class="score-badge ${scoreClass}">${evaluation.score}%</span></td>
                    <td><span class="status-badge ${statusClass}">${evaluation.status || 'Completed'}</span></td>
                    <td>${evaluationDate}</td>
                    <td class="feedback-cell">
                        <div class="feedback-content">
                            ${evaluation.feedback ? 
                                `<div class="feedback-text">${evaluation.feedback}</div>` : 
                                '<span class="no-feedback">No feedback provided</span>'
                            }
                        </div>
                    </td>
                </tr>
            `;
        });
        
        html += `
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // Add student performance summary if detailed report
    if (reportType === 'detailed' && reportData.evaluations) {
        // Calculate student performance statistics
        const studentStats = {};
        reportData.evaluations.forEach(evaluation => {
            const studentKey = evaluation.student_name || evaluation.student_username || 'Unknown';
            if (!studentStats[studentKey]) {
                studentStats[studentKey] = {
                    name: studentKey,
                    studentId: evaluation.student_id,
                    evaluations: 0,
                    totalScore: 0,
                    highestScore: 0,
                    lowestScore: 100,
                    evaluators: new Set(),
                    technologies: new Set(),
                    feedbacks: []
                };
            }
            
            const score = parseFloat(evaluation.score) || 0;
            studentStats[studentKey].evaluations++;
            studentStats[studentKey].totalScore += score;
            studentStats[studentKey].highestScore = Math.max(studentStats[studentKey].highestScore, score);
            studentStats[studentKey].lowestScore = Math.min(studentStats[studentKey].lowestScore, score);
            studentStats[studentKey].evaluators.add(evaluation.evaluator_name || evaluation.evaluator_username);
            studentStats[studentKey].technologies.add(evaluation.technology_name);
            
            if (evaluation.feedback) {
                studentStats[studentKey].feedbacks.push(evaluation.feedback);
            }
        });

        // Convert to array and calculate averages
        const students = Object.values(studentStats).map(stat => ({
            name: stat.name,
            studentId: stat.studentId,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0,
            highestScore: stat.highestScore,
            lowestScore: stat.lowestScore,
            evaluators: Array.from(stat.evaluators),
            technologies: Array.from(stat.technologies),
            feedbacks: stat.feedbacks
        }));

        html += `
            <div class="student-performance-summary">
                <h2>👥 Student Performance Summary</h2>
                <div class="students-grid">
        `;
        
        students.forEach(student => {
            const avgScoreClass = student.averageScore >= 80 ? 'excellent' : student.averageScore >= 60 ? 'good' : 'needs-improvement';
            
            html += `
                <div class="student-performance-card">
                    <div class="student-card-header">
                        <h3>${student.name}</h3>
                        <span class="score-badge ${avgScoreClass}">${student.averageScore}%</span>
                    </div>
                    <div class="student-card-body">
                        <div class="student-stats">
                            <div class="stat-item">
                                <span class="stat-label">Total Evaluations:</span>
                                <span class="stat-value">${student.evaluations}</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">Average Score:</span>
                                <span class="stat-value">${student.averageScore}%</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">Score Range:</span>
                                <span class="stat-value">${student.lowestScore}% - ${student.highestScore}%</span>
                            </div>
                        </div>
                        <div class="student-details">
                            <div class="detail-section">
                                <h4>👨‍🏫 Evaluators:</h4>
                                <div class="detail-tags">
                                    ${student.evaluators.map(evaluator => `<span class="tag">${evaluator}</span>`).join('')}
                                </div>
                            </div>
                            <div class="detail-section">
                                <h4>💻 Technologies:</h4>
                                <div class="detail-tags">
                                    ${student.technologies.map(tech => `<span class="tag">${tech}</span>`).join('')}
                                </div>
                            </div>
                            ${student.feedbacks.length > 0 ? `
                                <div class="detail-section">
                                    <h4>💬 Recent Feedback:</h4>
                                    <div class="feedback-summary">
                                        ${student.feedbacks.slice(0, 2).map(feedback => 
                                            `<div class="feedback-item">"${feedback.length > 100 ? feedback.substring(0, 100) + '...' : feedback}"</div>`
                                        ).join('')}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    }

    // Add statistics section
    if (reportData.statistics) {
        html += `
            <div class="report-statistics">
                <h2>📊 Statistical Analysis</h2>
                <div class="stats-grid">
                    <div class="stat-section">
                        <h3>Score Distribution</h3>
                        <div class="score-distribution">
                            <div class="distribution-item">
                                <span class="label">Excellent (80-100%):</span>
                                <span class="value">${reportData.statistics.excellent || 0} evaluations</span>
                            </div>
                            <div class="distribution-item">
                                <span class="label">Good (60-79%):</span>
                                <span class="value">${reportData.statistics.good || 0} evaluations</span>
                            </div>
                            <div class="distribution-item">
                                <span class="label">Needs Improvement (0-59%):</span>
                                <span class="value">${reportData.statistics.needsImprovement || 0} evaluations</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-section">
                        <h3>Evaluator Performance</h3>
                        <div class="evaluator-stats">
        `;
        
        if (reportData.statistics.evaluators) {
            reportData.statistics.evaluators.forEach(evaluator => {
                html += `
                    <div class="evaluator-item">
                        <span class="evaluator-name">${evaluator.name}</span>
                        <span class="evaluator-count">${evaluator.evaluations} evaluations</span>
                        <span class="evaluator-average">Avg: ${evaluator.averageScore}%</span>
                    </div>
                `;
            });
        }
        
        html += `
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    return html;
}

// Function to show/hide loading state
function showReportLoading(show) {
    if (show) {
        // Remove existing loading element if present
        const existingLoading = document.getElementById('report-loading');
        if (existingLoading) {
            existingLoading.remove();
        }
        
        // Create new loading element
        const loading = document.createElement('div');
        loading.id = 'report-loading';
        loading.className = 'report-loading';
        loading.innerHTML = `
            <div class="loading-spinner"></div>
            <p>Generating report...</p>
        `;
        document.body.appendChild(loading);
        loading.style.display = 'flex';
    } else {
        // Remove loading element
        const loadingElement = document.getElementById('report-loading');
        if (loadingElement) {
            loadingElement.remove();
        }
    }
}

// Function to close report modal
function closeReportModal() {
    const modal = document.getElementById('report-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Function to export report to PDF
function exportReportToPDF() {
    console.log('📄 [ADMIN] Exporting report to PDF...');
    showMessage('PDF export feature coming soon!', 'info');
}

// Function to export report to Excel
function exportReportToExcel() {
    console.log('📊 [ADMIN] Exporting report to Excel...');
    showMessage('Excel export feature coming soon!', 'info');
}

// Function to print report
function printReport() {
    console.log('🖨️ [ADMIN] Printing report...');
    window.print();
}

// Function to add report generation buttons to admin evaluation section
function addReportGenerationButtons() {
    const evaluationSection = document.querySelector('.evaluations-management');
    if (!evaluationSection) return;

    // Check if buttons already exist
    if (document.getElementById('report-buttons')) return;

    // Create report buttons container
    const reportButtons = document.createElement('div');
    reportButtons.id = 'report-buttons';
    reportButtons.className = 'report-buttons-container';
    reportButtons.innerHTML = `
        <h3>📊 Report Generation</h3>
        <div class="report-buttons-grid">
            <button onclick="generateEvaluationReport('summary')" class="btn btn-primary">
                📈 Generate Summary Report
            </button>
            <button onclick="generateEvaluationReport('detailed')" class="btn btn-success">
                📝 Generate Detailed Report
            </button>
        </div>
        <p class="report-description">
            Generate comprehensive evaluation reports with statistics, analysis, and detailed results.
        </p>
    `;

    // Add to evaluation section
    evaluationSection.appendChild(reportButtons);
    
    console.log('✅ [ADMIN] Report generation buttons added');
}

// Initialize report generation when admin dashboard loads
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        addReportGenerationButtons();
    }, 2000);
});

// Also add when user switches to evaluation tab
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

// Make functions globally accessible
window.generateEvaluationReportFromEvaluatedStudents = generateEvaluationReport;
window.displayEvaluationReport = displayEvaluationReport;
window.downloadEvaluationReportAsCSV = downloadEvaluationReportAsCSV;
window.showReportLoading = showReportLoading;
window.closeReportModal = closeReportModal;
window.addReportGenerationButtons = addReportGenerationButtons;
