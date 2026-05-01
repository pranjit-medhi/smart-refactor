const chalk = require('chalk');

class Logger {
    constructor() {
        this.logLevel = process.env.LOG_LEVEL || 'info';
        this.levels = {
            error: 0,
            warn: 1,
            info: 2,
            debug: 3
        };
    }

    formatTimestamp() {
        return new Date().toISOString();
    }

    shouldLog(level) {
        return this.levels[level] <= this.levels[this.logLevel];
    }

    error(message, error = null) {
        if (this.shouldLog('error')) {
            console.error(chalk.red(`[${this.formatTimestamp()}] [ERROR]`), message);
            if (error) {
                console.error(chalk.red('Stack:'), error.stack || error);
            }
        }
    }

    warn(message, data = null) {
        if (this.shouldLog('warn')) {
            console.warn(chalk.yellow(`[${this.formatTimestamp()}] [WARN]`), message);
            if (data) {
                console.warn(chalk.yellow('Data:'), data);
            }
        }
    }

    info(message, data = null) {
        if (this.shouldLog('info')) {
            console.log(chalk.blue(`[${this.formatTimestamp()}] [INFO]`), message);
            if (data) {
                console.log(chalk.blue('Data:'), data);
            }
        }
    }

    debug(message, data = null) {
        if (this.shouldLog('debug')) {
            console.log(chalk.gray(`[${this.formatTimestamp()}] [DEBUG]`), message);
            if (data) {
                console.log(chalk.gray('Data:'), JSON.stringify(data, null, 2));
            }
        }
    }

    success(message, data = null) {
        if (this.shouldLog('info')) {
            console.log(chalk.green(`[${this.formatTimestamp()}] [SUCCESS]`), message);
            if (data) {
                console.log(chalk.green('Data:'), data);
            }
        }
    }

    request(method, path, statusCode = null) {
        if (this.shouldLog('info')) {
            const statusColor = statusCode >= 400 ? chalk.red : statusCode >= 300 ? chalk.yellow : chalk.green;
            const status = statusCode ? statusColor(`[${statusCode}]`) : '';
            console.log(chalk.cyan(`[${this.formatTimestamp()}] [REQUEST]`), chalk.bold(method), path, status);
        }
    }

    refactor(language, codeLength, issuesFound) {
        if (this.shouldLog('info')) {
            console.log(
                chalk.magenta(`[${this.formatTimestamp()}] [REFACTOR]`),
                `Language: ${language}, Code Length: ${codeLength} chars, Issues Found: ${issuesFound}`
            );
        }
    }
}

// Fallback logger without colors if chalk is not available
class SimpleLogger {
    constructor() {
        this.logLevel = process.env.LOG_LEVEL || 'info';
        this.levels = {
            error: 0,
            warn: 1,
            info: 2,
            debug: 3
        };
    }

    formatTimestamp() {
        return new Date().toISOString();
    }

    shouldLog(level) {
        return this.levels[level] <= this.levels[this.logLevel];
    }

    error(message, error = null) {
        if (this.shouldLog('error')) {
            console.error(`[${this.formatTimestamp()}] [ERROR]`, message);
            if (error) {
                console.error('Stack:', error.stack || error);
            }
        }
    }

    warn(message, data = null) {
        if (this.shouldLog('warn')) {
            console.warn(`[${this.formatTimestamp()}] [WARN]`, message);
            if (data) {
                console.warn('Data:', data);
            }
        }
    }

    info(message, data = null) {
        if (this.shouldLog('info')) {
            console.log(`[${this.formatTimestamp()}] [INFO]`, message);
            if (data) {
                console.log('Data:', data);
            }
        }
    }

    debug(message, data = null) {
        if (this.shouldLog('debug')) {
            console.log(`[${this.formatTimestamp()}] [DEBUG]`, message);
            if (data) {
                console.log('Data:', JSON.stringify(data, null, 2));
            }
        }
    }

    success(message, data = null) {
        if (this.shouldLog('info')) {
            console.log(`[${this.formatTimestamp()}] [SUCCESS]`, message);
            if (data) {
                console.log('Data:', data);
            }
        }
    }

    request(method, path, statusCode = null) {
        if (this.shouldLog('info')) {
            const status = statusCode ? `[${statusCode}]` : '';
            console.log(`[${this.formatTimestamp()}] [REQUEST]`, method, path, status);
        }
    }

    refactor(language, codeLength, issuesFound) {
        if (this.shouldLog('info')) {
            console.log(
                `[${this.formatTimestamp()}] [REFACTOR]`,
                `Language: ${language}, Code Length: ${codeLength} chars, Issues Found: ${issuesFound}`
            );
        }
    }
}

// Try to use colored logger, fallback to simple logger
let logger;
try {
    require.resolve('chalk');
    logger = new Logger();
} catch (e) {
    logger = new SimpleLogger();
}

module.exports = logger;

// Made with Bob
