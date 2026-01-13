import * as vscode from 'vscode';

export class ConfigManager {
  private readonly configSection = 'autoGitWorkflow';

  getConfig(): vscode.WorkspaceConfiguration {
    return vscode.workspace.getConfiguration(this.configSection);
  }

  isEnabled(): boolean {
    return this.getConfig().get<boolean>('enabled', false);
  }

  async setEnabled(value: boolean): Promise<void> {
    await this.getConfig().update('enabled', value, vscode.ConfigurationTarget.Workspace);
  }

  isAutoCommitEnabled(): boolean {
    return this.getConfig().get<boolean>('autoCommit', false);
  }

  async setAutoCommit(value: boolean): Promise<void> {
    await this.getConfig().update('autoCommit', value, vscode.ConfigurationTarget.Workspace);
  }

  isAutoPushEnabled(): boolean {
    return this.getConfig().get<boolean>('autoPush', false);
  }

  async setAutoPush(value: boolean): Promise<void> {
    await this.getConfig().update('autoPush', value, vscode.ConfigurationTarget.Workspace);
  }

  getDebounceDelay(): number {
    return this.getConfig().get<number>('debounceDelay', 5000);
  }

  getExcludePatterns(): string[] {
    return this.getConfig().get<string[]>('excludePatterns', [
      'node_modules/**',
      '.git/**',
      'dist/**',
      'build/**',
      '.DS_Store',
    ]);
  }

  getIncludePatterns(): string[] {
    return this.getConfig().get<string[]>('includePatterns', [
      'src/**',
      'lib/**',
      '*.js',
      '*.ts',
      '*.json',
      '*.md',
    ]);
  }

  getMinChangeThreshold(): number {
    return this.getConfig().get<number>('minChangeThreshold', 1);
  }

  isUsingAI(): boolean {
    return this.getConfig().get<boolean>('useAI', false);
  }

  getOpenAIApiKey(): string | undefined {
    return this.getConfig().get<string>('openaiApiKey') || undefined;
  }

  getCommitMessageTemplate(): string {
    return this.getConfig().get<string>('commitMessageTemplate', '{type}: {description}');
  }

  requiresApproval(): boolean {
    return this.getConfig().get<boolean>('requireApproval', true);
  }

  getMaxCommitsPerHour(): number {
    return this.getConfig().get<number>('maxCommitsPerHour', 20);
  }

  getLogLevel(): 'debug' | 'info' | 'warn' | 'error' {
    return this.getConfig().get<'debug' | 'info' | 'warn' | 'error'>('logLevel', 'info');
  }

  isDryRun(): boolean {
    return this.getConfig().get<boolean>('dryRun', false);
  }

  validateConfig(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    const debounce = this.getDebounceDelay();
    if (debounce < 1000) {
      errors.push('Debounce delay must be at least 1000ms');
    }

    const minThreshold = this.getMinChangeThreshold();
    if (minThreshold < 1) {
      errors.push('Min change threshold must be at least 1');
    }

    const maxCommits = this.getMaxCommitsPerHour();
    if (maxCommits < 1) {
      errors.push('Max commits per hour must be at least 1');
    }

    if (this.isUsingAI()) {
      const apiKey = this.getOpenAIApiKey();
      if (!apiKey) {
        errors.push('OpenAI API key is required when AI is enabled');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
