import * as vscode from 'vscode';
import { Logger } from './logger';

export interface StatusUpdate {
  monitoring?: boolean;
  status: string;
  details?: string;
  icon?: string;
}

export class StatusBar {
  private statusBarItem: vscode.StatusBarItem;
  private currentStatus: StatusUpdate = {
    monitoring: false,
    status: 'Auto Git Workflow',
  };

  constructor(private logger: Logger) {
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      100
    );
    this.statusBarItem.command = 'auto-git-workflow.showStatus';
    this.update({ status: 'Auto Git Workflow' });
  }

  update(status: StatusUpdate): void {
    this.currentStatus = { ...this.currentStatus, ...status };

    const icon = this.getIcon(status);
    const text = `${icon} ${status.status}`;

    this.statusBarItem.text = text;
    this.statusBarItem.tooltip = this.buildTooltip();
    this.statusBarItem.show();

    this.logger.debug(`Status bar updated: ${text}`);
  }

  private getIcon(status: StatusUpdate): string {
    if (status.icon) {
      return status.icon;
    }

    if (!status.monitoring) {
      return '$(circle-slash)';
    }

    if (status.status.includes('Error') || status.status.includes('error')) {
      return '$(error)';
    }

    if (status.status.includes('Staged') || status.status.includes('Committed')) {
      return '$(check)';
    }

    if (status.status.includes('Monitoring')) {
      return '$(eye)';
    }

    return '$(circle-large)';
  }

  private buildTooltip(): string {
    let tooltip = 'Auto Git Workflow\n';
    tooltip += `Status: ${this.currentStatus.status}\n`;

    if (this.currentStatus.details) {
      tooltip += `Details: ${this.currentStatus.details}`;
    }

    return tooltip;
  }

  show(): void {
    this.statusBarItem.show();
  }

  hide(): void {
    this.statusBarItem.hide();
  }

  dispose(): void {
    this.statusBarItem.dispose();
  }
}
