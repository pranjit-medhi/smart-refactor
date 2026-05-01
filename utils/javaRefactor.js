class JavaRefactor {
    constructor() {
        this.issues = [];
        this.changes = [];
    }

    refactor(code) {
        this.issues = [];
        this.changes = [];
        let refactoredCode = code;

        // Apply refactoring rules in order
        refactoredCode = this.fixNamingConventions(refactoredCode);
        refactoredCode = this.removeUnusedImports(refactoredCode);
        refactoredCode = this.extractMagicNumbers(refactoredCode);
        refactoredCode = this.simplifyConditionals(refactoredCode);
        refactoredCode = this.improveLoops(refactoredCode);
        refactoredCode = this.improveExceptionHandling(refactoredCode);
        refactoredCode = this.addJavadoc(refactoredCode);
        refactoredCode = this.formatCode(refactoredCode);

        return {
            code: refactoredCode,
            issues: this.issues,
            changes: this.changes
        };
    }

    fixNamingConventions(code) {
        let refactored = code;

        // Fix variable names (snake_case to camelCase)
        const variablePattern = /\b([a-z]+)_([a-z]+(?:_[a-z]+)*)\b/g;
        refactored = refactored.replace(variablePattern, (match, first, rest) => {
            const camelCase = first + rest.split('_').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join('');
            
            if (match !== camelCase) {
                this.issues.push({
                    type: 'naming',
                    message: `Variable '${match}' should use camelCase`,
                    severity: 'medium'
                });
                this.changes.push(`Renamed '${match}' to '${camelCase}'`);
            }
            return camelCase;
        });

        // Fix class names (should start with uppercase)
        const classPattern = /class\s+([a-z][a-zA-Z0-9]*)/g;
        refactored = refactored.replace(classPattern, (match, className) => {
            const properName = className.charAt(0).toUpperCase() + className.slice(1);
            if (className !== properName) {
                this.issues.push({
                    type: 'naming',
                    message: `Class name '${className}' should start with uppercase`,
                    severity: 'high'
                });
                this.changes.push(`Renamed class '${className}' to '${properName}'`);
                return `class ${properName}`;
            }
            return match;
        });

        // Fix constant names (should be UPPER_CASE)
        const constantPattern = /static\s+final\s+\w+\s+([a-z][a-zA-Z0-9]*)\s*=/g;
        refactored = refactored.replace(constantPattern, (match, constName) => {
            const upperName = constName.replace(/([A-Z])/g, '_$1').toUpperCase();
            if (constName !== upperName) {
                this.issues.push({
                    type: 'naming',
                    message: `Constant '${constName}' should be UPPER_CASE`,
                    severity: 'medium'
                });
                this.changes.push(`Renamed constant '${constName}' to '${upperName}'`);
                return match.replace(constName, upperName);
            }
            return match;
        });

        return refactored;
    }

    removeUnusedImports(code) {
        const lines = code.split('\n');
        const imports = [];
        const usedClasses = new Set();
        let refactored = [];

        // Collect imports and check usage
        lines.forEach(line => {
            const importMatch = line.match(/import\s+(?:static\s+)?([a-zA-Z0-9_.]+);/);
            if (importMatch) {
                const fullPath = importMatch[1];
                const className = fullPath.split('.').pop();
                imports.push({ line, className, fullPath });
            } else {
                refactored.push(line);
                // Check for class usage in this line
                imports.forEach(imp => {
                    if (line.includes(imp.className)) {
                        usedClasses.add(imp.className);
                    }
                });
            }
        });

        // Add only used imports
        const usedImports = imports.filter(imp => usedClasses.has(imp.className));
        const unusedCount = imports.length - usedImports.length;
        
        if (unusedCount > 0) {
            this.issues.push({
                type: 'imports',
                message: `Found ${unusedCount} unused import(s)`,
                severity: 'low'
            });
            this.changes.push(`Removed ${unusedCount} unused import(s)`);
        }

        // Reconstruct code with used imports at the top
        if (usedImports.length > 0) {
            refactored = [
                ...usedImports.map(imp => imp.line),
                '',
                ...refactored
            ];
        }

        return refactored.join('\n');
    }

    extractMagicNumbers(code) {
        let refactored = code;
        const magicNumbers = new Map();
        let constantCounter = 0;

        // Find magic numbers (excluding 0, 1, -1)
        const numberPattern = /\b(\d{2,})\b/g;
        const matches = [...code.matchAll(numberPattern)];
        
        matches.forEach(match => {
            const number = match[1];
            if (!magicNumbers.has(number)) {
                constantCounter++;
                const constantName = `CONSTANT_${constantCounter}`;
                magicNumbers.set(number, constantName);
                
                this.issues.push({
                    type: 'magic_number',
                    message: `Magic number ${number} should be extracted to a constant`,
                    severity: 'medium'
                });
            }
        });

        if (magicNumbers.size > 0) {
            // Add constants at the beginning of the class
            const constants = Array.from(magicNumbers.entries())
                .map(([num, name]) => `    private static final int ${name} = ${num};`)
                .join('\n');
            
            refactored = refactored.replace(
                /(class\s+\w+\s*{)/,
                `$1\n${constants}\n`
            );

            // Replace magic numbers with constants
            magicNumbers.forEach((constantName, number) => {
                const regex = new RegExp(`\\b${number}\\b`, 'g');
                refactored = refactored.replace(regex, constantName);
            });

            this.changes.push(`Extracted ${magicNumbers.size} magic number(s) to constants`);
        }

        return refactored;
    }

    simplifyConditionals(code) {
        let refactored = code;

        // Simplify if (condition == true) to if (condition)
        refactored = refactored.replace(/if\s*\(\s*(\w+)\s*==\s*true\s*\)/g, (match, var1) => {
            this.issues.push({
                type: 'conditional',
                message: 'Redundant boolean comparison',
                severity: 'low'
            });
            this.changes.push('Simplified boolean comparison');
            return `if (${var1})`;
        });

        // Simplify if (condition == false) to if (!condition)
        refactored = refactored.replace(/if\s*\(\s*(\w+)\s*==\s*false\s*\)/g, (match, var1) => {
            this.issues.push({
                type: 'conditional',
                message: 'Redundant boolean comparison',
                severity: 'low'
            });
            this.changes.push('Simplified boolean comparison');
            return `if (!${var1})`;
        });

        // Simplify if (x != null && x.method()) to Optional or null-safe
        const nullCheckPattern = /if\s*\(\s*(\w+)\s*!=\s*null\s*&&\s*\1\.(\w+)\(/g;
        if (nullCheckPattern.test(code)) {
            this.issues.push({
                type: 'null_check',
                message: 'Consider using Optional for null safety',
                severity: 'medium'
            });
            this.changes.push('Suggested Optional usage for null safety');
        }

        return refactored;
    }

    improveLoops(code) {
        let refactored = code;

        // Convert traditional for loops to enhanced for loops where applicable
        const forLoopPattern = /for\s*\(\s*int\s+(\w+)\s*=\s*0\s*;\s*\1\s*<\s*(\w+)\.length\s*;\s*\1\+\+\s*\)\s*{\s*([^}]*)\1\s*\]/g;
        
        refactored = refactored.replace(forLoopPattern, (match, index, array, body) => {
            if (!body.includes(index + ' ') && !body.includes(index + ')')) {
                this.issues.push({
                    type: 'loop',
                    message: 'Traditional for loop can be converted to enhanced for loop',
                    severity: 'low'
                });
                this.changes.push('Converted to enhanced for loop');
                
                const itemName = array.endsWith('s') ? array.slice(0, -1) : 'item';
                return `for (var ${itemName} : ${array}) {\n${body.replace(`${array}[${index}]`, itemName)}`;
            }
            return match;
        });

        // Suggest Stream API for collection operations
        if (code.includes('for (') && (code.includes('.add(') || code.includes('.put('))) {
            this.issues.push({
                type: 'stream',
                message: 'Consider using Stream API for collection operations',
                severity: 'low'
            });
            this.changes.push('Suggested Stream API usage');
        }

        return refactored;
    }

    improveExceptionHandling(code) {
        let refactored = code;

        // Check for empty catch blocks
        const emptyCatchPattern = /catch\s*\([^)]+\)\s*{\s*}/g;
        const emptyCatches = code.match(emptyCatchPattern);
        if (emptyCatches) {
            this.issues.push({
                type: 'exception',
                message: `Found ${emptyCatches.length} empty catch block(s)`,
                severity: 'high'
            });
            
            refactored = refactored.replace(emptyCatchPattern, (match) => {
                this.changes.push('Added logging to empty catch block');
                return match.replace('{', '{\n        // TODO: Add proper error handling\n        e.printStackTrace();');
            });
        }

        // Check for catching generic Exception
        if (code.includes('catch (Exception')) {
            this.issues.push({
                type: 'exception',
                message: 'Catching generic Exception - consider specific exceptions',
                severity: 'medium'
            });
            this.changes.push('Suggested using specific exception types');
        }

        return refactored;
    }

    addJavadoc(code) {
        let refactored = code;

        // Add Javadoc to public methods without documentation
        const methodPattern = /(\n\s*)(public\s+(?:static\s+)?(?:\w+(?:<[^>]+>)?)\s+(\w+)\s*\([^)]*\))/g;
        
        refactored = refactored.replace(methodPattern, (match, indent, methodSig, methodName) => {
            // Check if there's already a comment above
            const lines = refactored.split('\n');
            const methodIndex = refactored.indexOf(match);
            const beforeMethod = refactored.substring(0, methodIndex);
            
            if (!beforeMethod.endsWith('*/')) {
                this.issues.push({
                    type: 'documentation',
                    message: `Method '${methodName}' lacks Javadoc`,
                    severity: 'low'
                });
                this.changes.push(`Added Javadoc to method '${methodName}'`);
                
                return `${indent}/**\n${indent} * ${methodName} method\n${indent} * TODO: Add method description\n${indent} */\n${indent}${methodSig}`;
            }
            return match;
        });

        return refactored;
    }

    formatCode(code) {
        let refactored = code;

        // Ensure consistent spacing around operators
        refactored = refactored.replace(/(\w+)=(\w+)/g, '$1 = $2');
        refactored = refactored.replace(/(\w+)\+(\w+)/g, '$1 + $2');
        refactored = refactored.replace(/(\w+)-(\w+)/g, '$1 - $2');

        // Ensure space after commas
        refactored = refactored.replace(/,(\S)/g, ', $1');

        // Remove trailing whitespace
        refactored = refactored.split('\n').map(line => line.trimEnd()).join('\n');

        return refactored;
    }

    getMetrics(originalCode, refactoredCode) {
        const originalLines = originalCode.split('\n').filter(l => l.trim()).length;
        const refactoredLines = refactoredCode.split('\n').filter(l => l.trim()).length;
        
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
        
        const score = 100 - (highSeverity * 10 + mediumSeverity * 5 + lowSeverity * 2);
        
        if (score >= 90) return 'A';
        if (score >= 80) return 'B';
        if (score >= 70) return 'C';
        if (score >= 60) return 'D';
        return 'F';
    }
}

module.exports = JavaRefactor;

// Made with Bob
