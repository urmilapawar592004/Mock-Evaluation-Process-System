// Server endpoints for admin report generation
// Add these to server.js

// Get evaluation summary report (Admin only)
app.get('/api/admin/evaluations/summary', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 [ADMIN] Generating evaluation summary report...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        // Get all evaluations with complete details
        const [evaluations] = await pool.execute(`
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                e.completed_at,
                u_s.username as student_username,
                u_s.full_name as student_name,
                u_e.username as evaluator_username,
                u_e.full_name as evaluator_name,
                t.name as technology_name,
                b.name as batch_name
            FROM evaluations e
            LEFT JOIN users u_s ON e.student_id = u_s.id
            LEFT JOIN users u_e ON e.evaluator_id = u_e.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            ORDER BY e.created_at DESC
        `);

        console.log('✅ [ADMIN] Found evaluations for summary:', evaluations.length);

        // Calculate summary statistics
        let totalEvaluations = evaluations.length;
        let averageScore = 0;
        let highestScore = 0;
        let lowestScore = 100;
        let excellentCount = 0;
        let goodCount = 0;
        let needsImprovementCount = 0;

        if (totalEvaluations > 0) {
            const scores = evaluations.map(e => parseFloat(e.score) || 0);
            averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            highestScore = Math.max(...scores);
            lowestScore = Math.min(...scores);

            // Count score categories
            excellentCount = scores.filter(score => score >= 80).length;
            goodCount = scores.filter(score => score >= 60 && score < 80).length;
            needsImprovementCount = scores.filter(score => score < 60).length;
        }

        // Calculate evaluator statistics
        const evaluatorStats = {};
        evaluations.forEach(evaluation => {
            const evaluatorName = evaluation.evaluator_name || evaluation.evaluator_username || 'Unknown';
            if (!evaluatorStats[evaluatorName]) {
                evaluatorStats[evaluatorName] = {
                    name: evaluatorName,
                    evaluations: 0,
                    totalScore: 0
                };
            }
            evaluatorStats[evaluatorName].evaluations++;
            evaluatorStats[evaluatorName].totalScore += parseFloat(evaluation.score) || 0;
        });

        // Convert to array and calculate averages
        const evaluators = Object.values(evaluatorStats).map(stat => ({
            name: stat.name,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0
        }));

        const summaryData = {
            totalEvaluations,
            averageScore,
            highestScore,
            lowestScore,
            statistics: {
                excellent: excellentCount,
                good: goodCount,
                needsImprovement: needsImprovementCount,
                evaluators: evaluators
            },
            generatedAt: new Date().toISOString()
        };

        res.json({
            success: true,
            ...summaryData,
            message: `Summary report generated with ${totalEvaluations} evaluations`
        });

    } catch (error) {
        console.error('❌ [ADMIN] Error generating summary report:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: 'Failed to generate summary report'
        });
    }
});

// Get detailed evaluation report (Admin only)
app.get('/api/admin/evaluations/detailed', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 [ADMIN] Generating detailed evaluation report...');
        
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        // Get all evaluations with complete details
        const [evaluations] = await pool.execute(`
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.evaluation_round_id,
                e.score,
                e.grade,
                e.feedback,
                e.status,
                e.assigned_at,
                e.started_at,
                e.completed_at,
                e.created_at,
                u_s.username as student_username,
                u_s.full_name as student_name,
                u_e.username as evaluator_username,
                u_e.full_name as evaluator_name,
                t.name as technology_name,
                t.description as technology_description,
                b.name as batch_name,
                b.description as batch_description,
                er.round_name
            FROM evaluations e
            LEFT JOIN users u_s ON e.student_id = u_s.id
            LEFT JOIN users u_e ON e.evaluator_id = u_e.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            ORDER BY e.created_at DESC
        `);

        console.log('✅ [ADMIN] Found evaluations for detailed report:', evaluations.length);

        // Calculate detailed statistics
        let totalEvaluations = evaluations.length;
        let averageScore = 0;
        let highestScore = 0;
        let lowestScore = 100;
        let excellentCount = 0;
        let goodCount = 0;
        let needsImprovementCount = 0;

        if (totalEvaluations > 0) {
            const scores = evaluations.map(e => parseFloat(e.score) || 0);
            averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            highestScore = Math.max(...scores);
            lowestScore = Math.min(...scores);

            // Count score categories
            excellentCount = scores.filter(score => score >= 80).length;
            goodCount = scores.filter(score => score >= 60 && score < 80).length;
            needsImprovementCount = scores.filter(score => score < 60).length;
        }

        // Calculate evaluator statistics
        const evaluatorStats = {};
        evaluations.forEach(evaluation => {
            const evaluatorName = evaluation.evaluator_name || evaluation.evaluator_username || 'Unknown';
            if (!evaluatorStats[evaluatorName]) {
                evaluatorStats[evaluatorName] = {
                    name: evaluatorName,
                    evaluations: 0,
                    totalScore: 0,
                    excellent: 0,
                    good: 0,
                    needsImprovement: 0
                };
            }
            const score = parseFloat(evaluation.score) || 0;
            evaluatorStats[evaluatorName].evaluations++;
            evaluatorStats[evaluatorName].totalScore += score;
            
            if (score >= 80) evaluatorStats[evaluatorName].excellent++;
            else if (score >= 60) evaluatorStats[evaluatorName].good++;
            else evaluatorStats[evaluatorName].needsImprovement++;
        });

        // Convert to array and calculate averages
        const evaluators = Object.values(evaluatorStats).map(stat => ({
            name: stat.name,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0,
            excellent: stat.excellent,
            good: stat.good,
            needsImprovement: stat.needsImprovement
        }));

        // Calculate technology statistics
        const techStats = {};
        evaluations.forEach(evaluation => {
            const techName = evaluation.technology_name || 'Unknown';
            if (!techStats[techName]) {
                techStats[techName] = {
                    name: techName,
                    evaluations: 0,
                    totalScore: 0
                };
            }
            techStats[techName].evaluations++;
            techStats[techName].totalScore += parseFloat(evaluation.score) || 0;
        });

        const technologies = Object.values(techStats).map(stat => ({
            name: stat.name,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0
        }));

        // Calculate batch statistics
        const batchStats = {};
        evaluations.forEach(evaluation => {
            const batchName = evaluation.batch_name || 'Unknown';
            if (!batchStats[batchName]) {
                batchStats[batchName] = {
                    name: batchName,
                    evaluations: 0,
                    totalScore: 0
                };
            }
            batchStats[batchName].evaluations++;
            batchStats[batchName].totalScore += parseFloat(evaluation.score) || 0;
        });

        const batches = Object.values(batchStats).map(stat => ({
            name: stat.name,
            evaluations: stat.evaluations,
            averageScore: stat.evaluations > 0 ? (stat.totalScore / stat.evaluations).toFixed(2) : 0
        }));

        const detailedData = {
            totalEvaluations,
            averageScore,
            highestScore,
            lowestScore,
            evaluations: evaluations,
            statistics: {
                excellent: excellentCount,
                good: goodCount,
                needsImprovement: needsImprovementCount,
                evaluators: evaluators,
                technologies: technologies,
                batches: batches
            },
            generatedAt: new Date().toISOString()
        };

        res.json({
            success: true,
            ...detailedData,
            message: `Detailed report generated with ${totalEvaluations} evaluations`
        });

    } catch (error) {
        console.error('❌ [ADMIN] Error generating detailed report:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: 'Failed to generate detailed report'
        });
    }
});

console.log('✅ Admin report generation endpoints added to server.js');
console.log('📋 Endpoints:');
console.log('   GET /api/admin/evaluations/summary - Summary report');
console.log('   GET /api/admin/evaluations/detailed - Detailed report');
console.log('🔒 Authentication: Required (admin only)');
console.log('📊 Returns: Comprehensive evaluation statistics and data');
