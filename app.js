const express = require("express");
const RefactorService = require("./utils/refactorService");
const AIRefactor = require("./utils/aiRefactor");
const CodeSmellDetector = require("./utils/codeSmellDetector");
const examples = require("./examples/examples");
const logger = require("./utils/logger");

const app = express();
const refactorService = new RefactorService();
const aiRefactor = new AIRefactor();
const smellDetector = new CodeSmellDetector();

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logger.request(req.method, req.path);
  
  // Log response status
  const originalSend = res.send;
  res.send = function(data) {
    logger.request(req.method, req.path, res.statusCode);
    originalSend.call(this, data);
  };
  
  next();
});

// Main route
app.get("/", (req, res) => {
  logger.info("Serving main page");
  res.render("index");
});

// Get example code for a language
app.get("/examples/:language", (req, res) => {
  const { language } = req.params;
  logger.info(`Fetching example for language: ${language}`);
  
  if (examples[language]) {
    logger.success(`Example found for ${language}`);
    res.json({ code: examples[language] });
  } else {
    logger.warn(`Example not found for language: ${language}`);
    res.status(404).json({ error: "Example not found for this language" });
  }
});

// Refactor code endpoint (rule-based)
app.post("/refactor", async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { code, language } = req.body;
    
    logger.info(`Refactor request received for ${language}`);
    logger.debug(`Code length: ${code?.length || 0} characters`);

    // Validate input
    if (!code || !code.trim()) {
      logger.warn("Refactor request failed: No code provided");
      return res.status(400).json({ error: "Code is required" });
    }

    if (!language) {
      logger.warn("Refactor request failed: No language specified");
      return res.status(400).json({ error: "Language is required" });
    }

    logger.info(`Starting refactoring process for ${language}`);
    
    // Perform refactoring
    const result = await refactorService.refactor(code, language);
    
    const duration = Date.now() - startTime;
    logger.refactor(language, code.length, result.metrics.issues_fixed);
    logger.success(`Refactoring completed in ${duration}ms`);
    logger.debug("Refactoring result", {
      issuesFixed: result.metrics.issues_fixed,
      linesChanged: result.metrics.lines_changed,
      qualityScore: result.metrics.quality_score
    });

    res.json(result);
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`Refactoring failed after ${duration}ms`, error);
    res.status(500).json({
      error: "Failed to refactor code",
      message: error.message
    });
  }
});

// AI-powered refactor code endpoint
app.post("/refactor-ai", async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { code, language, aiModel, apiKey } = req.body;
    
    logger.info(`AI refactor request received for ${language} using ${aiModel}`);
    logger.debug(`Code length: ${code?.length || 0} characters`);

    // Validate input
    if (!code || !code.trim()) {
      logger.warn("AI refactor request failed: No code provided");
      return res.status(400).json({ error: "Code is required" });
    }

    if (!language) {
      logger.warn("AI refactor request failed: No language specified");
      return res.status(400).json({ error: "Language is required" });
    }

    if (!aiModel) {
      logger.warn("AI refactor request failed: No AI model specified");
      return res.status(400).json({ error: "AI model is required" });
    }

    if (!apiKey) {
      logger.warn("AI refactor request failed: No API key provided");
      return res.status(400).json({ error: "API key is required" });
    }

    logger.info(`Starting AI refactoring with ${aiModel}`);
    
    // Detect code smells first
    logger.info('Running code smell detection');
    const smellAnalysis = smellDetector.detect(code, language);
    logger.info(`Code smell analysis complete: ${smellAnalysis.summary.total} smells found`);
    
    // Perform AI refactoring (pass projectId for Watsonx)
    const aiResult = await aiRefactor.refactor(code, language, aiModel, apiKey, projectId);
    
    // Add code smell analysis to result
    aiResult.code_smells = smellAnalysis;
    
    const duration = Date.now() - startTime;
    logger.success(`AI refactoring completed in ${duration}ms using ${aiModel}`);
    logger.debug("AI refactoring result", {
      issuesFixed: aiResult.metrics?.issues_fixed || 0,
      linesChanged: aiResult.metrics?.lines_changed || 0,
      qualityScore: aiResult.metrics?.quality_score || 'N/A',
      codeSmells: smellAnalysis.summary.total
    });

    res.json(aiResult);
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`AI refactoring failed after ${duration}ms`, error);
    
    // Provide user-friendly error messages
    let errorMessage = error.message;
    if (error.message.includes('API')) {
      errorMessage = `AI service error: ${error.message}. Please check your API key and try again.`;
    }
    
    res.status(500).json({ 
      error: "Failed to refactor code with AI",
      message: errorMessage
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error("Unhandled error in request", err);
  res.status(500).json({
    error: "Internal server error",
    message: err.message
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.success(`Smart Refactor Assistant running on port ${PORT}`);
  logger.info(`Open http://localhost:${PORT} in your browser`);
  logger.info(`Log level: ${process.env.LOG_LEVEL || 'info'}`);
  logger.debug("Debug logging enabled");
});

// Made with Bob
