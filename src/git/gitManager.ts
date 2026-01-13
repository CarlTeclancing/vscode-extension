import * as vscode from 'vscode';
import * as path from 'path';
import simpleGit, { SimpleGit } from 'simple-git';
import { Logger } from '../utils/logger';

export class GitManager {
  private git: SimpleGit | null = null;
  private commitTimestamps: number[] = [];
  private maxCommitsPerHour: number = 20;

  constructor(private logger: Logger) {}

  private async getGitInstance(): Promise<SimpleGit> {
    if (!this.git) {
      const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
      if (!workspaceFolder) {
        throw new Error('No workspace folder found');
      }

      this.git = simpleGit(workspaceFolder.uri.fsPath);
    }

    return this.git;
  }

  async stageFiles(
    changes: vscode.FileChangeEvent[],
    workspaceFolder: vscode.WorkspaceFolder
  ): Promise<string[]> {
    const git = await this.getGitInstance();
    const stagedFiles: string[] = [];

    for (const change of changes) {
      try {
        const relativePath = path.relative(workspaceFolder.uri.fsPath, change.uri.fsPath);

        if (change.type === vscode.FileChangeType.Deleted) {
          // Stage deletions
          await git.rm(relativePath);
          stagedFiles.push(relativePath);
          this.logger.debug(`Staged deletion: ${relativePath}`);
        } else {
          // Stage additions and modifications
          await git.add(relativePath);
          stagedFiles.push(relativePath);
          this.logger.debug(`Staged file: ${relativePath}`);
        }
      } catch (error) {
        this.logger.warn(
          `Failed to stage file ${change.uri.fsPath}: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }

    return stagedFiles;
  }

  async commit(message: string): Promise<string> {
    const git = await this.getGitInstance();

    try {
      const result = await git.commit(message);
      this.recordCommitTime();
      this.logger.info(`Committed with message: ${message}`);
      return result.commit;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.logger.error(`Commit failed: ${errorMessage}`);
      throw new Error(`Failed to commit: ${errorMessage}`);
    }
  }

  async push(): Promise<void> {
    const git = await this.getGitInstance();

    try {
      // Get current branch
      const branch = await git.revparse(['--abbrev-ref', 'HEAD']);
      await git.push('origin', branch.trim());
      this.logger.info(`Pushed to origin/${branch.trim()}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.logger.error(`Push failed: ${errorMessage}`);
      throw new Error(`Failed to push: ${errorMessage}`);
    }
  }

  async getChangedFiles(): Promise<string[]> {
    const git = await this.getGitInstance();

    try {
      // Get unstaged changes
      const status = await git.status();
      const changedFiles = [
        ...status.created,
        ...status.modified,
        ...status.deleted,
        ...status.renamed.map(r => r.from),
      ];

      return changedFiles;
    } catch (error) {
      this.logger.warn(`Failed to get changed files: ${error}`);
      return [];
    }
  }

  async getDiffContent(filePath: string): Promise<string> {
    const git = await this.getGitInstance();

    try {
      const diff = await git.diff([filePath]);
      return diff;
    } catch (error) {
      this.logger.debug(`Failed to get diff for ${filePath}: ${error}`);
      return '';
    }
  }

  async getRemoteUrl(): Promise<string | null> {
    const git = await this.getGitInstance();

    try {
      const remotes = await git.getRemotes(true);
      const originRemote = remotes.find(r => r.name === 'origin');
      return originRemote?.refs?.fetch || null;
    } catch (error) {
      this.logger.debug(`Failed to get remote URL: ${error}`);
      return null;
    }
  }

  async isRepositoryClean(): Promise<boolean> {
    const git = await this.getGitInstance();

    try {
      const status = await git.status();
      return status.isClean();
    } catch (error) {
      this.logger.debug(`Failed to check repository status: ${error}`);
      return false;
    }
  }

  async getCurrentBranch(): Promise<string> {
    const git = await this.getGitInstance();

    try {
      const branch = await git.revparse(['--abbrev-ref', 'HEAD']);
      return branch.trim();
    } catch (error) {
      this.logger.debug(`Failed to get current branch: ${error}`);
      return 'unknown';
    }
  }

  async hasUnstagedChanges(): Promise<boolean> {
    const git = await this.getGitInstance();

    try {
      const status = await git.status();
      return status.files.length > 0;
    } catch (error) {
      this.logger.debug(`Failed to check for unstaged changes: ${error}`);
      return false;
    }
  }

  setMaxCommitsPerHour(max: number): void {
    this.maxCommitsPerHour = max;
  }

  canCommit(): boolean {
    this.cleanupCommitTimestamps();
    return this.commitTimestamps.length < this.maxCommitsPerHour;
  }

  private recordCommitTime(): void {
    this.commitTimestamps.push(Date.now());
  }

  private cleanupCommitTimestamps(): void {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    this.commitTimestamps = this.commitTimestamps.filter(time => time > oneHourAgo);
  }

  getCommitCountThisHour(): number {
    this.cleanupCommitTimestamps();
    return this.commitTimestamps.length;
  }
}
