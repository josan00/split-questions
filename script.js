document.addEventListener('DOMContentLoaded', function() {
    const inputText = document.getElementById('inputText');
    const submitBtn = document.getElementById('submitBtn');
    const outputSection = document.getElementById('outputSection');
    const output = document.getElementById('output');
    const copyBtn = document.getElementById('copyBtn');
    
    // Modern clipboard fallback function
    function copyToClipboard(text) {
        // Method 1: Modern Clipboard API (requires HTTPS)
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
        }
        
        // Method 2: Old-school textarea method (works everywhere)
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        
        try {
            const successful = document.execCommand('copy');
            document.body.removeChild(textarea);
            return Promise.resolve(successful);
        } catch (err) {
            document.body.removeChild(textarea);
            return Promise.resolve(false);
        }
    }
    
    submitBtn.addEventListener('click', function() {
        const text = inputText.value.trim();
        if (!text) {
            alert('Please paste your security questions and answers first!');
            return;
        }
        
        const lines = text.split('\n');
        const questions = [];
        let currentQuestion = null;
        
        // Parse the text to extract questions
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            // Check if this line starts a new question
            if (line.startsWith('Security Question')) {
                if (currentQuestion) {
                    questions.push(currentQuestion);
                }
                currentQuestion = {
                    header: line,
                    question: lines[i + 1] ? lines[i + 1].trim() : ''
                };
                i++; // Skip the next line (question text) since we already captured it
            }
            // Skip answer lines
            else if (line.startsWith('Security Answer')) {
                i++; // Skip the next line (answer text)
            }
        }
        
        // Add the last question if exists
        if (currentQuestion) {
            questions.push(currentQuestion);
        }
        
        if (questions.length === 0) {
            alert('No security questions found! Please use the correct format:\n\nSecurity Question 1\n[Your question]\nSecurity Answer 1\n[Your answer]');
            return;
        }
        
        // Clear previous output
        output.innerHTML = '';
        
        // Display each question in a nice format
        questions.forEach((q, index) => {
            const questionDiv = document.createElement('div');
            questionDiv.className = 'question-block';
            questionDiv.innerHTML = `
                <div class="question-content">
                    <div class="question-header">
                        <div class="question-number">${index + 1}</div>
                        <span style="font-size: 14px; color: #718096;">${q.header}</span>
                    </div>
                    <p class="question-text">${q.question}</p>
                </div>
            `;
            output.appendChild(questionDiv);
        });
        
        outputSection.classList.remove('hidden');
        
        // Scroll to output
        outputSection.scrollIntoView({ behavior: 'smooth' });
    });
    
    copyBtn.addEventListener('click', function() {
        const questions = [];
        const questionBlocks = output.querySelectorAll('.question-content');
        
        questionBlocks.forEach(block => {
            const header = block.querySelector('.question-header span').textContent;
            const question = block.querySelector('.question-text').textContent;
            questions.push(header);
            questions.push(question);
            questions.push(''); // Empty line for separation
        });
        
        const textToCopy = questions.join('\n').trim();
        
        copyToClipboard(textToCopy).then(success => {
            if (success) {
                // Show success feedback
                const originalText = copyBtn.innerHTML;
                copyBtn.innerHTML = `
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color: #48bb78;">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Copied!
                `;
                copyBtn.style.background = '#f0fff4';
                copyBtn.style.borderColor = '#9ae6b4';
                copyBtn.style.color = '#2f855a';
                
                setTimeout(() => {
                    copyBtn.innerHTML = originalText;
                    copyBtn.style.background = '';
                    copyBtn.style.borderColor = '';
                    copyBtn.style.color = '';
                }, 2000);
            } else {
                // Fallback: show text in alert for manual copy
                alert('Could not copy automatically. Please select and copy the text below:\n\n' + textToCopy);
            }
        });
    });
    
    // Clear output when input changes
    inputText.addEventListener('input', function() {
        if (outputSection.classList.contains('hidden') === false) {
            outputSection.classList.add('hidden');
        }
    });
    
    // Add sample data for testing
    inputText.value = `Security Question 1
What was the name of your first pet?
Security Answer 1
water
Security Question 2
What was your childhood nickname?
Security Answer 2
water
Security Question 3
What was the name of your first stuffed animal?
Security Answer 3
water`;
});
