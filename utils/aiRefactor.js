const logger = require('./logger');

class AIRefactor {
    constructor() {
        this.apiEndpoints = {
            openai: 'https://api.openai.com/v1/chat/completions',
            claude: 'https://api.anthropic.com/v1/messages',
            gemini: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash',
            watsonx: 'https://us-south.ml.cloud.ibm.com/ml/v1/text/generation?version=2023-05-29'
        };
    }

    async refactor(code, language, model, apiKey, projectId = null) {
        logger.info(`AI refactoring with ${model} for ${language}`);
        
        try {
            switch (model) {
                case 'openai':
                    return await this.refactorWithOpenAI(code, language, apiKey);
                case 'claude':
                    return await this.refactorWithClaude(code, language, apiKey);
                case 'gemini':
                    return await this.refactorWithGemini(code, language, apiKey);
                case 'watsonx':
                    return await this.refactorWithWatsonx(code, language, apiKey, projectId);
                default:
                    throw new Error(`Unsupported AI model: ${model}`);
            }
        } catch (error) {
            logger.error(`AI refactoring failed with ${model}`, error);
            throw error;
        }
    }

    async refactorWithOpenAI(code, language, apiKey) {
        logger.debug('Using OpenAI GPT-4 for refactoring');
        
        // Validate API key format
        if (!apiKey || apiKey.trim().length === 0) {
            throw new Error('OpenAI API key is required. Please enter your API key.');
        }
        
        if (!apiKey.startsWith('sk-')) {
            logger.warn('OpenAI API key should start with "sk-"');
        }
        
        const prompt = this.buildPrompt(code, language);
        
        let response;
        try {
            response = await fetch(this.apiEndpoints.openai, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-4',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an expert code refactoring assistant. Analyze code, identify issues, and provide refactored versions with detailed explanations.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.3,
                    max_tokens: 2000
                })
            });
        } catch (error) {
            logger.error('Network error connecting to OpenAI', error);
            throw new Error(`Cannot connect to OpenAI API. Please check:\n1. Your internet connection\n2. API key is valid\n3. Firewall/VPN settings\n\nError: ${error.message}`);
        }

        if (!response.ok) {
            let errorMessage = 'OpenAI API request failed';
            try {
                const error = await response.json();
                errorMessage = error.error?.message || errorMessage;
                logger.error('OpenAI API error response', error);
            } catch (e) {
                errorMessage = `OpenAI API error (${response.status}): ${response.statusText}`;
            }
            throw new Error(errorMessage);
        }

        let data;
        try {
            data = await response.json();
        } catch (e) {
            logger.error('Failed to parse OpenAI response as JSON', e);
            throw new Error('OpenAI returned invalid JSON response. Please try again.');
        }
        
        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
            logger.error('Unexpected OpenAI response structure', data);
            throw new Error('OpenAI returned unexpected response format');
        }
        
        return this.parseAIResponse(data.choices[0].message.content, language);
    }

    async refactorWithClaude(code, language, apiKey) {
        logger.debug('Using Anthropic Claude for refactoring');
        
        // Validate API key format
        if (!apiKey || apiKey.trim().length === 0) {
            throw new Error('Claude API key is required. Please enter your API key.');
        }
        
        if (!apiKey.startsWith('sk-ant-')) {
            logger.warn('Claude API key should start with "sk-ant-"');
        }
        
        const prompt = this.buildPrompt(code, language);
        
        let response;
        try {
            response = await fetch(this.apiEndpoints.claude, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: 'claude-3-sonnet-20240229',
                    max_tokens: 2000,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ]
                })
            });
        } catch (error) {
            logger.error('Network error connecting to Claude', error);
            throw new Error(`Cannot connect to Claude API. Please check:\n1. Your internet connection\n2. API key is valid\n3. Firewall/VPN settings\n\nError: ${error.message}`);
        }

        if (!response.ok) {
            let errorMessage = 'Claude API request failed';
            try {
                const error = await response.json();
                errorMessage = error.error?.message || errorMessage;
                logger.error('Claude API error response', error);
            } catch (e) {
                errorMessage = `Claude API error (${response.status}): ${response.statusText}`;
            }
            throw new Error(errorMessage);
        }

        let data;
        try {
            data = await response.json();
        } catch (e) {
            logger.error('Failed to parse Claude response as JSON', e);
            throw new Error('Claude returned invalid JSON response. Please try again.');
        }
        
        if (!data.content || !data.content[0] || !data.content[0].text) {
            logger.error('Unexpected Claude response structure', data);
            throw new Error('Claude returned unexpected response format');
        }
        
        return this.parseAIResponse(data.content[0].text, language);
    }

    async refactorWithGemini(code, language, apiKey) {
        logger.debug('Using Google Gemini for refactoring');
        
        // Validate API key format
        if (!apiKey || apiKey.trim().length === 0) {
            throw new Error('Gemini API key is required. Please enter your API key.');
        }
        
        if (!apiKey.startsWith('AIza')) {
            logger.warn('Gemini API key should start with "AIza"');
            throw new Error('Invalid Gemini API key format. Key should start with "AIza". Please check your API key.');
        }
        
        const prompt = this.buildPrompt(code, language);
        const url = `${this.apiEndpoints.gemini}:generateContent?key=${apiKey}`;
        
        logger.debug(`Gemini API URL: ${url.replace(apiKey, 'HIDDEN')}`);
        
        let response;
        try {
            response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.3,
                        maxOutputTokens: 2000
                    }
                })
            });
        } catch (error) {
            logger.error('Network error connecting to Gemini', error);
            throw new Error(`Cannot connect to Gemini API. Please check:\n1. Your internet connection is active\n2. API key is valid and starts with "AIza"\n3. Gemini API is available in your region\n4. Firewall/VPN is not blocking Google APIs\n\nError: ${error.message}`);
        }

        if (!response.ok) {
            let errorMessage = 'Gemini API request failed';
            try {
                const error = await response.json();
                errorMessage = error.error?.message || errorMessage;
                logger.error('Gemini API error response', error);
                
                // Provide specific guidance based on error
                if (response.status === 400) {
                    errorMessage += '\n\nTip: Check if your API key is correct and has Gemini API enabled.';
                } else if (response.status === 403) {
                    errorMessage += '\n\nTip: API key may be invalid or Gemini API is not enabled for your project.';
                } else if (response.status === 429) {
                    errorMessage += '\n\nTip: Rate limit exceeded. Please wait a moment and try again.';
                }
            } catch (e) {
                const text = await response.text();
                logger.error('Gemini error response text', text);
                errorMessage = `Gemini API error (${response.status}): ${text.substring(0, 200)}`;
            }
            throw new Error(errorMessage);
        }

        let data;
        try {
            data = await response.json();
        } catch (e) {
            const text = await response.text();
            logger.error('Failed to parse Gemini response as JSON', text.substring(0, 500));
            throw new Error('Gemini returned invalid JSON response. Please check your API key and try again.');
        }

        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            logger.error('Unexpected Gemini response structure', data);
            throw new Error('Gemini returned unexpected response format');
        }

        return this.parseAIResponse(data.candidates[0].content.parts[0].text, language);
    }

    async refactorWithWatsonx(code, language, apiKey, projectId) {
        logger.debug('Using IBM Watsonx.ai for refactoring');
        
        // Validate API key and project ID
        if (!apiKey || apiKey.trim().length === 0) {
            throw new Error('IBM Watsonx API key is required. Please enter your API key.');
        }
        
        if (!projectId || projectId.trim().length === 0) {
            throw new Error('IBM Watsonx Project ID is required. Please enter your project ID.');
        }
        
        const prompt = this.buildPrompt(code, language);
        
        // First, get IAM token
        let iamToken;
        try {
            const tokenResponse = await fetch('https://iam.cloud.ibm.com/identity/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Accept': 'application/json'
                },
                body: `grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=${apiKey}`
            });
            
            if (!tokenResponse.ok) {
                throw new Error(`Failed to get IAM token (${tokenResponse.status})`);
            }
            
            const tokenData = await tokenResponse.json();
            iamToken = tokenData.access_token;
            logger.debug('Successfully obtained IAM token');
        } catch (error) {
            logger.error('Failed to authenticate with IBM Cloud', error);
            throw new Error(`IBM Watsonx authentication failed. Please check your API key.\n\nError: ${error.message}`);
        }
        
        // Now make the generation request
        let response;
        try {
            response = await fetch(this.apiEndpoints.watsonx, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${iamToken}`
                },
                body: JSON.stringify({
                    input: prompt,
                    parameters: {
                        decoding_method: 'greedy',
                        max_new_tokens: 2000,
                        min_new_tokens: 0,
                        stop_sequences: [],
                        repetition_penalty: 1.0
                    },
                    model_id: 'ibm/granite-13b-chat-v2',
                    project_id: projectId
                })
            });
        } catch (error) {
            logger.error('Network error connecting to Watsonx', error);
            throw new Error(`Cannot connect to IBM Watsonx API. Please check:\n1. Your internet connection\n2. API key and Project ID are valid\n3. Watsonx.ai service is provisioned\n4. Firewall/VPN settings\n\nError: ${error.message}`);
        }

        if (!response.ok) {
            let errorMessage = 'IBM Watsonx API request failed';
            try {
                const error = await response.json();
                errorMessage = error.error || error.message || errorMessage;
                logger.error('Watsonx API error response', error);
                
                // Provide specific guidance based on error
                if (response.status === 401) {
                    errorMessage += '\n\nTip: API key is invalid or expired. Generate a new API key from IBM Cloud.';
                } else if (response.status === 403) {
                    errorMessage += '\n\nTip: Check if Watsonx.ai service is enabled and Project ID is correct.';
                } else if (response.status === 404) {
                    errorMessage += '\n\nTip: Project ID not found. Verify your project ID in Watsonx.ai console.';
                }
            } catch (e) {
                const text = await response.text();
                logger.error('Watsonx error response text', text);
                errorMessage = `IBM Watsonx API error (${response.status}): ${text.substring(0, 200)}`;
            }
            throw new Error(errorMessage);
        }

        let data;
        try {
            data = await response.json();
        } catch (e) {
            logger.error('Failed to parse Watsonx response as JSON', e);
            throw new Error('IBM Watsonx returned invalid JSON response. Please try again.');
        }

        if (!data.results || !data.results[0] || !data.results[0].generated_text) {
            logger.error('Unexpected Watsonx response structure', data);
            throw new Error('IBM Watsonx returned unexpected response format');
        }

        return this.parseAIResponse(data.results[0].generated_text, language);
    }

    buildPrompt(code, language) {
        return `Analyze and refactor the following ${language.toUpperCase()} code. Provide your response in this exact JSON format:

{
  "refactored_code": "the refactored code here",
  "improvements": [
    {"title": "improvement name", "description": "what was improved"}
  ],
  "performance_notes": [
    {"title": "performance aspect", "description": "how it improves performance"}
  ],
  "explanation": {
    "summary": "brief summary of changes",
    "details": ["detail 1", "detail 2"]
  },
  "metrics": {
    "lines_changed": number,
    "issues_fixed": number,
    "quality_score": "A-F"
  }
}

Code to refactor:
\`\`\`${language}
${code}
\`\`\`

Focus on:
1. Code readability and maintainability
2. Best practices for ${language}
3. Performance optimizations
4. Removing code smells
5. Proper naming conventions
6. Error handling improvements

Provide only the JSON response, no additional text.`;
    }

    parseAIResponse(responseText, language) {
        logger.debug('Parsing AI response');
        
        try {
            // Extract JSON from response (handle markdown code blocks)
            let jsonText = responseText.trim();
            
            // Remove markdown code blocks if present
            if (jsonText.startsWith('```')) {
                jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            }
            
            const parsed = JSON.parse(jsonText);
            
            // Validate required fields
            if (!parsed.refactored_code) {
                throw new Error('Missing refactored_code in AI response');
            }
            
            // Ensure all required fields exist with defaults
            return {
                refactored_code: parsed.refactored_code,
                improvements: parsed.improvements || [],
                performance_notes: parsed.performance_notes || [],
                explanation: parsed.explanation || {
                    summary: 'Code refactored using AI',
                    details: []
                },
                metrics: parsed.metrics || {
                    lines_changed: 0,
                    issues_fixed: 0,
                    quality_score: 'B'
                },
                ai_powered: true,
                model_used: language
            };
        } catch (error) {
            logger.error('Failed to parse AI response', error);
            logger.debug('Raw response:', responseText);
            throw new Error('Failed to parse AI response. The AI may have returned invalid JSON.');
        }
    }
}

module.exports = AIRefactor;

// Made with Bob
