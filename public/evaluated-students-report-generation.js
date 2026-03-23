// Report Generation from evaluated_students Table
// This fetches evaluation data from evaluated_students table and generates reports

// API Base URL
const API_BASE = 'http://localhost:3001';

// Function to generate evaluation report from evaluated_students table
async function generateEvaluationReportFromEvaluatedStudents(reportType, filters = {}) {
    const token = localStorage.getItem('authToken');
    if (!token) {
        showMessage('Please login to generate reports', 'error');
        return;
    }

    try {
        console.log('🔄 [ADMIN] Generating report from evaluated_students table...');
        console.log('📋 Filters applied:', filters);
        
        // Show loading state
        showReportLoading(true);
        
        // Fetch evaluation data from evaluated_students table
        const queryParams = new URLSearchParams();
        if (filters.studentId) queryParams.append('student_id', filters.studentId);
        if (filters.batchId) queryParams.append('batch_id', filters.batchId);
        
        const endpoint = reportType === 'detailed' 
            ? `api/admin/evaluated-students/detailed?${queryParams.toString()}`
            : `api/admin/evaluated-students/summary?${queryParams.toString()}`;
            
        console.log('📡 [ADMIN] Requesting URL:', `${API_BASE}/${endpoint}`);
            
        const response = await fetch(`${API_BASE}/${endpoint}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('📡 [ADMIN] Evaluated students API response status:', response.status);

        if (response.ok) {
            const reportData = await response.json();
            console.log('✅ [ADMIN] Report data loaded from evaluated_students table:', reportData);
            
            // Generate and display report
            displayEvaluatedStudentsReport(reportData, reportType, filters);
            
            // Also download as CSV directly
            downloadReportAsCSV(reportData, reportType, filters);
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

// Function to display evaluated students report
function displayEvaluatedStudentsReport(reportData, reportType, filters) {
    // Create or update report modal
    let reportModal = document.getElementById('report-modal');
    if (!reportModal) {
        reportModal = createReportModal();
        document.body.appendChild(reportModal);
    }

    // Generate report HTML
    const reportHTML = generateEvaluatedStudentsReportHTML(reportData, reportType, filters);
    document.getElementById('report-content').innerHTML = reportHTML;
    
    // Show modal
    reportModal.style.display = 'block';
    
    console.log('✅ [ADMIN] Evaluated students report displayed');
}

// Function to generate evaluated students report HTML
function generateEvaluatedStudentsReportHTML(reportData, reportType, filters) {
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();
    
    // Build filter description
    const filterDescription = [];
    if (filters.studentId) filterDescription.push(`Student ID: ${filters.studentId}`);
    if (filters.batchId) filterDescription.push(`Batch ID: ${filters.batchId}`);
    const filterText = filterDescription.length > 0 ? ` (Filtered by ${filterDescription.join(', ')})` : '';
    
    let html = `
        <div class="report-header">
            <div class="report-title">
                <h1>📊 Evaluation Report from Evaluated Students</h1>
                <p class="report-subtitle">${reportType === 'detailed' ? 'Detailed Analysis' : 'Summary Report'}${filterText}</p>
            </div>
            <div class="report-meta">
                <p><strong>Generated:</strong> ${currentDate} at ${currentTime}</p>
                <p><strong>Total Evaluations:</strong> ${reportData.totalEvaluations || 0}</p>
                <p><strong>Data Source:</strong> evaluated_students table</p>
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
                <h2>📝 Detailed Evaluation Results (from evaluated_students table)</h2>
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
                                <th>Evaluated Date</th>
                                <th>Evaluator Feedback</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        reportData.evaluations.forEach((evaluation, index) => {
            const scoreClass = evaluation.score >= 80 ? 'excellent' : evaluation.score >= 60 ? 'good' : 'needs-improvement';
            const statusClass = evaluation.status ? evaluation.status.toLowerCase() : 'completed';
            const evaluationDate = new Date(evaluation.evaluated_at || evaluation.created_at).toLocaleDateString();
            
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
            <p>Generating report from evaluated_students table...</p>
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

// Function to download report as CSV
function downloadReportAsCSV(reportData, reportType, filters) {
    console.log('📥 [ADMIN] Downloading report as CSV...');
    
    try {
        let csvContent = '';
        let filename = '';
        
        // Create filter description for filename
        const filterDesc = [];
        if (filters.studentId) filterDesc.push(`student_${filters.studentId}`);
        if (filters.batchId) filterDesc.push(`batch_${filters.batchId}`);
        const filterSuffix = filterDesc.length > 0 ? `_${filterDesc.join('_')}` : '';
        
        if (reportType === 'detailed' && reportData.evaluations) {
            // Detailed CSV with evaluation records
            filename = `evaluated_students_detailed_report${filterSuffix}_${new Date().toISOString().split('T')[0]}.csv`;
            
            // CSV Headers
            csvContent = 'Evaluation ID,Student ID,Student Name,Evaluator ID,Evaluator Name,Technology ID,Technology Name,Batch ID,Batch Name,Score,Status,Evaluated Date,Feedback\n';
            
            // CSV Data
            reportData.evaluations.forEach(evaluation => {
                const row = [
                    evaluation.id || '',
                    evaluation.student_id || '',
                    `"${(evaluation.student_name || evaluation.student_username || '').replace(/"/g, '""')}"`,
                    evaluation.evaluator_id || '',
                    `"${(evaluation.evaluator_name || evaluation.evaluator_username || '').replace(/"/g, '""')}"`,
                    evaluation.technology_id || '',
                    `"${(evaluation.technology_name || '').replace(/"/g, '""')}"`,
                    evaluation.batch_id || '',
                    `"${(evaluation.batch_name || '').replace(/"/g, '""')}"`,
                    evaluation.score || '',
                    evaluation.status || 'Completed',
                    new Date(evaluation.evaluated_at || evaluation.updated_at).toLocaleDateString(),
                    `"${(evaluation.feedback || '').replace(/"/g, '""')}"`
                ].join(',');
                csvContent += row + '\n';
            });
        } else {
            // Summary CSV with statistics
            filename = `evaluated_students_summary_report${filterSuffix}_${new Date().toISOString().split('T')[0]}.csv`;
            
            // CSV Headers
            csvContent = 'Metric,Value\n';
            
            // Summary Data
            csvContent += `Total Evaluations,${reportData.totalEvaluations || 0}\n`;
            csvContent += `Average Score,${(reportData.averageScore || 0).toFixed(2)}%\n`;
            csvContent += `Highest Score,${reportData.highestScore || 0}%\n`;
            csvContent += `Lowest Score,${reportData.lowestScore || 0}%\n`;
            csvContent += `Data Source,${reportData.dataSource || 'evaluated_students table'}\n`;
            csvContent += `Generated At,${new Date(reportData.generatedAt).toLocaleString()}\n`;
            
            // Add filter information
            csvContent += '\nFilters Applied\n';
            if (filters.studentId) csvContent += `Student ID,${filters.studentId}\n`;
            if (filters.batchId) csvContent += `Batch ID,${filters.batchId}\n`;
            
            // Add score distribution if available
            if (reportData.statistics) {
                csvContent += '\nScore Distribution\n';
                csvContent += `Excellent (80-100%),${reportData.statistics.excellent || 0}\n`;
                csvContent += `Good (60-79%),${reportData.statistics.good || 0}\n`;
                csvContent += `Needs Improvement (0-59%),${reportData.statistics.needsImprovement || 0}\n`;
                
                // Add evaluator performance if available
                if (reportData.statistics.evaluators && reportData.statistics.evaluators.length > 0) {
                    csvContent += '\nEvaluator Performance\n';
                    csvContent += 'Evaluator Name,Evaluations,Average Score\n';
                    reportData.statistics.evaluators.forEach(evaluator => {
                        csvContent += `"${evaluator.name}",${evaluator.evaluations},${evaluator.averageScore}%\n`;
                    });
                }
            }
        }
        
        // Create and download CSV file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('✅ [ADMIN] CSV report downloaded successfully:', filename);
        showMessage(`Report downloaded as ${filename}`, 'success');
        
    } catch (error) {
        console.error('❌ [ADMIN] Error downloading CSV:', error);
        showMessage('Error downloading CSV report', 'error');
    }
}

// Function to close report modal
function closeReportModal() {
    const modal = document.getElementById('report-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Make functions globally accessible
window.generateEvaluationReportFromEvaluatedStudents = generateEvaluationReportFromEvaluatedStudents;
window.displayEvaluatedStudentsReport = displayEvaluatedStudentsReport;
window.generateEvaluatedStudentsReportHTML = generateEvaluatedStudentsReportHTML;
window.downloadReportAsCSV = downloadReportAsCSV;
