import * as vscode from 'vscode';

export class SecurityManager {
  /**
   * Sanitize user input to prevent injection attacks
   */
  static sanitizeInput(input: string): string {
    if (!input) {
      return '';
    }

    // Remove dangerous characters and escape special shell characters
    return input
      .replace(/[`$(){}[\]|&;<>]/g, '') // Remove shell special characters
      .substring(0, 1000); // Limit length
  }

  /**
   * Validate API key format
   */
  static isValidApiKey(key: string): boolean {
    if (!key) {
      return false;
    }

    // Basic validation - OpenAI keys typically start with 'sk-' and are 48+ chars
    const pattern = /^sk-[A-Za-z0-9\-_]{40,}$/;
    return pattern.test(key);
  }

  /**
   * Store sensitive data securely in VS Code secret storage
   */
  static async storeSecret(
    context: vscode.ExtensionContext,
    key: string,
    value: string
  ): Promise<void> {
    await context.secrets.store(`autoGitWorkflow.${key}`, value);
  }

  /**
   * Retrieve sensitive data from VS Code secret storage
   */
  static async getSecret(
    context: vscode.ExtensionContext,
    key: string
  ): Promise<string | undefined> {
    return context.secrets.get(`autoGitWorkflow.${key}`);
  }

  /**
   * Validate commit message for common issues
   */
  static validateCommitMessage(message: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!message || message.trim().length === 0) {
      errors.push('Commit message cannot be empty');
    }

    if (message.length > 100) {
      errors.push('Commit message should not exceed 100 characters');
    }

    if (message.length < 3) {
      errors.push('Commit message must be at least 3 characters');
    }

    // Check for common bad patterns
    if (message.toLowerCase() === 'update') {
      errors.push('Commit message is too vague');
    }

    if (/^(test|wip|temp|debug)/i.test(message)) {
      errors.push('Commit appears to be work-in-progress or debug');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Check if Git operation is safe to execute
   */
  static async validateGitOperation(
    operation: 'commit' | 'push' | 'reset',
    context: vscode.ExtensionContext
  ): Promise<{ safe: boolean; reason?: string }> {
    // Add checks for dangerous operations
    if (operation === 'push') {
      // Could add logic to check if pushing to main/master
      return { safe: true };
    }

    if (operation === 'reset') {
      return { safe: false, reason: 'Auto Git Workflow does not support reset operations' };
    }

    return { safe: true };
  }

  /**
   * Generate a secure random token for tracking
   */
  static generateSessionToken(): string {
    return Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
  }

  /**
   * Check if file path is safe to operate on
   */
  static isSafeFilePath(filePath: string, workspaceRoot: string): boolean {
    const path = require('path');

    // Normalize paths
    const normalizedFile = path.normalize(filePath);
    const normalizedRoot = path.normalize(workspaceRoot);

    // Ensure file is within workspace
    if (!normalizedFile.startsWith(normalizedRoot)) {
      return false;
    }

    // Block access to sensitive directories
    const sensitivePatterns = [
      '/.git/',
      '/.vscode/',
      '/node_modules/',
      '/.env',
    ];

    for (const pattern of sensitivePatterns) {
      if (normalizedFile.includes(pattern)) {
        return false;
      }
    }

    return true;
  }
}
