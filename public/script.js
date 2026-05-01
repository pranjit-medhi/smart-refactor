// DOM Elements
const codeInput = document.getElementById('codeInput');
const languageSelect = document.getElementById('language');
const refactorBtn = document.getElementById('refactorBtn');
const loadExampleBtn = document.getElementById('loadExample');
const copyBtn = document.getElementById('copyBtn');
const outputSection = document.getElementById('outputSection');
const refactoredCode = document.getElementById('refactoredCode');
const improvementsList = document.getElementById('improvementsList');
const performanceList = document.getElementById('performanceList');
const explanationContent = document.getElementById('explanationContent');
const smellsSummary = document.getElementById('smellsSummary');
const smellsList = document.getElementById('smellsList');
const linesChanged = document.getElementById('linesChanged');
const issuesFixed = document.getElementById('issuesFixed');
const codeQuality = document.getElementById('codeQuality');

// AI Elements
const aiToggle = document.getElementById('aiToggle');
const aiConfig = document.getElementById('aiConfig');
const aiModel = document.getElementById('aiModel');
const apiKeyInput = document.getElementById('apiKey');
const saveApiKeyBtn = document.getElementById('saveApiKey');
const projectIdInput = document.getElementById('projectId');
const saveProjectIdBtn = document.getElementById('saveProjectId');
const projectIdRow = document.getElementById('projectIdRow');
const apiStatus = document.getElementById('apiStatus');

// AI Configuration State
let aiEnabled = false;
let savedApiKey = localStorage.getItem('apiKey') || '';
let savedProjectId = localStorage.getItem('projectId') || '';
let selectedModel = localStorage.getItem('aiModel') || 'openai';

// Initialize AI settings from localStorage
if (savedApiKey) {
    apiKeyInput.value = savedApiKey;
    showApiStatus('API key loaded from storage', 'info');
}
if (savedProjectId) {
    projectIdInput.value = savedProjectId;
}
if (selectedModel) {
    aiModel.value = selectedModel;
    // Show/hide project ID field based on model
    projectIdRow.style.display = selectedModel === 'watsonx' ? 'flex' : 'none';
}

// AI Toggle Handler
aiToggle.addEventListener('change', () => {
    aiEnabled = aiToggle.checked;
    aiConfig.style.display = aiEnabled ? 'block' : 'none';
    
    if (aiEnabled && !savedApiKey) {
        showApiStatus('Please enter your API key to use AI refactoring', 'info');
    }
});

// Save API Key
saveApiKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    const model = aiModel.value;
    
    if (!key) {
        showApiStatus('Please enter an API key', 'error');
        return;
    }
    
    // Save to localStorage
    localStorage.setItem('apiKey', key);
    localStorage.setItem('aiModel', model);
    savedApiKey = key;
    selectedModel = model;
    
    showApiStatus(`✓ API key saved for ${getModelName(model)}`, 'success');
});

// Save Project ID
saveProjectIdBtn.addEventListener('click', () => {
    const projectId = projectIdInput.value.trim();
    
    if (!projectId) {
        showApiStatus('Please enter a Project ID', 'error');
        return;
    }
    
    // Save to localStorage
    localStorage.setItem('projectId', projectId);
    savedProjectId = projectId;
    
    showApiStatus('✓ Project ID saved for IBM Watsonx', 'success');
});

// Model change handler
aiModel.addEventListener('change', () => {
    selectedModel = aiModel.value;
    localStorage.setItem('aiModel', selectedModel);
    
    // Show/hide project ID field for Watsonx
    projectIdRow.style.display = selectedModel === 'watsonx' ? 'flex' : 'none';
    
    if (savedApiKey) {
        showApiStatus(`Switched to ${getModelName(selectedModel)}`, 'info');
    }
    
    // Show reminder for Watsonx project ID
    if (selectedModel === 'watsonx' && !savedProjectId) {
        showApiStatus('IBM Watsonx requires both API key and Project ID', 'info');
    }
});

// Show API status message
function showApiStatus(message, type) {
    apiStatus.textContent = message;
    apiStatus.className = `api-status ${type}`;
    apiStatus.style.display = 'block';
    
    if (type === 'success') {
        setTimeout(() => {
            apiStatus.style.display = 'none';
        }, 3000);
    }
}

// Get model display name
function getModelName(model) {
    const names = {
        'openai': 'OpenAI GPT-4',
        'claude': 'Anthropic Claude',
        'gemini': 'Google Gemini',
        'watsonx': 'IBM Watsonx.ai'
    };
    return names[model] || model;
}

// Tab functionality
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        
        // Remove active class from all tabs and panes
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(pane => pane.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding pane
        btn.classList.add('active');
        document.getElementById(`${tabName}Tab`).classList.add('active');
    });
});

// Load example code
loadExampleBtn.addEventListener('click', async () => {
    const language = languageSelect.value;
    try {
        const response = await fetch(`/examples/${language}`);
        const data = await response.json();
        codeInput.value = data.code;
    } catch (error) {
        console.error('Error loading example:', error);
        alert('Failed to load example code');
    }
});

// Refactor button click handler
refactorBtn.addEventListener('click', async () => {
    const code = codeInput.value.trim();
    const language = languageSelect.value;
    
    if (!code) {
        alert('Please enter some code to refactor');
        return;
    }
    
    // Check AI mode requirements
    if (aiEnabled && !savedApiKey) {
        showApiStatus('Please enter and save your API key first', 'error');
        return;
    }
    
    // Check Watsonx-specific requirements
    if (aiEnabled && selectedModel === 'watsonx' && !savedProjectId) {
        showApiStatus('IBM Watsonx requires a Project ID. Please enter and save it.', 'error');
        return;
    }
    
    // Show loading state
    refactorBtn.disabled = true;
    refactorBtn.querySelector('.btn-text').style.display = 'none';
    refactorBtn.querySelector('.loader').style.display = 'inline-block';
    
    try {
        const endpoint = aiEnabled ? '/refactor-ai' : '/refactor';
        const requestBody = {
            code,
            language
        };
        
        // Add AI-specific parameters
        if (aiEnabled) {
            requestBody.aiModel = selectedModel;
            requestBody.apiKey = savedApiKey;
            
            // Add project ID for Watsonx
            if (selectedModel === 'watsonx') {
                requestBody.projectId = savedProjectId;
            }
        }
        
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Refactoring failed');
        }
        
        const result = await response.json();
        displayResults(result, language);
        
    } catch (error) {
        console.error('Error:', error);
        alert(`Failed to refactor code: ${error.message}`);
    } finally {
        // Hide loading state
        refactorBtn.disabled = false;
        refactorBtn.querySelector('.btn-text').style.display = 'inline';
        refactorBtn.querySelector('.loader').style.display = 'none';
    }
});

// Display refactoring results
function displayResults(result, language) {
    // Show output section
    outputSection.style.display = 'block';
    
    // Display code smells first
    displayCodeSmells(result.code_smells);
    
    // Update refactored code with syntax highlighting
    refactoredCode.textContent = result.refactored_code;
    refactoredCode.className = `language-${language}`;
    Prism.highlightElement(refactoredCode);
    
    // Display improvements
    improvementsList.innerHTML = '';
    result.improvements.forEach(improvement => {
        const item = document.createElement('div');
        item.className = 'improvement-item';
        item.innerHTML = `
            <h4>✅ ${improvement.title}</h4>
            <p>${improvement.description}</p>
        `;
        improvementsList.appendChild(item);
    });
    
    // Display performance notes
    performanceList.innerHTML = '';
    result.performance_notes.forEach(note => {
        const item = document.createElement('div');
        item.className = 'performance-item';
        item.innerHTML = `
            <h4>⚡ ${note.title}</h4>
            <p>${note.description}</p>
        `;
        performanceList.appendChild(item);
    });
    
    // Display explanation
    explanationContent.innerHTML = `
        <h3>🔍 What Changed?</h3>
        <p>${result.explanation.summary}</p>
        <h3>📚 Key Improvements:</h3>
        <ul>
            ${result.explanation.details.map(detail => `<li>${detail}</li>`).join('')}
        </ul>
    `;
    
    // Update metrics
    linesChanged.textContent = result.metrics.lines_changed;
    issuesFixed.textContent = result.metrics.issues_fixed;
    codeQuality.textContent = result.metrics.quality_score;
    
    // Scroll to results
    outputSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Display code smells
function displayCodeSmells(codeSmells) {
    const { summary, categorized, smells } = codeSmells;
    
    // Display summary statistics
    smellsSummary.innerHTML = `
        <div class="smell-stat critical">
            <span class="smell-stat-count">${summary.critical}</span>
            <span class="smell-stat-label">Critical</span>
        </div>
        <div class="smell-stat high">
            <span class="smell-stat-count">${summary.high}</span>
            <span class="smell-stat-label">High</span>
        </div>
        <div class="smell-stat medium">
            <span class="smell-stat-count">${summary.medium}</span>
            <span class="smell-stat-label">Medium</span>
        </div>
        <div class="smell-stat low">
            <span class="smell-stat-count">${summary.low}</span>
            <span class="smell-stat-label">Low</span>
        </div>
    `;
    
    // Display individual smells
    smellsList.innerHTML = '';
    
    if (smells.length === 0) {
        smellsList.innerHTML = `
            <div class="no-smells">
                <div class="no-smells-icon">✨</div>
                <div class="no-smells-title">Clean Code!</div>
                <div class="no-smells-message">No code smells detected. Your code follows best practices!</div>
            </div>
        `;
        return;
    }
    
    // Group and display smells by severity
    ['critical', 'high', 'medium', 'low'].forEach(severity => {
        if (categorized[severity].length > 0) {
            categorized[severity].forEach(smell => {
                const smellItem = document.createElement('div');
                smellItem.className = `smell-item ${severity}`;
                smellItem.innerHTML = `
                    <div class="smell-header">
                        <div class="smell-title">
                            <span class="smell-icon">${getSmellIcon(smell.type)}</span>
                            <span>${smell.title}</span>
                        </div>
                        <span class="smell-badge ${severity}">${severity}</span>
                    </div>
                    <div class="smell-description">${smell.description}</div>
                    <div class="smell-location">📍 Line ${smell.line}</div>
                    <div class="smell-suggestion">${smell.suggestion}</div>
                `;
                smellsList.appendChild(smellItem);
            });
        }
    });
}

// Get icon for smell type
function getSmellIcon(type) {
    const icons = {
        long_method: '📏',
        duplicate_logic: '📋',
        inefficient_loop: '🔄',
        poor_naming: '🏷️',
        large_class: '📦',
        deep_nesting: '🪆',
        magic_number: '🔢',
        empty_catch: '🚫',
        unused_variable: '❌',
        complex_conditional: '🤔',
        goto_statement: '⚠️',
        redundant_code: '♻️'
    };
    return icons[type] || '⚠️';
}

// Copy refactored code to clipboard
copyBtn.addEventListener('click', async () => {
    const code = refactoredCode.textContent;
    
    try {
        await navigator.clipboard.writeText(code);
        
        // Show feedback
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '✓ Copied!';
        copyBtn.style.background = 'var(--success)';
        
        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.style.background = '';
        }, 2000);
    } catch (error) {
        console.error('Failed to copy:', error);
        alert('Failed to copy code to clipboard');
    }
});

// Auto-resize textarea
codeInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.max(400, this.scrollHeight) + 'px';
});

// Update code highlighting when language changes
languageSelect.addEventListener('change', () => {
    if (refactoredCode.textContent) {
        refactoredCode.className = `language-${languageSelect.value}`;
        Prism.highlightElement(refactoredCode);
    }
});

// Made with Bob
