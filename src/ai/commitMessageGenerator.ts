import * as vscode from 'vscode';
import * as path from 'path';
import { ConfigManager } from '../config/configManager';
import { Logger } from '../utils/logger';
import { GitManager } from '../git/gitManager';

export interface ChangeAnalysis {
  type: 'feat' | 'fix' | 'docs' | 'style' | 'refactor' | 'perf' | 'test' | 'chore';
  description: string;
  files: string[];
  additions: number;
  deletions: number;
}

export class CommitMessageGenerator {
  private gitManager: GitManager | null = null;

  constructor(
    private logger: Logger,
    private configManager: ConfigManager
  ) {}

  private getGitManager(): GitManager {
    if (!this.gitManager) {
      this.gitManager = new GitManager(this.logger);
    }
    return this.gitManager;
  }

  async generate(
    stagedFiles: string[],
    workspaceFolder: vscode.WorkspaceFolder
  ): Promise<string> {
    try {
      const analysis = await this.analyzeChanges(stagedFiles, workspaceFolder);

      if (this.configManager.isUsingAI()) {
        return this.generateWithAI(analysis);
      } else {
        return this.generateWithTemplate(analysis);
      }
    } catch (error) {
      this.logger.warn(`Error generating commit message: ${error}`);
      return this.generateFallbackMessage(stagedFiles);
    }
  }

  private async analyzeChanges(
    files: string[],
    workspaceFolder: vscode.WorkspaceFolder
  ): Promise<ChangeAnalysis> {
    let totalAdditions = 0;
    let totalDeletions = 0;
    const fileTypes = new Map<string, number>();
    const changeTypes = new Map<'feat' | 'fix' | 'docs' | 'style' | 'refactor' | 'perf' | 'test' | 'chore', number>();

    // Analyze each file
    for (const file of files) {
      try {
        const ext = path.extname(file).toLowerCase();
        fileTypes.set(ext, (fileTypes.get(ext) || 0) + 1);

        const diff = await this.getGitManager().getDiffContent(file);
        const { additions, deletions } = this.parseDiff(diff);
        totalAdditions += additions;
        totalDeletions += deletions;

        // Categorize change type based on file and content
        const changeType = this.categorizeChange(file, diff);
        changeTypes.set(changeType, (changeTypes.get(changeType) || 0) + 1);
      } catch (error) {
        this.logger.debug(`Error analyzing file ${file}: ${error}`);
      }
    }

    // Determine primary change type
    let primaryType: 'feat' | 'fix' | 'docs' | 'style' | 'refactor' | 'perf' | 'test' | 'chore' = 'chore';
    let maxCount = 0;

    for (const [type, count] of changeTypes) {
      if (count > maxCount) {
        maxCount = count;
        primaryType = type;
      }
    }

    // Generate description
    const description = this.generateDescription(files, primaryType, totalAdditions, totalDeletions);

    return {
      type: primaryType,
      description,
      files,
      additions: totalAdditions,
      deletions: totalDeletions,
    };
  }

  private categorizeChange(
    file: string,
    diff: string
  ): 'feat' | 'fix' | 'docs' | 'style' | 'refactor' | 'perf' | 'test' | 'chore' {
    const fileName = file.toLowerCase();

    // Document files
    if (fileName.endsWith('.md') || fileName.includes('readme') || fileName.includes('docs')) {
      return 'docs';
    }

    // Test files
    if (fileName.includes('test') || fileName.includes('spec') || fileName.endsWith('.test.js') || fileName.endsWith('.spec.ts')) {
      return 'test';
    }

    // Style files
    if (fileName.endsWith('.css') || fileName.endsWith('.scss') || fileName.endsWith('.sass') || fileName.endsWith('.less')) {
      return 'style';
    }

    // Configuration files
    if (
      fileName.includes('config') ||
      fileName.includes('package.json') ||
      fileName.includes('.json') ||
      fileName.includes('.yml') ||
      fileName.includes('.yaml')
    ) {
      return 'chore';
    }

    // Analyze diff content for fixes vs features
    if (diff.includes('fix') || diff.includes('bug') || diff.includes('error') || diff.includes('issue')) {
      return 'fix';
    }

    if (diff.includes('feature') || diff.includes('new') || diff.includes('add')) {
      return 'feat';
    }

    // Check for performance improvements
    if (diff.includes('performance') || diff.includes('optimize') || diff.includes('perf')) {
      return 'perf';
    }

    // Check for refactoring
    if (diff.includes('refactor') || diff.includes('restructure') || diff.includes('reorganize')) {
      return 'refactor';
    }

    // Default to feature for code changes
    return 'feat';
  }

  private generateDescription(
    files: string[],
    type: string,
    additions: number,
    deletions: number
  ): string {
    const fileCount = files.length;
    const primaryFile = path.basename(files[0]);

    if (type === 'test') {
      return `Add/update tests for ${primaryFile}${fileCount > 1 ? ` and ${fileCount - 1} more` : ''}`;
    }

    if (type === 'docs') {
      return `Update documentation${fileCount > 1 ? ` (${fileCount} files)` : ''}`;
    }

    if (type === 'style') {
      return `Style improvements${fileCount > 1 ? ` (${fileCount} files)` : ''}`;
    }

    if (type === 'fix') {
      return `Fix issues in ${primaryFile}${fileCount > 1 ? ` and ${fileCount - 1} more` : ''}`;
    }

    if (type === 'perf') {
      return `Improve performance in ${primaryFile}${fileCount > 1 ? ` and ${fileCount - 1} more` : ''}`;
    }

    if (type === 'refactor') {
      return `Refactor ${primaryFile}${fileCount > 1 ? ` and ${fileCount - 1} more` : ''}`;
    }

    if (type === 'feat') {
      return `Add features to ${primaryFile}${fileCount > 1 ? ` and ${fileCount - 1} more` : ''}`;
    }

    return `Update ${primaryFile}${fileCount > 1 ? ` and ${fileCount - 1} more` : ''}`;
  }

  private parseDiff(diff: string): { additions: number; deletions: number } {
    let additions = 0;
    let deletions = 0;

    const lines = diff.split('\n');
    for (const line of lines) {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        additions++;
      } else if (line.startsWith('-') && !line.startsWith('---')) {
        deletions++;
      }
    }

    return { additions, deletions };
  }

  private generateWithTemplate(analysis: ChangeAnalysis): string {
    const template = this.configManager.getCommitMessageTemplate();
    const timestamp = new Date().toISOString();

    let message = template;
    message = message.replace('{type}', analysis.type);
    message = message.replace('{description}', analysis.description);
    message = message.replace('{files}', analysis.files.join(', '));
    message = message.replace('{timestamp}', timestamp);

    return message;
  }

  private generateWithAI(analysis: ChangeAnalysis): string {
    // For now, use template-based generation
    // In production, this would call the OpenAI API
    this.logger.warn('AI message generation not yet implemented, using template');
    return this.generateWithTemplate(analysis);
  }

  private generateFallbackMessage(files: string[]): string {
    const timestamp = new Date().toISOString().substring(0, 10);
    const fileCount = files.length;
    const primaryFile = path.basename(files[0]);

    if (fileCount === 1) {
      return `chore: Update ${primaryFile} on ${timestamp}`;
    }

    return `chore: Update ${fileCount} files on ${timestamp}`;
  }
}
