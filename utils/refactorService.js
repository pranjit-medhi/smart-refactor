const JavaRefactor = require('./javaRefactor');
const CobolRefactor = require('./cobolRefactor');
const CodeSmellDetector = require('./codeSmellDetector');
const logger = require('./logger');

class RefactorService {
    constructor() {
        this.javaRefactor = new JavaRefactor();
        this.cobolRefactor = new CobolRefactor();
        this.smellDetector = new CodeSmellDetector();
        logger.info('RefactorService initialized with Code Smell Detector');
    }

    async refactor(code, language) {
        try {
            logger.debug(`Refactoring ${language} code`, { codeLength: code.length });
            
            // Detect code smells first
            logger.info('Running code smell detection');
            const smellAnalysis = this.smellDetector.detect(code, language);
            logger.info(`Code smell analysis complete: ${smellAnalysis.summary.total} smells found`);
            
            let result;
            
            switch (language.toLowerCase()) {
                case 'java':
                    logger.info('Using Java refactoring engine');
                    result = this.refactorJava(code);
                    break;
                case 'cobol':
                    logger.info('Using COBOL refactoring engine');
                    result = this.refactorCobol(code);
                    break;
                default:
                    logger.error(`Unsupported language: ${language}`);
                    throw new Error(`Unsupported language: ${language}`);
            }

            // Add code smell analysis to result
            result.code_smells = smellAnalysis;

            logger.debug('Refactoring completed successfully', {
                improvements: result.improvements.length,
                performanceNotes: result.performance_notes.length,
                codeSmells: smellAnalysis.summary.total
            });

            return result;
        } catch (error) {
            logger.error('Refactoring error in service', error);
            throw error;
        }
    }

    refactorJava(code) {
        logger.debug('Starting Java refactoring');
        const refactorResult = this.javaRefactor.refactor(code);
        logger.info(`Java refactoring found ${refactorResult.issues.length} issues`);
        
        const metrics = this.javaRefactor.getMetrics(code, refactorResult.code);
        logger.debug('Java metrics calculated', metrics);

        return {
            refactored_code: refactorResult.code,
            improvements: this.formatImprovements(refactorResult.issues, refactorResult.changes),
            performance_notes: this.extractPerformanceNotes(refactorResult.issues, 'java'),
            explanation: this.generateExplanation(refactorResult.issues, refactorResult.changes, 'java'),
            metrics: metrics
        };
    }

    refactorCobol(code) {
        logger.debug('Starting COBOL refactoring');
        const refactorResult = this.cobolRefactor.refactor(code);
        logger.info(`COBOL refactoring found ${refactorResult.issues.length} issues`);
        
        const metrics = this.cobolRefactor.getMetrics(code, refactorResult.code);
        logger.debug('COBOL metrics calculated', metrics);

        return {
            refactored_code: refactorResult.code,
            improvements: this.formatImprovements(refactorResult.issues, refactorResult.changes),
            performance_notes: this.extractPerformanceNotes(refactorResult.issues, 'cobol'),
            explanation: this.generateExplanation(refactorResult.issues, refactorResult.changes, 'cobol'),
            metrics: metrics
        };
    }

    formatImprovements(issues, changes) {
        const improvements = [];
        const issuesByType = this.groupByType(issues);

        Object.entries(issuesByType).forEach(([type, typeIssues]) => {
            const title = this.getImprovementTitle(type);
            const description = this.getImprovementDescription(type, typeIssues);
            
            improvements.push({
                title: title,
                description: description,
                count: typeIssues.length,
                severity: this.getHighestSeverity(typeIssues)
            });
        });

        return improvements;
    }

    extractPerformanceNotes(issues, language) {
        const performanceNotes = [];

        // Language-specific performance suggestions
        if (language === 'java') {
            const loopIssues = issues.filter(i => i.type === 'loop');
            if (loopIssues.length > 0) {
                performanceNotes.push({
                    title: 'Loop Optimization',
                    description: 'Enhanced for-loops and Stream API can improve code readability and potentially performance through better JVM optimization.'
                });
            }

            const streamIssues = issues.filter(i => i.type === 'stream');
            if (streamIssues.length > 0) {
                performanceNotes.push({
                    title: 'Stream API Benefits',
                    description: 'Using Stream API enables parallel processing and lazy evaluation, which can significantly improve performance for large collections.'
                });
            }

            if (issues.some(i => i.type === 'magic_number')) {
                performanceNotes.push({
                    title: 'Constant Extraction',
                    description: 'Extracting magic numbers to constants improves maintainability and allows JVM to optimize constant values at compile time.'
                });
            }
        } else if (language === 'cobol') {
            const goToIssues = issues.filter(i => i.type === 'goto');
            if (goToIssues.length > 0) {
                performanceNotes.push({
                    title: 'Structured Programming',
                    description: 'Replacing GO TO with PERFORM statements improves code flow and enables better compiler optimization.'
                });
            }

            const performIssues = issues.filter(i => i.type === 'perform');
            if (performIssues.length > 0) {
                performanceNotes.push({
                    title: 'Modern PERFORM Statements',
                    description: 'Inline PERFORM and PERFORM UNTIL are more efficient than PERFORM THRU and easier for the compiler to optimize.'
                });
            }

            const complexityIssues = issues.filter(i => i.type === 'complexity');
            if (complexityIssues.length > 0) {
                performanceNotes.push({
                    title: 'Reduced Complexity',
                    description: 'Simplifying nested structures reduces execution overhead and improves code maintainability.'
                });
            }
        }

        // Add general performance note if no specific issues found
        if (performanceNotes.length === 0) {
            performanceNotes.push({
                title: 'Code Quality',
                description: 'The refactored code follows best practices which generally leads to better performance and maintainability.'
            });
        }

        return performanceNotes;
    }

    generateExplanation(issues, changes, language) {
        const summary = this.generateSummary(issues, changes, language);
        const details = this.generateDetails(issues, changes, language);

        return {
            summary: summary,
            details: details
        };
    }

    generateSummary(issues, changes, language) {
        const issueCount = issues.length;
        const changeCount = changes.length;
        const highSeverity = issues.filter(i => i.severity === 'high').length;

        if (issueCount === 0) {
            return `Your ${language.toUpperCase()} code is already well-written! No major issues were found.`;
        }

        let summary = `Analyzed your ${language.toUpperCase()} code and found ${issueCount} issue${issueCount > 1 ? 's' : ''} to address. `;
        
        if (highSeverity > 0) {
            summary += `${highSeverity} critical issue${highSeverity > 1 ? 's' : ''} were fixed. `;
        }

        summary += `Applied ${changeCount} improvement${changeCount > 1 ? 's' : ''} to enhance code quality, readability, and maintainability.`;

        return summary;
    }

    generateDetails(issues, changes, language) {
        const details = [];

        // Group issues by severity
        const highSeverity = issues.filter(i => i.severity === 'high');
        const mediumSeverity = issues.filter(i => i.severity === 'medium');
        const lowSeverity = issues.filter(i => i.severity === 'low');

        if (highSeverity.length > 0) {
            details.push(`Fixed ${highSeverity.length} critical issue(s) that could cause bugs or maintenance problems`);
        }

        if (mediumSeverity.length > 0) {
            details.push(`Addressed ${mediumSeverity.length} moderate issue(s) to improve code quality`);
        }

        if (lowSeverity.length > 0) {
            details.push(`Applied ${lowSeverity.length} minor improvement(s) for better code style`);
        }

        // Add language-specific insights
        if (language === 'java') {
            if (issues.some(i => i.type === 'naming')) {
                details.push('Standardized naming conventions following Java best practices');
            }
            if (issues.some(i => i.type === 'exception')) {
                details.push('Improved exception handling for better error management');
            }
            if (issues.some(i => i.type === 'documentation')) {
                details.push('Added Javadoc comments for better code documentation');
            }
        } else if (language === 'cobol') {
            if (issues.some(i => i.type === 'goto')) {
                details.push('Modernized control flow by replacing GO TO with structured programming');
            }
            if (issues.some(i => i.type === 'modularity')) {
                details.push('Suggested breaking down large paragraphs for better maintainability');
            }
            if (issues.some(i => i.type === 'naming')) {
                details.push('Recommended descriptive variable names for better code clarity');
            }
        }

        return details;
    }

    groupByType(issues) {
        return issues.reduce((acc, issue) => {
            if (!acc[issue.type]) {
                acc[issue.type] = [];
            }
            acc[issue.type].push(issue);
            return acc;
        }, {});
    }

    getImprovementTitle(type) {
        const titles = {
            naming: 'Naming Conventions',
            imports: 'Import Optimization',
            magic_number: 'Magic Numbers Extracted',
            conditional: 'Conditional Simplification',
            loop: 'Loop Improvements',
            exception: 'Exception Handling',
            documentation: 'Documentation Added',
            perform: 'PERFORM Statement Modernization',
            goto: 'Structured Programming',
            complexity: 'Complexity Reduction',
            modularity: 'Code Modularization',
            redundancy: 'Redundant Code Removal',
            null_check: 'Null Safety',
            stream: 'Stream API Suggestion'
        };

        return titles[type] || 'Code Improvement';
    }

    getImprovementDescription(type, issues) {
        const count = issues.length;
        const descriptions = {
            naming: `Fixed ${count} naming convention issue(s) to follow language standards`,
            imports: `Removed ${count} unused import(s) to clean up the code`,
            magic_number: `Extracted ${count} magic number(s) to named constants for better maintainability`,
            conditional: `Simplified ${count} conditional expression(s) for better readability`,
            loop: `Improved ${count} loop(s) with modern constructs`,
            exception: `Enhanced ${count} exception handling block(s)`,
            documentation: `Added documentation to ${count} method(s)/paragraph(s)`,
            perform: `Modernized ${count} PERFORM statement(s)`,
            goto: `Replaced ${count} GO TO statement(s) with structured alternatives`,
            complexity: `Reduced complexity in ${count} section(s)`,
            modularity: `Identified ${count} section(s) that could be modularized`,
            redundancy: `Removed ${count} redundant code section(s)`,
            null_check: `Suggested null-safe alternatives for ${count} check(s)`,
            stream: `Suggested Stream API usage for ${count} collection operation(s)`
        };

        return descriptions[type] || `Improved ${count} code section(s)`;
    }

    getHighestSeverity(issues) {
        if (issues.some(i => i.severity === 'high')) return 'high';
        if (issues.some(i => i.severity === 'medium')) return 'medium';
        return 'low';
    }
}

module.exports = RefactorService;

// Made with Bob
