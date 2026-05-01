# 🤖 Smart Refactor Assistant - Code Cleanup AI

An intelligent code refactoring tool powered by IBM Bob that analyzes, refactors, and improves your code quality with detailed explanations.

## 🎯 Features

- **Multi-Language Support**: Java and COBOL refactoring engines
- **Intelligent Analysis**: Detects code smells, anti-patterns, and best practice violations
- **Before/After Comparison**: Clear visualization of improvements
- **Detailed Explanations**: Understand why each change was made
- **Performance Insights**: Learn how refactoring improves code performance
- **Syntax Highlighting**: Beautiful code display with Prism.js
- **Example Code**: Pre-loaded samples for quick demos

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd smart-refactor-ai

# Install dependencies
npm install

# Start the server
npm start
```

The application will be available at `http://localhost:3000`

## 📖 How to Use

1. **Select Language**: Choose between Java or COBOL
2. **Load Example**: Click "Load Example" to see sample messy code
3. **Paste Your Code**: Or paste your own code in the input area
4. **Refactor**: Click "✨ Refactor Code" button
5. **Review Results**: Explore the tabs:
   - **Refactored Code**: See the cleaned-up version
   - **Improvements**: List of all fixes applied
   - **Performance**: Performance optimization notes
   - **Explanation**: Detailed breakdown of changes

## 🔧 Refactoring Rules

### Java Refactoring

#### Naming Conventions
- **Variables**: Converts `snake_case` to `camelCase`
- **Classes**: Ensures PascalCase (starts with uppercase)
- **Constants**: Converts to `UPPER_CASE`

**Example:**
```java
// Before
String user_name = "John";
class calculator { }

// After
String userName = "John";
class Calculator { }
```

#### Magic Numbers
Extracts hardcoded numbers to named constants for better maintainability.

**Example:**
```java
// Before
if (age > 18) { }

// After
private static final int LEGAL_AGE = 18;
if (age > LEGAL_AGE) { }
```

#### Conditional Simplification
- Removes redundant boolean comparisons
- Suggests Optional for null safety

**Example:**
```java
// Before
if (isActive == true) { }

// After
if (isActive) { }
```

#### Loop Improvements
- Converts traditional for-loops to enhanced for-loops
- Suggests Stream API for collection operations

**Example:**
```java
// Before
for (int i = 0; i < items.length; i++) {
    process(items[i]);
}

// After
for (var item : items) {
    process(item);
}
```

#### Exception Handling
- Identifies empty catch blocks
- Suggests specific exception types over generic Exception

**Example:**
```java
// Before
try {
    // code
} catch (Exception e) { }

// After
try {
    // code
} catch (SpecificException e) {
    e.printStackTrace();
}
```

#### Documentation
Adds Javadoc comments to public methods lacking documentation.

### COBOL Refactoring

#### Structured Programming
Replaces `GO TO` statements with `PERFORM` for better code flow.

**Example:**
```cobol
* Before
GO TO CALC-PARA.

* After
PERFORM CALC-PARA.
```

#### PERFORM Modernization
- Suggests inline PERFORM over PERFORM THRU
- Recommends PERFORM UNTIL for simple loops

**Example:**
```cobol
* Before
PERFORM PARA-1 THRU PARA-5.

* After
PERFORM PARA-1.
```

#### Conditional Simplification
Converts deeply nested IF statements to EVALUATE for better readability.

**Example:**
```cobol
* Before
IF A > 5
    IF B > 10
        IF C > 15
            MOVE 'Y' TO FLAG
        END-IF
    END-IF
END-IF.

* After
EVALUATE TRUE
    WHEN A > 5 AND B > 10 AND C > 15
        MOVE 'Y' TO FLAG
END-EVALUATE.
```

#### Variable Naming
Suggests descriptive names for cryptic variables.

**Example:**
```cobol
* Before
01 WS-A PIC 9(5).
01 WS-C PIC 9(5).

* After (Suggested)
01 WS-AMOUNT PIC 9(5).
01 WS-COUNTER PIC 9(5).
```

#### Code Modularization
Identifies large paragraphs (>50 lines) and suggests breaking them down.

#### Redundancy Removal
- Removes redundant MOVE statements
- Identifies duplicate paragraph definitions

## 📊 Quality Metrics

The tool provides three key metrics:

1. **Lines Changed**: Number of lines modified during refactoring
2. **Issues Fixed**: Total number of code issues addressed
3. **Code Quality Score**: Letter grade (A+ to F) based on severity of issues

### Scoring System

- **High Severity Issues**: -10 to -15 points each
- **Medium Severity Issues**: -5 to -8 points each
- **Low Severity Issues**: -2 to -3 points each

**Grade Scale:**
- A+: Perfect code (no issues)
- A: 90-100 points
- B: 80-89 points
- C: 70-79 points
- D: 60-69 points
- F: Below 60 points

## 🏗️ Architecture

```
smart-refactor-ai/
├── app.js                      # Express server & routes
├── package.json                # Dependencies
├── public/                     # Static assets
│   ├── styles.css             # Dark theme styling
│   └── script.js              # Frontend logic
├── views/
│   └── index.ejs              # Main UI template
├── utils/                      # Core refactoring logic
│   ├── javaRefactor.js        # Java refactoring engine
│   ├── cobolRefactor.js       # COBOL refactoring engine
│   └── refactorService.js     # Service coordinator
└── examples/
    └── examples.js            # Sample code snippets
```

## 🎨 Technology Stack

- **Backend**: Node.js, Express.js
- **Templating**: EJS
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Syntax Highlighting**: Prism.js
- **Code Analysis**: Custom pattern matching & regex

## 🔮 Future Enhancements

- [ ] AI Integration (OpenAI/Claude/Gemini)
- [ ] More language support (Python, JavaScript, C++)
- [ ] Real-time code analysis
- [ ] Export refactored code as files
- [ ] Code diff visualization
- [ ] Refactoring history
- [ ] Custom rule configuration
- [ ] Team collaboration features

## 🤝 Contributing

This is a demo project for the IBM Watsonx Challenge. Contributions and suggestions are welcome!

## 📝 License

MIT License - Feel free to use this project for learning and development.

## 👨‍💻 Author

Built with ❤️ for IBM Watsonx Challenge

---

**Note**: This is a mock implementation using pattern-based refactoring. For production use, consider integrating with AI services like IBM Watsonx, OpenAI, or Anthropic Claude for more sophisticated code analysis.

## 🐛 Debugging & Logging

The application includes comprehensive logging to help debug issues:

### Log Levels

Set the `LOG_LEVEL` environment variable to control logging verbosity:

- **error**: Only critical errors
- **warn**: Warnings and errors
- **info**: General information (default)

## 🤖 AI-Powered Refactoring

The Smart Refactor Assistant now supports AI-powered refactoring using leading LLM providers!

### Supported AI Models

1. **OpenAI GPT-4** - Most powerful, excellent code understanding
2. **Anthropic Claude** - Great for complex refactoring tasks
3. **Google Gemini** - Fast and efficient

### How to Use AI Refactoring

1. **Toggle AI Mode**
   - Click the "🤖 Use AI Refactoring" toggle switch
   - The AI configuration panel will appear

2. **Select AI Model**
   - Choose from OpenAI, Claude, or Gemini
   - Each model has different strengths

3. **Enter API Key**
   - Get your API key from the provider:
     - OpenAI: https://platform.openai.com/api-keys
     - Anthropic: https://console.anthropic.com/
     - Google: https://makersuite.google.com/app/apikey
   - Enter the key in the password field
   - Click "💾 Save" to store it locally

4. **Refactor Code**
   - Paste your code as usual
   - Click "✨ Refactor Code"
   - AI will analyze and refactor your code

### AI vs Rule-Based Refactoring

| Feature | Rule-Based | AI-Powered |
|---------|-----------|------------|
| **Speed** | ⚡ Instant | 🕐 2-5 seconds |
| **Cost** | 💰 Free | 💳 API costs apply |
| **Accuracy** | ✅ Consistent | 🎯 Context-aware |
| **Languages** | Java, COBOL | Any language |
| **Customization** | ❌ Fixed rules | ✨ Adaptive |
| **Explanations** | 📝 Template-based | 💬 Natural language |

### API Key Security

- **Local Storage**: API keys are stored in your browser's localStorage
- **Not Sent to Server**: Keys go directly from browser to AI provider
- **Your Responsibility**: Keep your API keys secure
- **Clear Storage**: Clear browser data to remove saved keys

### Cost Considerations

AI refactoring uses API calls which incur costs:

- **OpenAI GPT-4**: ~$0.03-0.06 per refactoring
- **Claude**: ~$0.02-0.04 per refactoring  
- **Gemini**: Free tier available, then ~$0.01-0.02

**Tip**: Use rule-based refactoring for quick fixes, AI for complex code!

### Troubleshooting AI Mode

**"API key is required" error:**
- Make sure you've entered and saved your API key
- Check that the key is valid for the selected model

**"AI service error" message:**
- Verify your API key is correct
- Check you have credits/quota remaining
- Ensure you're using the right key for the selected model

**Slow response:**
- AI refactoring takes 2-5 seconds (normal)
- Complex code may take longer
- Check your internet connection

**Invalid JSON error:**
- The AI occasionally returns malformed responses
- Try again or switch to rule-based mode
- Report persistent issues

- **debug**: Detailed debugging information

### Running with Debug Logging

**Windows (PowerShell):**
```powershell
$env:LOG_LEVEL="debug"; npm start
```

**Windows (CMD):**
```cmd
set LOG_LEVEL=debug && npm start
```

**Linux/Mac:**
```bash
LOG_LEVEL=debug npm start
```

Or use the dev script:
```bash
npm run dev
```

### Log Output Examples

**INFO Level (Default):**
```
[2026-05-01T14:30:00.000Z] [INFO] Smart Refactor Assistant running on port 3000
[2026-05-01T14:30:05.123Z] [REQUEST] GET / [200]
[2026-05-01T14:30:10.456Z] [REFACTOR] Language: java, Code Length: 450 chars, Issues Found: 8
[2026-05-01T14:30:10.789Z] [SUCCESS] Refactoring completed in 333ms
```

**DEBUG Level:**
```
[2026-05-01T14:30:00.000Z] [DEBUG] Debug logging enabled
[2026-05-01T14:30:10.456Z] [DEBUG] Code length: 450 characters
[2026-05-01T14:30:10.567Z] [DEBUG] Starting Java refactoring
[2026-05-01T14:30:10.678Z] [DEBUG] Java metrics calculated
Data: {
  "issuesFixed": 8,
  "linesChanged": 12,
  "qualityScore": "B"
}
```

### What Gets Logged

- **HTTP Requests**: Method, path, and status code
- **Refactoring Operations**: Language, code size, issues found, duration
- **Errors**: Full error messages and stack traces
- **Performance**: Operation timing and metrics
- **Debug Info**: Detailed internal state (debug level only)

### Troubleshooting Common Issues

**Issue: Server won't start**
- Check if port 3000 is already in use
- Look for error logs in the console
- Verify all dependencies are installed: `npm install`

**Issue: Refactoring fails**
- Enable debug logging: `LOG_LEVEL=debug npm start`
- Check the console for detailed error messages
- Verify the code syntax is valid for the selected language

**Issue: No output displayed**
- Check browser console for JavaScript errors (F12)
- Verify the API endpoint is responding: Check Network tab
- Look for CORS or network errors in browser console
