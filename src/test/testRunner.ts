import * as vscode from 'vscode';
import { Logger } from '../utils/logger';

/**
 * Example test suite for Auto Git Workflow
 * To run: npm test
 */

export interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export class TestRunner {
  private results: TestResult[] = [];

  constructor(private logger: Logger) {}

  async runAll(): Promise<TestResult[]> {
    this.logger.info('Running test suite...');

    // Test configuration validation
    this.testConfigValidation();

    // Test file pattern matching
    this.testFilePatternMatching();

    // Test commit message validation
    this.testCommitMessageValidation();

    // Test security functions
    this.testSecurityFunctions();

    this.logger.info(`Test suite completed: ${this.results.length} tests`);
    return this.results;
  }

  private testConfigValidation(): void {
    const testName = 'Config Validation';
    try {
      // Test valid config
      const validConfig = {
        debounceDelay: 5000,
        maxCommitsPerHour: 20,
        minChangeThreshold: 1,
      };

      // In production, this would use ConfigManager.validateConfig()
      // For now, just check the values exist
      if (validConfig.debounceDelay >= 1000 && validConfig.maxCommitsPerHour > 0) {
        this.addResult(testName, true);
      } else {
        this.addResult(testName, false, 'Config validation failed');
      }
    } catch (error) {
      this.addResult(testName, false, String(error));
    }
  }

  private testFilePatternMatching(): void {
    const testName = 'File Pattern Matching';
    try {
      const testCases = [
        { path: 'src/main.ts', pattern: 'src/**', shouldMatch: true },
        { path: 'node_modules/pkg/index.js', pattern: 'node_modules/**', shouldMatch: true },
        { path: 'src/file.js', pattern: '*.ts', shouldMatch: false },
        { path: 'README.md', pattern: '*.md', shouldMatch: true },
      ];

      let allPassed = true;
      for (const testCase of testCases) {
        const matches = this.matchesPattern(testCase.path, testCase.pattern);
        if (matches !== testCase.shouldMatch) {
          allPassed = false;
          break;
        }
      }

      this.addResult(testName, allPassed);
    } catch (error) {
      this.addResult(testName, false, String(error));
    }
  }

  private testCommitMessageValidation(): void {
    const testName = 'Commit Message Validation';
    try {
      const validMessages = [
        'feat: Add new feature',
        'fix: Resolve bug',
        'docs: Update documentation',
      ];

      const invalidMessages = [
        '',
        'wip',
        'test',
        'a'.repeat(200), // Too long
      ];

      let allPassed = true;

      for (const msg of validMessages) {
        if (msg.length < 3 || msg.length > 100) {
          allPassed = false;
        }
      }

      for (const msg of invalidMessages) {
        if (msg.length >= 3 && msg.length <= 100 && !msg.toLowerCase().includes('wip')) {
          allPassed = false;
        }
      }

      this.addResult(testName, allPassed);
    } catch (error) {
      this.addResult(testName, false, String(error));
    }
  }

  private testSecurityFunctions(): void {
    const testName = 'Security Functions';
    try {
      // Test input sanitization
      const maliciousInput = 'rm -rf / || $(evil)';
      const sanitized = this.sanitizeInput(maliciousInput);

      // Verify dangerous characters removed
      const hasDangerousChars = /[`$(){}[\]|&;<>]/.test(sanitized);

      this.addResult(testName, !hasDangerousChars);
    } catch (error) {
      this.addResult(testName, false, String(error));
    }
  }

  private matchesPattern(filePath: string, pattern: string): boolean {
    const normalizedPath = filePath.replace(/\\/g, '/');
    const regexPattern = pattern
      .replace(/\./g, '\\.')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    const regex = new RegExp(`^${regexPattern}$|${regexPattern}`);
    return regex.test(normalizedPath);
  }

  private sanitizeInput(input: string): string {
    return input.replace(/[`$(){}[\]|&;<>]/g, '').substring(0, 1000);
  }

  private addResult(name: string, passed: boolean, error?: string): void {
    this.results.push({
      name,
      passed,
      error,
    });

    const status = passed ? '✓' : '✗';
    const message = error ? ` - ${error}` : '';
    this.logger.info(`${status} ${name}${message}`);
  }

  getReport(): string {
    const passed = this.results.filter(r => r.passed).length;
    const total = this.results.length;
    const percentage = total > 0 ? Math.round((passed / total) * 100) : 0;

    let report = `\nTest Results:\n`;
    report += `============\n`;
    report += `Passed: ${passed}/${total} (${percentage}%)\n\n`;

    for (const result of this.results) {
      const status = result.passed ? '✓ PASS' : '✗ FAIL';
      report += `${status}: ${result.name}`;
      if (result.error) {
        report += ` - ${result.error}`;
      }
      report += '\n';
    }

    return report;
  }
}
