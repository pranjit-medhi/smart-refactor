class CobolRefactor {
    constructor() {
        this.issues = [];
        this.changes = [];
    }

    refactor(code) {
        this.issues = [];
        this.changes = [];
        let refactoredCode = code;

        // Apply COBOL-specific refactoring rules
        refactoredCode = this.modernizePerformStatements(refactoredCode);
        refactoredCode = this.simplifyNestedIfs(refactoredCode);
        refactoredCode = this.replaceGoTo(refactoredCode);
        refactoredCode = this.improveVariableNames(refactoredCode);
        refactoredCode = this.modularizeParagraphs(refactoredCode);
        refactoredCode = this.removeRedundantCode(refactoredCode);
        refactoredCode = this.addStructuredComments(refactoredCode);
        refactoredCode = this.formatCode(refactoredCode);

        return {
            code: refactoredCode,
            issues: this.issues,
            changes: this.changes
        };
    }

    modernizePerformStatements(code) {
        let refactored = code;

        // Replace PERFORM THRU with inline PERFORM
        const performThruPattern = /PERFORM\s+(\w+)\s+THRU\s+(\w+)/gi;
        const matches = [...code.matchAll(performThruPattern)];
        
        if (matches.length > 0) {
            this.issues.push({
                type: 'perform',
                message: `Found ${matches.length} PERFORM THRU statement(s) - consider inline PERFORM`,
                severity: 'medium'
            });
            this.changes.push('Suggested modernizing PERFORM THRU statements');
        }

        // Suggest PERFORM UNTIL instead of PERFORM VARYING for simple loops
        const performVaryingPattern = /PERFORM\s+VARYING\s+(\w+)\s+FROM\s+(\d+)\s+BY\s+1\s+UNTIL\s+\1\s*>\s*(\w+)/gi;
        refactored = refactored.replace(performVaryingPattern, (match, var1, start, end) => {
            this.issues.push({
                type: 'perform',
                message: 'PERFORM VARYING can be simplified',
                severity: 'low'
            });
            this.changes.push('Simplified PERFORM VARYING statement');
            return `PERFORM UNTIL ${var1} > ${end}`;
        });

        return refactored;
    }

    simplifyNestedIfs(code) {
        let refactored = code;

        // Count nested IF levels
        const lines = code.split('\n');
        let maxNesting = 0;
        let currentNesting = 0;
        let nestedIfLocations = [];

        lines.forEach((line, index) => {
            if (line.trim().startsWith('IF ')) {
                currentNesting++;
                if (currentNesting > maxNesting) {
                    maxNesting = currentNesting;
                    if (currentNesting > 3) {
                        nestedIfLocations.push(index + 1);
                    }
                }
            } else if (line.trim().startsWith('END-IF')) {
                currentNesting--;
            }
        });

        if (maxNesting > 3) {
            this.issues.push({
                type: 'complexity',
                message: `Deep nesting detected (${maxNesting} levels) - consider EVALUATE or separate paragraphs`,
                severity: 'high'
            });
            this.changes.push('Suggested using EVALUATE for complex conditionals');
        }

        // Convert simple nested IFs to EVALUATE where possible
        const nestedIfPattern = /IF\s+(\w+)\s*=\s*'([^']+)'\s+IF\s+(\w+)\s*=\s*'([^']+)'/gi;
        if (nestedIfPattern.test(code)) {
            this.issues.push({
                type: 'conditional',
                message: 'Nested IF statements can be converted to EVALUATE',
                severity: 'medium'
            });
            this.changes.push('Suggested EVALUATE statement for better readability');
        }

        return refactored;
    }

    replaceGoTo(code) {
        let refactored = code;

        // Find GO TO statements
        const goToPattern = /GO\s+TO\s+(\w+)/gi;
        const goToMatches = [...code.matchAll(goToPattern)];

        if (goToMatches.length > 0) {
            this.issues.push({
                type: 'goto',
                message: `Found ${goToMatches.length} GO TO statement(s) - use structured programming`,
                severity: 'high'
            });

            goToMatches.forEach(match => {
                const target = match[1];
                this.changes.push(`Replace GO TO ${target} with PERFORM ${target}`);
            });

            // Replace GO TO with PERFORM
            refactored = refactored.replace(goToPattern, (match, target) => {
                return `PERFORM ${target}`;
            });
        }

        return refactored;
    }

    improveVariableNames(code) {
        let refactored = code;

        // Identify cryptic variable names (single letter or very short)
        const crypticVarPattern = /\b([A-Z]|[A-Z]{2})\b(?=\s*PIC)/gi;
        const crypticVars = [...code.matchAll(crypticVarPattern)];

        if (crypticVars.length > 0) {
            this.issues.push({
                type: 'naming',
                message: `Found ${crypticVars.length} cryptic variable name(s)`,
                severity: 'medium'
            });
            this.changes.push('Suggested descriptive variable names');
        }

        // Suggest meaningful names for common patterns
        const commonReplacements = {
            'WS-A': 'WS-AMOUNT',
            'WS-C': 'WS-COUNTER',
            'WS-D': 'WS-DATE',
            'WS-F': 'WS-FLAG',
            'WS-I': 'WS-INDEX',
            'WS-N': 'WS-NAME',
            'WS-T': 'WS-TOTAL',
            'WS-X': 'WS-TEMP'
        };

        Object.entries(commonReplacements).forEach(([old, suggested]) => {
            if (code.includes(old)) {
                this.issues.push({
                    type: 'naming',
                    message: `Variable '${old}' should be renamed to '${suggested}'`,
                    severity: 'low'
                });
            }
        });

        return refactored;
    }

    modularizeParagraphs(code) {
        let refactored = code;

        // Count lines in paragraphs
        const paragraphPattern = /^(\s*)([A-Z][A-Z0-9-]+)\.\s*$/gm;
        const paragraphs = [...code.matchAll(paragraphPattern)];
        
        let currentParagraph = null;
        let paragraphLines = 0;
        const lines = code.split('\n');

        lines.forEach(line => {
            const match = line.match(/^(\s*)([A-Z][A-Z0-9-]+)\.\s*$/);
            if (match) {
                if (currentParagraph && paragraphLines > 50) {
                    this.issues.push({
                        type: 'modularity',
                        message: `Paragraph '${currentParagraph}' is too long (${paragraphLines} lines)`,
                        severity: 'medium'
                    });
                    this.changes.push(`Suggested breaking down '${currentParagraph}' into smaller paragraphs`);
                }
                currentParagraph = match[2];
                paragraphLines = 0;
            } else if (line.trim()) {
                paragraphLines++;
            }
        });

        return refactored;
    }

    removeRedundantCode(code) {
        let refactored = code;

        // Find MOVE statements that move a variable to itself
        const redundantMovePattern = /MOVE\s+(\w+)\s+TO\s+\1/gi;
        const redundantMoves = [...code.matchAll(redundantMovePattern)];

        if (redundantMoves.length > 0) {
            this.issues.push({
                type: 'redundancy',
                message: `Found ${redundantMoves.length} redundant MOVE statement(s)`,
                severity: 'low'
            });
            
            refactored = refactored.replace(redundantMovePattern, (match, var1) => {
                this.changes.push(`Removed redundant MOVE ${var1} TO ${var1}`);
                return `* Removed redundant: ${match}`;
            });
        }

        // Find duplicate paragraph definitions
        const paragraphNames = [];
        const duplicates = [];
        const paragraphPattern = /^(\s*)([A-Z][A-Z0-9-]+)\.\s*$/gm;
        
        let match;
        while ((match = paragraphPattern.exec(code)) !== null) {
            const name = match[2];
            if (paragraphNames.includes(name)) {
                duplicates.push(name);
            } else {
                paragraphNames.push(name);
            }
        }

        if (duplicates.length > 0) {
            this.issues.push({
                type: 'redundancy',
                message: `Found ${duplicates.length} duplicate paragraph name(s)`,
                severity: 'high'
            });
            this.changes.push('Identified duplicate paragraph definitions');
        }

        return refactored;
    }

    addStructuredComments(code) {
        let refactored = code;

        // Add section headers for major divisions
        const divisionPattern = /(IDENTIFICATION DIVISION|ENVIRONMENT DIVISION|DATA DIVISION|PROCEDURE DIVISION)/gi;
        
        refactored = refactored.replace(divisionPattern, (match) => {
            const stars = '*'.repeat(70);
            return `${stars}\n* ${match.toUpperCase()}\n${stars}\n${match}`;
        });

        // Check for paragraphs without comments
        const lines = refactored.split('\n');
        let lastWasComment = false;
        let paragraphsWithoutComments = 0;

        lines.forEach(line => {
            const isParagraph = /^(\s*)([A-Z][A-Z0-9-]+)\.\s*$/.test(line);
            const isComment = line.trim().startsWith('*');

            if (isParagraph && !lastWasComment) {
                paragraphsWithoutComments++;
            }

            lastWasComment = isComment;
        });

        if (paragraphsWithoutComments > 0) {
            this.issues.push({
                type: 'documentation',
                message: `${paragraphsWithoutComments} paragraph(s) lack documentation`,
                severity: 'low'
            });
            this.changes.push('Suggested adding comments to paragraphs');
        }

        return refactored;
    }

    formatCode(code) {
        let refactored = code;

        // Ensure consistent indentation for nested structures
        const lines = refactored.split('\n');
        let indentLevel = 0;
        const formattedLines = [];

        lines.forEach(line => {
            const trimmed = line.trim();
            
            // Decrease indent for END-IF, END-PERFORM, etc.
            if (trimmed.startsWith('END-')) {
                indentLevel = Math.max(0, indentLevel - 1);
            }

            // Add proper indentation
            if (trimmed && !trimmed.startsWith('*')) {
                const indent = '    '.repeat(indentLevel);
                formattedLines.push(indent + trimmed);
            } else {
                formattedLines.push(line);
            }

            // Increase indent for IF, PERFORM, etc.
            if (trimmed.startsWith('IF ') || 
                trimmed.startsWith('PERFORM ') || 
                trimmed.startsWith('EVALUATE')) {
                indentLevel++;
            }
        });

        return formattedLines.join('\n');
    }

    getMetrics(originalCode, refactoredCode) {
        const originalLines = originalCode.split('\n').filter(l => l.trim() && !l.trim().startsWith('*')).length;
        const refactoredLines = refactoredCode.split('\n').filter(l => l.trim() && !l.trim().startsWith('*')).length;
        
        return {
            lines_changed: Math.abs(originalLines - refactoredLines),
            issues_fixed: this.issues.length,
            quality_score: this.calculateQualityScore()
        };
    }

    calculateQualityScore() {
        const highSeverity = this.issues.filter(i => i.severity === 'high').length;
        const mediumSeverity = this.issues.filter(i => i.severity === 'medium').length;
        const lowSeverity = this.issues.filter(i => i.severity === 'low').length;
        
        const totalIssues = highSeverity + mediumSeverity + lowSeverity;
        if (totalIssues === 0) return 'A+';
        
        const score = 100 - (highSeverity * 15 + mediumSeverity * 8 + lowSeverity * 3);
        
        if (score >= 90) return 'A';
        if (score >= 80) return 'B';
        if (score >= 70) return 'C';
        if (score >= 60) return 'D';
        return 'F';
    }
}

module.exports = CobolRefactor;

// Made with Bob
