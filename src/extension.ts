import * as vscode from 'vscode';
import { GitManager } from './git/gitManager';
import { FileMonitor } from './monitors/fileMonitor';
import { CommitMessageGenerator } from './ai/commitMessageGenerator';
import { ConfigManager } from './config/configManager';
import { StatusBar } from './ui/statusBar';
import { Logger } from './utils/logger';

let context: vscode.ExtensionContext;
let gitManager: GitManager;
let fileMonitor: FileMonitor;
let commitMessageGenerator: CommitMessageGenerator;
let configManager: ConfigManager;
let statusBar: StatusBar;
let logger: Logger;

export async function activate(extensionContext: vscode.ExtensionContext) {
  context = extensionContext;
  logger = new Logger('AutoGitWorkflow');
  
  try {
    logger.info('Activating Auto Git Workflow extension...');

    // Initialize managers
    configManager = new ConfigManager();
    gitManager = new GitManager(logger);
    commitMessageGenerator = new CommitMessageGenerator(logger, configManager);
    fileMonitor = new FileMonitor(logger, configManager);
    statusBar = new StatusBar(logger);

    // Register commands
    registerCommands();

    // Initialize file monitoring if enabled
    if (configManager.isEnabled()) {
      startMonitoring();
    }

    logger.info('Auto Git Workflow extension activated successfully');
  } catch (error) {
    logger.error('Failed to activate extension', error);
    vscode.window.showErrorMessage('Failed to activate Auto Git Workflow extension');
  }
}

function registerCommands() {
  const commands = [
    vscode.commands.registerCommand('auto-git-workflow.enable', enableWorkflow),
    vscode.commands.registerCommand('auto-git-workflow.disable', disableWorkflow),
    vscode.commands.registerCommand('auto-git-workflow.toggleAutoCommit', toggleAutoCommit),
    vscode.commands.registerCommand('auto-git-workflow.showStatus', showStatus),
    vscode.commands.registerCommand('auto-git-workflow.viewSettings', viewSettings),
  ];

  commands.forEach(cmd => context.subscriptions.push(cmd));
}

async function enableWorkflow() {
  await configManager.setEnabled(true);
  startMonitoring();
  vscode.window.showInformationMessage('Auto Git Workflow enabled');
  logger.info('Auto Git Workflow enabled');
}

async function disableWorkflow() {
  await configManager.setEnabled(false);
  stopMonitoring();
  vscode.window.showInformationMessage('Auto Git Workflow disabled');
  logger.info('Auto Git Workflow disabled');
}

async function toggleAutoCommit() {
  const currentValue = configManager.isAutoCommitEnabled();
  await configManager.setAutoCommit(!currentValue);
  vscode.window.showInformationMessage(
    `Auto commit ${!currentValue ? 'enabled' : 'disabled'}`
  );
  logger.info(`Auto commit toggled to ${!currentValue}`);
}

function startMonitoring() {
  logger.info('Starting file monitoring...');
  
  fileMonitor.onFilesChanged(async (changes) => {
    try {
      await handleFileChanges(changes);
    } catch (error) {
      logger.error('Error handling file changes', error);
    }
  });

  statusBar.update({ monitoring: true, status: 'Monitoring for changes...' });
}

function stopMonitoring() {
  logger.info('Stopping file monitoring...');
  fileMonitor.stop();
  statusBar.update({ monitoring: false, status: 'Monitoring disabled' });
}

async function handleFileChanges(changes: vscode.FileChangeEvent[]) {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  if (!workspaceFolder) {
    return;
  }

  // Check if this is a meaningful change
  const meaningfulChanges = await fileMonitor.filterMeaningfulChanges(changes);
  
  if (meaningfulChanges.length === 0) {
    return;
  }

  logger.info(`Detected ${meaningfulChanges.length} meaningful file changes`);

  try {
    // Check rate limiting
    if (!gitManager.canCommit()) {
      logger.warn('Rate limit exceeded for automatic commits');
      vscode.window.showWarningMessage('Auto Git Workflow: Rate limit exceeded. Manual commit needed.');
      return;
    }

    // Stage files
    const stagedFiles = await gitManager.stageFiles(meaningfulChanges, workspaceFolder);
    logger.info(`Staged ${stagedFiles.length} files`);

    if (stagedFiles.length === 0) {
      return;
    }

    statusBar.update({ 
      monitoring: true, 
      status: `Staged ${stagedFiles.length} files` 
    });

    // Generate commit message
    const commitMessage = await commitMessageGenerator.generate(
      stagedFiles,
      workspaceFolder
    );
    logger.info(`Generated commit message: ${commitMessage}`);

    if (configManager.isAutoCommitEnabled()) {
      const shouldCommit = configManager.requiresApproval()
        ? await requestUserApproval(stagedFiles, commitMessage)
        : true;

      if (shouldCommit) {
        // Commit changes
        const commitHash = await gitManager.commit(commitMessage);
        logger.info(`Committed with hash: ${commitHash}`);

        statusBar.update({ 
          monitoring: true, 
          status: `Committed: ${commitMessage.substring(0, 50)}...` 
        });

        // Push if enabled
        if (configManager.isAutoPushEnabled()) {
          const shouldPush = configManager.requiresApproval()
            ? await requestPushApproval()
            : true;

          if (shouldPush) {
            await gitManager.push();
            logger.info('Pushed to remote repository');
            statusBar.update({ 
              monitoring: true, 
              status: 'Changes pushed to remote' 
            });
          }
        }
      }
    } else {
      // Just notify user about staged changes
      const action = await vscode.window.showInformationMessage(
        `Auto Git: ${stagedFiles.length} files staged. Commit message: "${commitMessage}"`,
        'Commit & Push',
        'Commit Only',
        'Cancel'
      );

      if (action === 'Commit & Push') {
        await gitManager.commit(commitMessage);
        await gitManager.push();
        logger.info('Manual commit and push completed');
      } else if (action === 'Commit Only') {
        await gitManager.commit(commitMessage);
        logger.info('Manual commit completed');
      }
    }
  } catch (error) {
    logger.error('Error processing file changes', error);
    statusBar.update({ 
      monitoring: true, 
      status: 'Error occurred - check logs' 
    });
    vscode.window.showErrorMessage(`Auto Git Workflow error: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function requestUserApproval(
  files: string[],
  commitMessage: string
): Promise<boolean> {
  const fileList = files.slice(0, 5).join('\n• ');
  const more = files.length > 5 ? `\n• ... and ${files.length - 5} more` : '';
  
  const result = await vscode.window.showInformationMessage(
    `Auto Git Workflow: Ready to commit?\n\nFiles:\n• ${fileList}${more}\n\nMessage: "${commitMessage}"`,
    'Commit',
    'Cancel'
  );

  return result === 'Commit';
}

async function requestPushApproval(): Promise<boolean> {
  const result = await vscode.window.showInformationMessage(
    'Auto Git Workflow: Push committed changes to remote?',
    'Push',
    'Cancel'
  );

  return result === 'Push';
}

async function showStatus() {
  const enabled = configManager.isEnabled();
  const autoCommit = configManager.isAutoCommitEnabled();
  const autoPush = configManager.isAutoPushEnabled();
  
  const message = `
Auto Git Workflow Status:
• Enabled: ${enabled ? '✓' : '✗'}
• Auto Commit: ${autoCommit ? '✓' : '✗'}
• Auto Push: ${autoPush ? '✓' : '✗'}
  `.trim();

  vscode.window.showInformationMessage(message);
  logger.info(`Status displayed to user`);
}

async function viewSettings() {
  await vscode.commands.executeCommand('workbench.action.openSettings', 'autoGitWorkflow');
}

export function deactivate() {
  logger.info('Deactivating Auto Git Workflow extension');
  stopMonitoring();
}
