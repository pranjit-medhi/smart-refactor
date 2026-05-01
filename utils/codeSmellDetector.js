const logger = require('./logger');

class CodeSmellDetector {
    constructor() {
        this.smells = [];
    }

    detect(code, language) {
        logger.info(`Detecting code smells for ${language}`);
        this.smells = [];

        switch (language.toLowerCase()) {
            case 'java':
                this.detectJavaSmells(code);
                break;
            case 'cobol':
                this.detectCobolSmells(code);
                break;
            default:
                logger.warn(`No smell detection for language: ${language}`);
        }

        logger.info(`Found ${this.smells.length} code smell(s)`);
        return this.categorizeSmells();
    }

    detectJavaSmells(code) {
        this.detectLongMethods(code, 'java');
        this.detectDuplicateLogic(code);
        this.detectInefficientLoops(code);
        this.detectPoorNaming(code, 'java');
        this.detectLargeClasses(code);
        this.detectDeepNesting(code);
        this.detectMagicNumbers(code);
        this.detectEmptyCatchBlocks(code);
        this.detectUnusedVariables(code);
        this.detectComplexConditionals(code);
    }

    detectCobolSmells(code) {
        this.detectLongMethods(code, 'cobol');
        this.detectGoToStatements(code);
        this.detectDeepNesting(code);
        this.detectPoorNaming(code, 'cobol');
        this.detectLargeParagraphs(code);
        this.detectRedundantCode(code);
        this.detectComplexConditionals(code);
    }

    // Universal Detectors

    detectLongMethods(code, language) {
        const lines = code.split('\n');
        let currentMethod = null;
        let methodStart = 0;
        let braceCount = 0;

        if (language === 'java') {
            lines.forEach((line, index) => {
                const methodMatch = line.match(/(?:public|private|protected)?\s*(?:static)?\s*\w+\s+(\w+)\s*\([^)]*\)\s*{?/);
                
                if (methodMatch && !currentMethod) {
                    currentMethod = methodMatch[1];
                    methodStart = index;
                    braceCount = (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
                } else if (currentMethod) {
                    braceCount += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
                    
                    if (braceCount === 0) {
                        const methodLength = index - methodStart;
                        if (methodLength > 30) {
                            this.addSmell({
                                type: 'long_method',
                                severity: methodLength > 50 ? 'critical' : 'high',
                                title: 'Long Method',
                                description: `Method '${currentMethod}' is ${methodLength} lines long. Consider breaking it into smaller methods.`,
                                line: methodStart + 1,
                                suggestion: 'Extract logical blocks into separate methods with descriptive names'
                            });
                        }
                        currentMethod = null;
                    }
                }
            });
        } else if (language === 'cobol') {
            let paragraphName = null;
            let paragraphStart = 0;

            lines.forEach((line, index) => {
                const paraMatch = line.match(/^\s*([A-Z][A-Z0-9-]+)\.\s*$/);
                
                if (paraMatch) {
                    if (paragraphName) {
                        const paraLength = index - paragraphStart;
                        if (paraLength > 40) {
                            this.addSmell({
                                type: 'long_method',
                                severity: paraLength > 60 ? 'critical' : 'high',
                                title: 'Long Paragraph',
                                description: `Paragraph '${paragraphName}' is ${paraLength} lines long. Consider modularizing.`,
                                line: paragraphStart + 1,
                                suggestion: 'Break down into smaller, focused paragraphs'
                            });
                        }
                    }
                    paragraphName = paraMatch[1];
                    paragraphStart = index;
                }
            });
        }
    }

    detectDuplicateLogic(code) {
        const lines = code.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//'));
        const lineGroups = new Map();

        // Look for repeated sequences of 3+ lines
        for (let i = 0; i < lines.length - 2; i++) {
            const sequence = lines.slice(i, i + 3).join('|');
            if (!lineGroups.has(sequence)) {
                lineGroups.set(sequence, []);
            }
            lineGroups.get(sequence).push(i);
        }

        lineGroups.forEach((occurrences, sequence) => {
            if (occurrences.length > 1) {
                this.addSmell({
                    type: 'duplicate_logic',
                    severity: 'medium',
                    title: 'Duplicate Code',
                    description: `Found ${occurrences.length} instances of similar code blocks. Consider extracting to a method.`,
                    line: occurrences[0] + 1,
                    suggestion: 'Extract common logic into a reusable method or function'
                });
            }
        });
    }

    detectInefficientLoops(code) {
        const lines = code.split('\n');
        
        lines.forEach((line, index) => {
            // Nested loops
            if (line.includes('for') && code.substring(code.indexOf(line)).match(/for[^{]*{[^}]*for/)) {
                this.addSmell({
                    type: 'inefficient_loop',
                    severity: 'high',
                    title: 'Nested Loops',
                    description: 'Nested loops detected. This can lead to O(n²) or worse complexity.',
                    line: index + 1,
                    suggestion: 'Consider using hash maps, sets, or optimized algorithms'
                });
            }

            // ArrayList in loop condition
            if (line.match(/for.*\.size\(\)|\.length/)) {
                this.addSmell({
                    type: 'inefficient_loop',
                    severity: 'low',
                    title: 'Loop Optimization',
                    description: 'Calling size()/length in loop condition. Cache the value before the loop.',
                    line: index + 1,
                    suggestion: 'Store collection size in a variable before the loop'
                });
            }

            // String concatenation in loop
            if ((line.includes('for') || line.includes('while')) && 
                code.substring(code.indexOf(line), code.indexOf(line) + 200).includes('+=') &&
                code.substring(code.indexOf(line), code.indexOf(line) + 200).match(/String|string/)) {
                this.addSmell({
                    type: 'inefficient_loop',
                    severity: 'medium',
                    title: 'String Concatenation in Loop',
                    description: 'String concatenation in loop is inefficient. Use StringBuilder.',
                    line: index + 1,
                    suggestion: 'Use StringBuilder for string concatenation in loops'
                });
            }
        });
    }

    detectPoorNaming(code, language) {
        const lines = code.split('\n');
        
        lines.forEach((line, index) => {
            // Single letter variables (except loop counters)
            if (!line.includes('for') && !line.includes('PERFORM')) {
                const singleLetterVars = line.match(/\b([a-z])\s*=/gi);
                if (singleLetterVars) {
                    this.addSmell({
                        type: 'poor_naming',
                        severity: 'medium',
                        title: 'Poor Variable Naming',
                        description: 'Single-letter variable names reduce code readability.',
                        line: index + 1,
                        suggestion: 'Use descriptive variable names that explain their purpose'
                    });
                }
            }

            // Cryptic abbreviations
            if (language === 'cobol') {
                const crypticVars = line.match(/\bWS-[A-Z]\b/g);
                if (crypticVars) {
                    this.addSmell({
                        type: 'poor_naming',
                        severity: 'low',
                        title: 'Cryptic Variable Names',
                        description: 'Variable names like WS-A, WS-C are not descriptive.',
                        line: index + 1,
                        suggestion: 'Use meaningful names like WS-AMOUNT, WS-COUNTER'
                    });
                }
            }

            // Non-descriptive names
            const nonDescriptive = line.match(/\b(temp|tmp|data|value|item|thing|stuff)\d*\b/gi);
            if (nonDescriptive) {
                this.addSmell({
                    type: 'poor_naming',
                    severity: 'low',
                    title: 'Non-Descriptive Names',
                    description: 'Generic names like "temp", "data" don\'t convey meaning.',
                    line: index + 1,
                    suggestion: 'Choose names that describe what the variable represents'
                });
            }
        });
    }

    detectLargeClasses(code) {
        const lines = code.split('\n').filter(l => l.trim() && !l.trim().startsWith('//'));
        const classMatch = code.match(/class\s+\w+/);
        
        if (classMatch && lines.length > 200) {
            this.addSmell({
                type: 'large_class',
                severity: 'high',
                title: 'Large Class',
                description: `Class has ${lines.length} lines. Consider splitting into smaller, focused classes.`,
                line: 1,
                suggestion: 'Apply Single Responsibility Principle - one class, one purpose'
            });
        }
    }

    detectDeepNesting(code) {
        const lines = code.split('\n');
        let maxNesting = 0;
        let currentNesting = 0;
        let deepNestLine = 0;

        lines.forEach((line, index) => {
            const opens = (line.match(/{|IF\s|PERFORM\s/gi) || []).length;
            const closes = (line.match(/}|END-IF|END-PERFORM/gi) || []).length;
            
            currentNesting += opens - closes;
            
            if (currentNesting > maxNesting) {
                maxNesting = currentNesting;
                deepNestLine = index + 1;
            }
        });

        if (maxNesting > 4) {
            this.addSmell({
                type: 'deep_nesting',
                severity: 'high',
                title: 'Deep Nesting',
                description: `Code has ${maxNesting} levels of nesting. This reduces readability.`,
                line: deepNestLine,
                suggestion: 'Extract nested logic into separate methods or use early returns'
            });
        }
    }

    detectMagicNumbers(code) {
        const lines = code.split('\n');
        const magicNumbers = new Set();

        lines.forEach((line, index) => {
            // Find numbers that aren't 0, 1, -1
            const numbers = line.match(/\b(\d{2,})\b/g);
            if (numbers) {
                numbers.forEach(num => {
                    if (!magicNumbers.has(num)) {
                        magicNumbers.add(num);
                        this.addSmell({
                            type: 'magic_number',
                            severity: 'low',
                            title: 'Magic Number',
                            description: `Hardcoded number '${num}' should be a named constant.`,
                            line: index + 1,
                            suggestion: 'Extract to a well-named constant'
                        });
                    }
                });
            }
        });
    }

    detectEmptyCatchBlocks(code) {
        const emptyCatchPattern = /catch\s*\([^)]+\)\s*{\s*}/g;
        let match;

        while ((match = emptyCatchPattern.exec(code)) !== null) {
            const lineNumber = code.substring(0, match.index).split('\n').length;
            this.addSmell({
                type: 'empty_catch',
                severity: 'critical',
                title: 'Empty Catch Block',
                description: 'Empty catch block swallows exceptions silently.',
                line: lineNumber,
                suggestion: 'Add proper error handling or at least log the exception'
            });
        }
    }

    detectUnusedVariables(code) {
        const lines = code.split('\n');
        const declaredVars = new Map();

        lines.forEach((line, index) => {
            // Java variable declarations
            const javaDecl = line.match(/(?:int|String|boolean|double|float|long)\s+(\w+)\s*=/);
            if (javaDecl) {
                declaredVars.set(javaDecl[1], { line: index + 1, used: false });
            }
        });

        // Check usage
        declaredVars.forEach((info, varName) => {
            const usagePattern = new RegExp(`\\b${varName}\\b`, 'g');
            const matches = code.match(usagePattern);
            if (matches && matches.length <= 1) { // Only declaration, no usage
                this.addSmell({
                    type: 'unused_variable',
                    severity: 'low',
                    title: 'Unused Variable',
                    description: `Variable '${varName}' is declared but never used.`,
                    line: info.line,
                    suggestion: 'Remove unused variables to reduce clutter'
                });
            }
        });
    }

    detectComplexConditionals(code) {
        const lines = code.split('\n');

        lines.forEach((line, index) => {
            const andOrCount = (line.match(/&&|\|\||AND|OR/gi) || []).length;
            
            if (andOrCount >= 3) {
                this.addSmell({
                    type: 'complex_conditional',
                    severity: 'medium',
                    title: 'Complex Conditional',
                    description: 'Conditional has multiple logical operators. Hard to understand.',
                    line: index + 1,
                    suggestion: 'Extract to well-named boolean variables or methods'
                });
            }
        });
    }

    detectGoToStatements(code) {
        const lines = code.split('\n');

        lines.forEach((line, index) => {
            if (line.match(/GO\s+TO/i)) {
                this.addSmell({
                    type: 'goto_statement',
                    severity: 'critical',
                    title: 'GO TO Statement',
                    description: 'GO TO statements make code flow hard to follow.',
                    line: index + 1,
                    suggestion: 'Replace with PERFORM for structured programming'
                });
            }
        });
    }

    detectLargeParagraphs(code) {
        // Already handled in detectLongMethods for COBOL
    }

    detectRedundantCode(code) {
        const lines = code.split('\n');

        lines.forEach((line, index) => {
            // Redundant MOVE
            const moveMatch = line.match(/MOVE\s+(\w+)\s+TO\s+\1/i);
            if (moveMatch) {
                this.addSmell({
                    type: 'redundant_code',
                    severity: 'low',
                    title: 'Redundant Code',
                    description: 'Moving a variable to itself has no effect.',
                    line: index + 1,
                    suggestion: 'Remove redundant statements'
                });
            }
        });
    }

    addSmell(smell) {
        this.smells.push(smell);
        logger.debug(`Code smell detected: ${smell.title} at line ${smell.line}`);
    }

    categorizeSmells() {
        const categorized = {
            critical: [],
            high: [],
            medium: [],
            low: []
        };

        this.smells.forEach(smell => {
            categorized[smell.severity].push(smell);
        });

        return {
            smells: this.smells,
            categorized: categorized,
            summary: {
                total: this.smells.length,
                critical: categorized.critical.length,
                high: categorized.high.length,
                medium: categorized.medium.length,
                low: categorized.low.length
            }
        };
    }
}

module.exports = CodeSmellDetector;

// Made with Bob
