# Quick Reference Card

## Installation

```bash
# From VS Code Marketplace
Search: "Auto Git Workflow"
Click: Install

# From Source
npm install
npm run compile
npm run watch
```

## Quick Start (2 minutes)

```bash
# 1. Initialize Git
git init
git config user.email "you@example.com"
git config user.name "Your Name"

# 2. Enable extension
Ctrl+Shift+P > "Auto Git Workflow: Enable"

# 3. Configure (optional)
Ctrl+, > search "autoGitWorkflow"

# 4. Test
Make a code change and wait 5 seconds
```

## Essential Commands

| Command | Shortcut |
|---------|----------|
| Enable Extension | `Ctrl+Shift+P` > "Enable Auto Git Workflow" |
| Disable Extension | `Ctrl+Shift+P` > "Disable Auto Git Workflow" |
| Toggle Auto Commit | `Ctrl+Shift+P` > "Toggle Auto Commit" |
| Show Status | `Ctrl+Shift+P` > "Show Status" |
| View Logs | `Ctrl+Shift+U` > Select "Auto Git Workflow" |
| Open Settings | `Ctrl+,` > Search "autoGitWorkflow" |

## Must-Know Settings

```json
{
  // Basic Control
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.autoPush": false,
  "autoGitWorkflow.requireApproval": true,
  
  // Adjust for Your Workflow
  "autoGitWorkflow.debounceDelay": 5000,
  "autoGitWorkflow.maxCommitsPerHour": 20,
  
  // Exclude Sensitive Files
  "autoGitWorkflow.excludePatterns": [
    "**/.env*",
    "**/secrets/**",
    "node_modules/**"
  ]
}
```

## Configuration Templates

### Development (Safe)
```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.requireApproval": true
}
```

### Automation (Aggressive)
```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": true,
  "autoGitWorkflow.autoPush": true,
  "autoGitWorkflow.requireApproval": false
}
```

### Conservative (Production)
```json
{
  "autoGitWorkflow.enabled": true,
  "autoGitWorkflow.autoCommit": false,
  "autoGitWorkflow.requireApproval": true,
  "autoGitWorkflow.maxCommitsPerHour": 5
}
```

## Common Issues

| Issue | Solution |
|-------|----------|
| Extension won't load | `git init` + Reload window |
| Files not detected | Check patterns: `includePatterns` / `excludePatterns` |
| Git failing | `git config user.name/email` |
| Too many commits | Increase `maxCommitsPerHour` |
| Too sensitive | Increase `debounceDelay` |
| No approval dialog | Check notification settings |

## Troubleshooting

```bash
# Check status
Ctrl+Shift+P > "Show Status"

# View logs
Ctrl+Shift+U > Select "Auto Git Workflow"

# Debug mode
{
  "autoGitWorkflow.logLevel": "debug"
}

# Test mode
{
  "autoGitWorkflow.dryRun": true
}
```

## Key Features at a Glance

- ✓ Real-time file monitoring
- ✓ Intelligent commit messages
- ✓ Automatic staging
- ✓ Optional auto-commit/push
- ✓ Rate limiting
- ✓ Approval workflow
- ✓ Security features
- ✓ Extensive configuration

## Commit Message Types

| Type | When | Example |
|------|------|---------|
| `feat` | New feature | "feat: Add user authentication" |
| `fix` | Bug fix | "fix: Resolve memory leak" |
| `docs` | Documentation | "docs: Update README" |
| `style` | Code style | "style: Format with Prettier" |
| `refactor` | Code restructure | "refactor: Extract helper" |
| `perf` | Performance | "perf: Optimize query" |
| `test` | Tests | "test: Add unit tests" |
| `chore` | Misc | "chore: Update dependencies" |

## File Patterns

```json
{
  "includePatterns": [
    "src/**",           // All files in src
    "*.ts",             // All TypeScript files
    "lib/**/*.js",      // JS files in lib
    "*.md"              // All markdown files
  ],
  "excludePatterns": [
    "node_modules/**",  // Exclude dependencies
    ".git/**",          // Exclude git folder
    "dist/**",          // Exclude build output
    "**/.env*"          // Exclude env files
  ]
}
```

## Security Checklist

- [ ] Git configured: `git config user.email`
- [ ] `.env` in `.gitignore`
- [ ] `requireApproval` enabled
- [ ] Sensitive files excluded
- [ ] API keys stored securely (not in settings)
- [ ] Rate limits appropriate
- [ ] Push permissions verified

## Performance Tips

1. **Increase debounce for large repos**
   ```json
   { "autoGitWorkflow.debounceDelay": 10000 }
   ```

2. **Limit monitored files**
   ```json
   { "autoGitWorkflow.includePatterns": ["src/**"] }
   ```

3. **Disable debug logging**
   ```json
   { "autoGitWorkflow.logLevel": "warn" }
   ```

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Command Palette | `Ctrl+Shift+P` |
| Settings | `Ctrl+,` |
| Output Panel | `Ctrl+Shift+U` |
| Problems Panel | `Ctrl+Shift+M` |

## Status Indicators

| Icon | Meaning |
|------|---------|
| ✓ | Extension enabled and monitoring |
| ⊘ | Extension disabled |
| ⚠️ | Error occurred |
| ⏳ | Processing changes |

## Documentation

| Document | Purpose |
|----------|---------|
| **README.md** | Complete user guide |
| **SECURITY.md** | Security guidelines |
| **DEVELOPMENT.md** | Developer guide |
| **CONFIGURATION_EXAMPLES.md** | Config templates |
| **TROUBLESHOOTING.md** | Problem solving |
| **PROJECT_SUMMARY.md** | Project overview |
| **CHANGELOG.md** | Version history |

## Support

- **Documentation**: See included markdown files
- **Issues**: GitHub repository
- **Marketplace**: VS Code Marketplace reviews
- **Email**: security@example.com (security issues)

## Remember!

1. Always enable approval for main/master branches
2. Exclude `.env` files and secrets
3. Test configuration before enabling auto-push
4. Review logs when something seems wrong
5. Start conservative, automate gradually

---

**Version**: 1.0.0
**Last Updated**: January 2026

Print this page and keep it handy! 📋
