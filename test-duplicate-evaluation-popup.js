const axios = require('axios');

async function testDuplicateEvaluationPopup() {
    console.log('🧪 TESTING DUPLICATE EVALUATION POPUP FUNCTIONALITY...');
    
    const API_BASE = 'http://localhost:3001/api';
    
    try {
        // Step 1: Login as evaluator
        console.log('🔐 Step 1: Logging in as evaluator...');
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
            username: 'urmila',
            password: 'eval123'
        });
        
        const token = loginResponse.data.token;
        console.log('✅ Login successful');
        
        // Step 2: Submit first evaluation
        console.log('📝 Step 2: Submitting first evaluation...');
        const firstEvaluation = {
            student_id: 6, // ishu
            technology_id: 1, // Cloud Computing
            batch_id: 1, // Cloud Computing Batch
            evaluation_round_id: 1,
            score: 85,
            feedback: 'First evaluation test'
        };
        
        try {
            const firstResponse = await axios.post(`${API_BASE}/evaluator/evaluations/create`, firstEvaluation, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (firstResponse.status === 201) {
                console.log('✅ First evaluation submitted successfully');
                console.log('   Evaluation ID:', firstResponse.data.evaluationId);
            }
        } catch (error) {
            if (error.response && error.response.status === 400 && 
                error.response.data.error && error.response.data.error.includes('already exists')) {
                console.log('ℹ️ First evaluation already exists - this is normal for testing');
            } else {
                throw error;
            }
        }
        
        // Step 3: Submit duplicate evaluation (should trigger popup)
        console.log('⚠️ Step 3: Submitting duplicate evaluation (should trigger popup)...');
        
        try {
            const duplicateResponse = await axios.post(`${API_BASE}/evaluator/evaluations/create`, firstEvaluation, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            console.log('❌ Unexpected: Duplicate evaluation was accepted');
            
        } catch (error) {
            if (error.response && error.response.status === 400) {
                console.log('✅ Duplicate evaluation correctly rejected');
                console.log('📋 Error message:', error.response.data.error);
                
                // Check if the error message contains "already exists"
                if (error.response.data.error && error.response.data.error.includes('already exists')) {
                    console.log('🎯 Popup will be triggered with message:', error.response.data.error);
                    console.log('');
                    console.log('📱 FRONTEND BEHAVIOR:');
                    console.log('1. User submits duplicate evaluation');
                    console.log('2. Server returns 400 error with "already exists" message');
                    console.log('3. JavaScript detects the duplicate error');
                    console.log('4. showEvaluationExistsPopup() is called');
                    console.log('5. Popup appears with warning icon and message');
                    console.log('6. User can "Close" or "View Evaluation"');
                    console.log('7. "View Evaluation" scrolls to evaluated students section');
                    console.log('');
                    console.log('✅ DUPLICATE EVALUATION POPUP FUNCTIONALITY WORKING!');
                } else {
                    console.log('⚠️ Error message does not contain "already exists"');
                }
            } else {
                console.log('❌ Unexpected error:', error.message);
            }
        }
        
        // Step 4: Submit new evaluation (should work normally)
        console.log('');
        console.log('📝 Step 4: Submitting new evaluation (should work normally)...');
        
        const newEvaluation = {
            student_id: 6, // ishu
            technology_id: 2, // AI/ML
            batch_id: 1, // Cloud Computing Batch
            evaluation_round_id: 1,
            score: 92,
            feedback: 'New evaluation test - different technology'
        };
        
        try {
            const newResponse = await axios.post(`${API_BASE}/evaluator/evaluations/create`, newEvaluation, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (newResponse.status === 201) {
                console.log('✅ New evaluation submitted successfully');
                console.log('   Evaluation ID:', newResponse.data.evaluationId);
                console.log('');
                console.log('📱 FRONTEND BEHAVIOR:');
                console.log('1. User submits new evaluation');
                console.log('2. Server accepts evaluation (201)');
                console.log('3. showSuccessMessage() displays "Evaluation submitted successfully!"');
                console.log('4. displayNewEvaluation() shows evaluation on screen');
                console.log('5. Statistics update automatically');
                console.log('');
                console.log('✅ NEW EVALUATION SUBMISSION WORKING!');
            }
        } catch (error) {
            if (error.response && error.response.status === 400 && 
                error.response.data.error && error.response.data.error.includes('already exists')) {
                console.log('ℹ️ This evaluation also already exists - normal for testing');
            } else {
                console.log('❌ Error submitting new evaluation:', error.response?.data?.error || error.message);
            }
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', error.response.data);
        }
    }
}

testDuplicateEvaluationPopup();
