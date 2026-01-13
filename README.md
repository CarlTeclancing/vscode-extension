# Auto Git Workflow

A production-ready VS Code extension that automatically monitors code changes, stages files, generates intelligent commit messages, and commits/pushes to GitHub.

## Features

✨ **Automatic Change Detection**
- Monitors file system changes in real-time
- Detects meaningful code modifications (ignores timestamp-only changes)
- Configurable file inclusion/exclusion patterns
- Debouncing to prevent excessive processing

🔧 **Smart Git Operations**
- Automatic file staging based on changes
- Intelligent commit message generation
- Optional automatic commits and pushes
- Rate limiting (configurable commits per hour)

💬 **Intelligent Commit Messages**
- Analyzes code diffs to determine change type (feat, fix, docs, style, refactor, perf, test, chore)
- Generates descriptive messages based on actual changes
- Follows conventional commit standards
- Optional AI-powered generation (requires OpenAI API key)

🔐 **Security & Safety**
- Optional approval workflow for commits and pushes
- Rate limiting prevents runaway commits
- Sensitive data stored securely in VS Code secret storage
- Configurable file patterns to exclude sensitive files
- Dry-run mode for testing

⚙️ **Highly Configurable**
- Enable/disable automatic operations
- Customize debounce delay and commit frequency
- Define which files to monitor
- Choose between template-based or AI-powered message generation
- Comprehensive logging for debugging

📊 **Status Monitoring**
- Status bar indicator showing current state
- Visual feedback for all operations
- Comprehensive logging output
- Real-time status updates

## Installation

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "Auto Git Workflow"
4. Click Install

Or manually:
```bash
git clone <repository-url> ~/.vscode/extensions/auto-git-workflow
cd ~/.vscode/extensions/auto-git-workflow
npm install
npm run compile
```

## Quick Start

### 1. Enable the Extension

Open the Command Palette (Ctrl+Shift+P) and run:
```
Auto Git Workflow: Enable Auto Git Workflow
```

Or manually enable in settings:
```json
{
  "autoGitWorkflow.enabled": true
}
```

### 2. Configure Settings

Open VS Code Settings (Ctrl+,) and search for "autoGitWorkflow" to customize:

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.autoPush": false,
  "autoGitWorkflow.debounceDelay": 5000,
  "autoGitWorkflow.requireApproval": true
}
```

### 3. Review & Approve Changes

When changes are detected:
1. Files are automatically staged
2. A commit message is generated
3. If approval is required, you'll see a prompt
4. Approve to commit (and optionally push)

## Configuration

### Core Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `enabled` | boolean | `false` | Enable/disable the extension |
| `autoCommit` | boolean | `false` | Automatically commit staged changes |
| `autoPush` | boolean | `false` | Automatically push after committing |
| `requireApproval` | boolean | `true` | Require user approval before operations |
| `dryRun` | boolean | `false` | Preview actions without executing |

### Advanced Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `debounceDelay` | number | `5000` | Delay (ms) after file changes before processing |
| `minChangeThreshold` | number | `1` | Minimum files changed to trigger processing |
| `maxCommitsPerHour` | number | `20` | Rate limit for automatic commits |
| `logLevel` | string | `"info"` | Logging verbosity: `debug`, `info`, `warn`, `error` |

### File Monitoring

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `includePatterns` | array | `["src/**", "*.js", "*.ts", ...]` | Glob patterns for monitored files |
| `excludePatterns` | array | `["node_modules/**", ".git/**", ...]` | Glob patterns to exclude |

### Commit Message Generation

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `commitMessageTemplate` | string | `"{type}: {description}"` | Template for messages |
| `useAI` | boolean | `false` | Enable AI-powered generation |
| `openaiApiKey` | string | empty | OpenAI API key (leave empty for local analysis) |

**Template variables:**
- `{type}` - Commit type (feat, fix, docs, etc.)
- `{description}` - Generated description
- `{files}` - List of changed files
- `{timestamp}` - ISO timestamp

## Security Features

### 1. Secure API Key Storage

Instead of storing API keys in settings:

```bash
# Store OpenAI API key securely
# The extension will prompt you to store sensitive credentials
```

API keys are stored in VS Code's secure storage, not in plain text.

### 2. Approval Workflow

Enable approval to review changes before committing:

```json
{
  "autoGitWorkflow.requireApproval": true
}
```

### 3. File Exclusions

Exclude sensitive files from monitoring:

```json
{
  "autoGitWorkflow.excludePatterns": [
    "**/.env",
    "**/secrets/**",
    "**/*.key",
    "**/credentials/**"
  ]
}
```

### 4. Rate Limiting

Prevent runaway commits:

```json
{
  "autoGitWorkflow.maxCommitsPerHour": 20
}
```

### 5. Dry Run Mode

Test configuration without executing operations:

```json
{
  "autoGitWorkflow.dryRun": true
}
```

## Commands

| Command | Description |
|---------|-------------|
| `Auto Git Workflow: Enable` | Enable automatic monitoring |
| `Auto Git Workflow: Disable` | Disable automatic monitoring |
| `Auto Git Workflow: Toggle Auto Commit` | Toggle automatic commit |
| `Auto Git Workflow: Show Status` | Display current status |
| `Auto Git Workflow: View Settings` | Open extension settings |

Access commands via Command Palette (Ctrl+Shift+P):

```
> Auto Git Workflow: Enable
```

## Usage Examples

### Example 1: Development with Approval

Minimal risk configuration for active development:

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.requireApproval": true,
  "autoGitWorkflow.debounceDelay": 5000,
  "autoGitWorkflow.includePatterns": ["src/**", "*.md"]
}
```

**Workflow:**
1. Make code changes
2. Extension detects changes after 5 seconds
3. Files are staged automatically
4. You approve/reject via dialog
5. Optionally commit and push

### Example 2: Continuous Integration

Aggressive automation for CI/CD pipelines:

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": true,
  "autoGitWorkflow.autoPush": true,
  "autoGitWorkflow.requireApproval": false,
  "autoGitWorkflow.debounceDelay": 3000,
  "autoGitWorkflow.maxCommitsPerHour": 50
}
```

**Workflow:**
1. Code changes detected
2. Automatically staged, committed, and pushed
3. No user interaction needed

### Example 3: Documentation Only

Monitor only documentation changes:

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": true,
  "autoGitWorkflow.includePatterns": ["**/*.md", "docs/**"],
  "autoGitWorkflow.excludePatterns": ["node_modules/**", ".git/**"],
  "autoGitWorkflow.requireApproval": false
}
```

## Change Detection Logic

The extension intelligently detects meaningful changes:

1. **File Creation**: Always meaningful
2. **File Deletion**: Always meaningful
3. **File Modification**: Compares actual content (not just timestamps)
   - Content changes = meaningful
   - Timestamp-only changes = ignored
4. **Pattern Matching**: Respects include/exclude patterns
5. **Debouncing**: Groups rapid changes to prevent excessive processing

## Commit Message Categories

Messages are categorized based on change analysis:

| Type | Detection | Example |
|------|-----------|---------|
| `feat` | New functionality | "feat: Add user authentication" |
| `fix` | Bug fixes | "fix: Resolve memory leak in event handler" |
| `docs` | Documentation changes | "docs: Update API reference" |
| `style` | Code style changes | "style: Format code with Prettier" |
| `refactor` | Code restructuring | "refactor: Extract helper function" |
| `perf` | Performance improvements | "perf: Optimize database query" |
| `test` | Test changes | "test: Add unit tests for calculator" |
| `chore` | Miscellaneous changes | "chore: Update dependencies" |

## Troubleshooting

### Extension Not Detecting Changes

1. Check if enabled:
   ```
   > Auto Git Workflow: Show Status
   ```

2. Verify patterns:
   ```json
   {
     "autoGitWorkflow.includePatterns": ["**/*"],
     "autoGitWorkflow.excludePatterns": []
   }
   ```

3. Check logs:
   ```
   > Output (View > Output)
   ```
   Select "Auto Git Workflow" from the dropdown

4. Increase debounce if too sensitive:
   ```json
   {
     "autoGitWorkflow.debounceDelay": 10000
   }
   ```

### Git Operations Failing

1. Verify Git is installed and configured:
   ```bash
   git config user.name
   git config user.email
   ```

2. Check remote connection:
   ```bash
   git remote -v
   ```

3. Ensure you have push permissions to the repository

4. Check for uncommitted changes blocking operations:
   ```bash
   git status
   ```

### Commits Not Pushing

1. Verify `autoPush` is enabled
2. Check remote configuration:
   ```bash
   git remote -v
   ```
3. Ensure you have credentials configured:
   ```bash
   # For HTTPS
   git credential-manager-core configure
   
   # For SSH
   ssh-keygen -t ed25519
   ```

### Rate Limiting Issues

If you hit rate limits:

1. Increase the delay:
   ```json
   {
     "autoGitWorkflow.debounceDelay": 10000
   }
   ```

2. Increase max commits per hour:
   ```json
   {
     "autoGitWorkflow.maxCommitsPerHour": 50
   }
   ```

### Performance Issues

If the extension is causing slow-downs:

1. Optimize file patterns to reduce monitoring:
   ```json
   {
     "autoGitWorkflow.includePatterns": ["src/**"],
     "autoGitWorkflow.excludePatterns": ["node_modules/**", "dist/**", "build/**"]
   }
   ```

2. Increase debounce delay:
   ```json
   {
     "autoGitWorkflow.debounceDelay": 10000
   }
   ```

3. Disable AI-powered generation if using:
   ```json
   {
     "autoGitWorkflow.useAI": false
   }
   ```

## Safety Considerations

⚠️ **Important Security Notes:**

1. **Secret Storage**: Never store API keys in settings.json. Use VS Code's secret storage.

2. **Dangerous Operations**: The extension does NOT support force push or reset operations.

3. **Production Branches**: Always enable approval when working on main/master.

4. **Rate Limiting**: Use rate limits to prevent runaway commits.

5. **File Exclusions**: Always exclude `.env`, credentials, and private keys.

6. **Audit Trail**: Enable logging and regularly review output for unexpected behavior.

## Advanced Configuration

### Multi-Project Setup

Different settings for different projects:

```bash
# Project 1 - Documentation
.vscode/settings.json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.includePatterns": ["docs/**", "*.md"]
}

# Project 2 - Source Code
.vscode/settings.json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.includePatterns": ["src/**"],
  "autoGitWorkflow.requireApproval": true
}
```

### Environment-Based Settings

Use workspace settings for environment-specific configs:

**.vscode/settings.json:**
```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.debounceDelay": 5000
}
```

**.vscode/settings.local.json** (not checked in):
```json
{
  "autoGitWorkflow.openaiApiKey": "sk-..."
}
```

### Logging for Debugging

Enable debug logging:

```json
{
  "autoGitWorkflow.logLevel": "debug"
}
```

Then view logs:
1. Open Output panel: Ctrl+Shift+U
2. Select "Auto Git Workflow" from dropdown
3. Review detailed logs

## Performance

Typical performance characteristics:

- **Initial Load**: < 100ms
- **File Change Detection**: ~50-200ms (configurable via debounce)
- **Commit Message Generation**: ~200-500ms
- **Git Operations**: Depends on repository size and network

## API Reference

### Configuration

Access current configuration:

```typescript
const config = vscode.workspace.getConfiguration('autoGitWorkflow');
const enabled = config.get<boolean>('enabled');
```

### Events

Listen to status changes:

```typescript
import { Logger } from './utils/logger';

const logger = new Logger('MyExtension');
logger.info('Extension initialized');
```

## Development

### Building from Source

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch for changes
npm run watch

# Run tests
npm test

# Package for distribution
npm run package
```

### Testing Locally

1. Open the extension folder in VS Code
2. Press F5 to start debugging
3. A new VS Code window opens with the extension
4. Test functionality and review logs

### Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## Known Limitations

- ⚠️ Requires Git to be installed and configured
- ⚠️ Works only with GitHub and other Git remotes (GitLab, Bitbucket support in future)
- ⚠️ Cannot commit with GPG signatures (yet)
- ⚠️ Limited to monitoring files within the workspace
- ⚠️ AI generation requires OpenAI API key and internet connection

## Roadmap

Future versions will include:

- [ ] GPG signature support
- [ ] Multiple remote support (GitLab, Bitbucket)
- [ ] Advanced AI with multiple model support
- [ ] Commit message templates library
- [ ] Integration with issue tracking systems
- [ ] Webhook support for external triggers
- [ ] Comprehensive analytics dashboard

## License

MIT License - See LICENSE file for details

## Support

Having issues? 

1. Check the Troubleshooting section
2. Review the logs: View > Output > Auto Git Workflow
3. Open an issue on GitHub with:
   - VS Code version
   - Extension version
   - Relevant configuration
   - Error logs
   - Minimal reproduction steps

## Related Extensions

- **GitLens** - Advanced Git visualization
- **Git History** - Browse Git history
- **GitHub Copilot** - AI pair programming
- **Conventional Commits** - Commit message assistance

---

**Made with ❤️ for developers who love automation**
#   v s c o d e - e x t e n s i o n  
 