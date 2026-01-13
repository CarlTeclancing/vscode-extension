import * as vscode from 'vscode';
import * as path from 'path';
import { ConfigManager } from '../config/configManager';
import { Logger } from '../utils/logger';

interface FileChangeInfo {
  uri: vscode.Uri;
  type: vscode.FileChangeType;
  path: string;
}

export class FileMonitor {
  private fileSystemWatcher: vscode.FileSystemWatcher | null = null;
  private debounceTimer: NodeJS.Timeout | null = null;
  private pendingChanges: Map<string, FileChangeInfo> = new Map();
  private changeCallbacks: ((changes: vscode.FileChangeEvent[]) => void)[] = [];
  private lastContentCache: Map<string, string> = new Map();

  constructor(
    private logger: Logger,
    private configManager: ConfigManager
  ) {}

  onFilesChanged(callback: (changes: vscode.FileChangeEvent[]) => void): void {
    this.changeCallbacks.push(callback);
    this.startWatching();
  }

  private startWatching(): void {
    if (this.fileSystemWatcher) {
      return; // Already watching
    }

    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
      this.logger.warn('No workspace folder found');
      return;
    }

    // Watch all files in workspace
    const watchPattern = new vscode.RelativePattern(workspaceFolder, '**/*');
    this.fileSystemWatcher = vscode.workspace.createFileSystemWatcher(watchPattern);

    this.fileSystemWatcher.onDidChange((uri) => this.handleFileChange(uri, vscode.FileChangeType.Changed));
    this.fileSystemWatcher.onDidCreate((uri) => this.handleFileChange(uri, vscode.FileChangeType.Created));
    this.fileSystemWatcher.onDidDelete((uri) => this.handleFileChange(uri, vscode.FileChangeType.Deleted));

    this.logger.info('File system watcher started');
  }

  private handleFileChange(uri: vscode.Uri, type: vscode.FileChangeType): void {
    const filePath = uri.fsPath;

    // Check if file should be monitored
    if (!this.shouldMonitorFile(filePath)) {
      return;
    }

    this.pendingChanges.set(filePath, {
      uri,
      type,
      path: filePath,
    });

    // Debounce multiple rapid changes
    this.resetDebounceTimer();
  }

  private resetDebounceTimer(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    const delay = this.configManager.getDebounceDelay();
    this.debounceTimer = setTimeout(() => {
      this.processPendingChanges();
      this.debounceTimer = null;
    }, delay);
  }

  private async processPendingChanges(): Promise<void> {
    if (this.pendingChanges.size === 0) {
      return;
    }

    const changes = Array.from(this.pendingChanges.values());
    this.pendingChanges.clear();

    const meaningfulChanges = await this.filterMeaningfulChanges(
      changes.map(c => ({ uri: c.uri, type: c.type }))
    );

    if (meaningfulChanges.length > 0) {
      this.logger.debug(`Processing ${meaningfulChanges.length} meaningful changes`);
      this.changeCallbacks.forEach(cb => cb(meaningfulChanges));
    }
  }

  async filterMeaningfulChanges(changes: vscode.FileChangeEvent[]): Promise<vscode.FileChangeEvent[]> {
    const minThreshold = this.configManager.getMinChangeThreshold();
    const meaningfulChanges: vscode.FileChangeEvent[] = [];

    for (const change of changes) {
      const filePath = change.uri.fsPath;

      try {
        const isMeaningful = await this.isMeaningfulChange(change, filePath);
        if (isMeaningful) {
          meaningfulChanges.push(change);
        }
      } catch (error) {
        this.logger.debug(`Error analyzing file ${filePath}: ${error}`);
      }
    }

    if (meaningfulChanges.length >= minThreshold) {
      return meaningfulChanges;
    }

    return [];
  }

  private async isMeaningfulChange(
    change: vscode.FileChangeEvent,
    filePath: string
  ): Promise<boolean> {
    // Deleted files are always meaningful
    if (change.type === vscode.FileChangeType.Deleted) {
      return true;
    }

    // Created files are meaningful
    if (change.type === vscode.FileChangeType.Created) {
      return true;
    }

    // For changed files, check if content actually changed (not just timestamp)
    if (change.type === vscode.FileChangeType.Changed) {
      try {
        const fileContent = await vscode.workspace.fs.readFile(change.uri);
        const currentContent = fileContent.toString();
        const previousContent = this.lastContentCache.get(filePath);

        this.lastContentCache.set(filePath, currentContent);

        // If we have previous content and it's different, it's meaningful
        if (previousContent !== undefined && previousContent !== currentContent) {
          return true;
        }

        // If we don't have previous content, assume it's meaningful
        return !previousContent;
      } catch (error) {
        // If we can't read the file, assume it's meaningful
        this.logger.debug(`Could not read file for comparison: ${filePath}`);
        return true;
      }
    }

    return false;
  }

  private shouldMonitorFile(filePath: string): boolean {
    const excludePatterns = this.configManager.getExcludePatterns();
    const includePatterns = this.configManager.getIncludePatterns();

    // Check exclusions first
    for (const pattern of excludePatterns) {
      if (this.matchesPattern(filePath, pattern)) {
        return false;
      }
    }

    // Check inclusions
    if (includePatterns.length > 0) {
      for (const pattern of includePatterns) {
        if (this.matchesPattern(filePath, pattern)) {
          return true;
        }
      }
      return false; // If include patterns exist, file must match one
    }

    return true; // If no include patterns, monitor everything (except excluded)
  }

  private matchesPattern(filePath: string, pattern: string): boolean {
    // Convert Windows paths to forward slashes for pattern matching
    const normalizedPath = filePath.replace(/\\/g, '/');
    
    // Simple glob pattern matching
    const regexPattern = pattern
      .replace(/\./g, '\\.')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    
    const regex = new RegExp(`^${regexPattern}$|${regexPattern}`);
    return regex.test(normalizedPath);
  }

  stop(): void {
    if (this.fileSystemWatcher) {
      this.fileSystemWatcher.dispose();
      this.fileSystemWatcher = null;
    }

    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    this.changeCallbacks = [];
    this.logger.info('File system watcher stopped');
  }

  getMonitoredFileCount(): number {
    return this.pendingChanges.size;
  }
}
