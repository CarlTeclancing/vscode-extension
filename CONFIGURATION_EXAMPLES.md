# Auto Git Workflow - Configuration Examples

## Example 1: Development with Approval

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.autoPush": false,
  "autoGitWorkflow.requireApproval": true,
  "autoGitWorkflow.debounceDelay": 5000,
  "autoGitWorkflow.minChangeThreshold": 1,
  "autoGitWorkflow.maxCommitsPerHour": 20,
  "autoGitWorkflow.logLevel": "info",
  "autoGitWorkflow.dryRun": false,
  "autoGitWorkflow.includePatterns": [
    "src/**",
    "lib/**",
    "*.js",
    "*.ts",
    "*.json",
    "*.md"
  ],
  "autoGitWorkflow.excludePatterns": [
    "node_modules/**",
    ".git/**",
    "dist/**",
    "build/**",
    "**/.env*",
    "**/secrets/**"
  ]
}
```

**Workflow:**
- Code changes detected
- Files staged automatically
- Commit message generated
- User reviews and approves
- Optional push after commit

**Best for:** Active development, multiple developers

---

## Example 2: CI/CD Pipeline Automation

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": true,
  "autoGitWorkflow.autoPush": true,
  "autoGitWorkflow.requireApproval": false,
  "autoGitWorkflow.debounceDelay": 3000,
  "autoGitWorkflow.minChangeThreshold": 1,
  "autoGitWorkflow.maxCommitsPerHour": 50,
  "autoGitWorkflow.logLevel": "info",
  "autoGitWorkflow.dryRun": false,
  "autoGitWorkflow.includePatterns": [
    "**/*"
  ],
  "autoGitWorkflow.excludePatterns": [
    "node_modules/**",
    ".git/**"
  ]
}
```

**Workflow:**
- Changes automatically detected
- Staged and committed
- Pushed to remote
- No user interaction

**Best for:** Automated pipelines, continuous deployment

---

## Example 3: Documentation Only

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": true,
  "autoGitWorkflow.autoPush": false,
  "autoGitWorkflow.requireApproval": false,
  "autoGitWorkflow.debounceDelay": 10000,
  "autoGitWorkflow.minChangeThreshold": 1,
  "autoGitWorkflow.maxCommitsPerHour": 10,
  "autoGitWorkflow.logLevel": "warn",
  "autoGitWorkflow.includePatterns": [
    "**/*.md",
    "docs/**",
    "*.txt"
  ],
  "autoGitWorkflow.excludePatterns": [
    "node_modules/**"
  ]
}
```

**Workflow:**
- Only documentation changes detected
- Auto committed
- Push must be manual

**Best for:** Documentation-heavy projects, wikis

---

## Example 4: Selective Source Monitoring

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.autoPush": false,
  "autoGitWorkflow.requireApproval": true,
  "autoGitWorkflow.debounceDelay": 5000,
  "autoGitWorkflow.minChangeThreshold": 2,
  "autoGitWorkflow.maxCommitsPerHour": 15,
  "autoGitWorkflow.logLevel": "info",
  "autoGitWorkflow.commitMessageTemplate": "[{type}] {description} - {files}",
  "autoGitWorkflow.includePatterns": [
    "src/**/*.ts",
    "src/**/*.tsx",
    "lib/**/*.js"
  ],
  "autoGitWorkflow.excludePatterns": [
    "**/node_modules/**",
    "**/*.test.ts",
    "**/*.spec.ts"
  ]
}
```

**Workflow:**
- Only TypeScript/JavaScript source changes detected
- Tests excluded
- Requires at least 2 files changed
- Commit requires approval

**Best for:** Strict code quality requirements

---

## Example 5: Conservative (High Safety)

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.autoPush": false,
  "autoGitWorkflow.requireApproval": true,
  "autoGitWorkflow.debounceDelay": 15000,
  "autoGitWorkflow.minChangeThreshold": 3,
  "autoGitWorkflow.maxCommitsPerHour": 5,
  "autoGitWorkflow.logLevel": "debug",
  "autoGitWorkflow.dryRun": false,
  "autoGitWorkflow.includePatterns": [
    "src/**",
    "tests/**",
    "*.md"
  ],
  "autoGitWorkflow.excludePatterns": [
    "node_modules/**",
    ".git/**",
    "dist/**",
    "build/**",
    "**/.env*",
    "**/*.key",
    "**/*.secret"
  ]
}
```

**Workflow:**
- Large debounce delay (15s)
- Minimum 3 files required
- Very low rate limit
- Full debug logging
- All operations require approval

**Best for:** Production repositories, enterprise environments

---

## Example 6: Team Collaboration

```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.autoPush": false,
  "autoGitWorkflow.requireApproval": true,
  "autoGitWorkflow.debounceDelay": 7000,
  "autoGitWorkflow.minChangeThreshold": 1,
  "autoGitWorkflow.maxCommitsPerHour": 25,
  "autoGitWorkflow.logLevel": "info",
  "autoGitWorkflow.commitMessageTemplate": "[{type}] {description}\n\nFiles: {files}",
  "autoGitWorkflow.includePatterns": [
    "src/**",
    "components/**",
    "*.json"
  ],
  "autoGitWorkflow.excludePatterns": [
    "node_modules/**",
    ".git/**",
    "dist/**",
    ".vscode/**",
    "**/.env*"
  ]
}
```

**Workflow:**
- Moderate debounce delay
- Detailed commit messages with file list
- Approval required for all commits
- Suitable for multiple developers

**Best for:** Team development environments

---

## Setup Instructions

To use these configurations:

### Option 1: Workspace Settings

Create `.vscode/settings.json`:

```bash
mkdir -p .vscode
# Copy one of the configurations above
cp example-config.json .vscode/settings.json
```

### Option 2: User Settings

File > Preferences > Settings

Search for "autoGitWorkflow" and configure directly in UI

### Option 3: Command Line

```bash
# Enable
code --extensions-dir ~/.vscode/extensions auto-git-workflow
```

---

## Configuration Best Practices

1. **Start Conservative**
   - Enable with `requireApproval: true`
   - Set low `maxCommitsPerHour`
   - Use higher `debounceDelay`

2. **Test in Staging**
   - Don't enable on production immediately
   - Test with staging branch first
   - Monitor logs closely

3. **Gradual Automation**
   - Start with manual commits (`autoCommit: false`)
   - Enable auto-commit after testing
   - Only enable push after confidence

4. **Monitor & Adjust**
   - Review logs regularly
   - Adjust debounce if too sensitive
   - Increase rate limit if needed

5. **Security First**
   - Always exclude sensitive files
   - Enable approval for important branches
   - Store API keys securely

---

## Troubleshooting Configurations

### Too Frequent Commits
Increase `debounceDelay`:
```json
{
  "autoGitWorkflow.debounceDelay": 15000
}
```

### Missing Files
Check `includePatterns` and `excludePatterns`:
```json
{
  "autoGitWorkflow.includePatterns": ["**/*"],
  "autoGitWorkflow.excludePatterns": []
}
```

### Rate Limit Exceeded
Increase `maxCommitsPerHour`:
```json
{
  "autoGitWorkflow.maxCommitsPerHour": 30
}
```

### Unwanted Commits
Enable `requireApproval`:
```json
{
  "autoGitWorkflow.requireApproval": true
}
```

---

**Need more examples? See CONFIGURATION.md in the repository**
