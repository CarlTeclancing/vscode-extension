# Troubleshooting Guide

## Common Issues and Solutions

### 1. Extension Not Activating

#### Symptoms
- Extension doesn't load on VS Code startup
- Commands not available in command palette
- No status bar item visible

#### Diagnosis
```bash
# Check if Git is initialized in workspace
git rev-parse --git-dir

# Check extension version in VS Code
# Help > About
```

#### Solutions

1. **Ensure .git folder exists**
   ```bash
   # Initialize Git if not present
   git init
   git config user.email "you@example.com"
   git config user.name "Your Name"
   ```

2. **Reload VS Code**
   - Press `Ctrl+Shift+P`
   - Type "Reload Window"
   - Press Enter

3. **Check extension logs**
   - View > Output > Select "Auto Git Workflow"
   - Look for error messages

4. **Reinstall extension**
   ```bash
   # Remove extension
   rm -r ~/.vscode/extensions/auto-git-workflow*
   
   # Reinstall from marketplace
   # Or from source: npm install && npm run compile
   ```

---

### 2. File Changes Not Detected

#### Symptoms
- Extension enabled but no activity
- No commit messages generated
- Files not staged

#### Causes
- Debounce delay too high
- File patterns not matching
- Git not properly initialized

#### Solutions

1. **Check if monitoring is active**
   ```
   > Auto Git Workflow: Show Status
   ```

2. **Verify file patterns**
   ```json
   {
     "autoGitWorkflow.includePatterns": ["**/*"],
     "autoGitWorkflow.excludePatterns": []
   }
   ```

3. **Lower debounce delay temporarily**
   ```json
   {
     "autoGitWorkflow.debounceDelay": 2000
   }
   ```

4. **Enable debug logging**
   ```json
   {
     "autoGitWorkflow.logLevel": "debug"
   }
   ```
   
   Then check logs: View > Output > Auto Git Workflow

5. **Test with file modification**
   - Create a new file in `src/` directory
   - Modify an existing file
   - Wait for debounce delay
   - Check logs for activity

---

### 3. Git Operations Failing

#### Error: "Git not found"

**Solution:**
```bash
# Install Git if not present
# macOS
brew install git

# Ubuntu/Debian
sudo apt-get install git

# Windows
# Download from https://git-scm.com

# Verify installation
git --version
```

#### Error: "Not a git repository"

**Solution:**
```bash
# Initialize repository
git init

# Configure Git
git config user.email "you@example.com"
git config user.name "Your Name"

# Create initial commit
git add .
git commit -m "Initial commit"
```

#### Error: "Permission denied"

**Solution:**
```bash
# Check file permissions
ls -la

# Check Git credentials
git config --list

# For HTTPS, ensure credentials are stored
# For SSH, verify keys are set up
ssh-keygen -t ed25519 -C "your_email@example.com"
ssh-add ~/.ssh/id_ed25519
```

#### Error: "Authentication failed"

**Solution:**
```bash
# For GitHub HTTPS
# Generate personal access token at https://github.com/settings/tokens
# Store credentials:
# Windows
git config --global credential.helper manager-core

# macOS
git config --global credential.helper osxkeychain

# Linux
git config --global credential.helper store
```

---

### 4. Commits Not Pushing

#### Symptoms
- Commits created but not pushed
- No error messages
- `autoPush` enabled but nothing happens

#### Solutions

1. **Verify remote configuration**
   ```bash
   git remote -v
   ```
   
   Output should show:
   ```
   origin  https://github.com/user/repo.git (fetch)
   origin  https://github.com/user/repo.git (push)
   ```

2. **Check authentication**
   ```bash
   # Test SSH connection
   ssh -T git@github.com
   
   # Test HTTPS
   git ls-remote https://github.com/user/repo.git
   ```

3. **Verify push permissions**
   - Check if you have write access to repository
   - Check if branch is protected

4. **Enable push explicitly**
   ```json
   {
     "autoGitWorkflow.autoPush": true,
     "autoGitWorkflow.requireApproval": true
   }
   ```

5. **Check for uncommitted changes blocking push**
   ```bash
   git status
   git log --oneline -5
   ```

---

### 5. Rate Limiting Triggered

#### Error
"Rate limit exceeded for automatic commits"

#### Causes
- Too many changes in short period
- Debounce delay too low
- Too many files changing rapidly

#### Solutions

1. **Increase rate limit**
   ```json
   {
     "autoGitWorkflow.maxCommitsPerHour": 30
   }
   ```

2. **Increase debounce delay**
   ```json
   {
     "autoGitWorkflow.debounceDelay": 10000
   }
   ```

3. **Reduce number of monitored files**
   ```json
   {
     "autoGitWorkflow.includePatterns": ["src/**"]
   }
   ```

4. **Disable auto-commit temporarily**
   ```json
   {
     "autoGitWorkflow.autoCommit": false
   }
   ```

---

### 6. Unstaged Changes Accumulating

#### Symptoms
- Changes detected but not staged
- Large number of files in git status
- Commit message not generated

#### Solutions

1. **Manually stage all changes**
   ```bash
   git add .
   git status
   ```

2. **Check exclude patterns**
   ```json
   {
     "autoGitWorkflow.excludePatterns": []
   }
   ```

3. **Disable temporarily and clean up**
   ```bash
   # Disable extension
   # Manual cleanup
   git reset HEAD .
   git checkout -- .
   # Re-enable extension
   ```

4. **Check for binary files**
   ```bash
   git add -p  # Interactive add
   git diff --cached
   ```

---

### 7. Performance Issues

#### Symptoms
- VS Code slowing down
- CPU/Memory usage high
- Extension consuming resources

#### Solutions

1. **Increase debounce delay**
   ```json
   {
     "autoGitWorkflow.debounceDelay": 15000
   }
   ```

2. **Reduce monitored files**
   ```json
   {
     "autoGitWorkflow.includePatterns": ["src/**", "lib/**"],
     "autoGitWorkflow.excludePatterns": ["node_modules/**", "dist/**"]
   }
   ```

3. **Disable unnecessary features**
   ```json
   {
     "autoGitWorkflow.autoCommit": false,
     "autoGitWorkflow.autoPush": false,
     "autoGitWorkflow.requireApproval": true
   }
   ```

4. **Disable AI features**
   ```json
   {
     "autoGitWorkflow.useAI": false
   }
   ```

5. **Disable debug logging**
   ```json
   {
     "autoGitWorkflow.logLevel": "warn"
   }
   ```

---

### 8. Commit Messages Not Generated

#### Symptoms
- Files staged but no commit message
- Error in logs about message generation
- Generic/fallback messages only

#### Solutions

1. **Check template configuration**
   ```json
   {
     "autoGitWorkflow.commitMessageTemplate": "{type}: {description}"
   }
   ```

2. **Verify file diffs are readable**
   ```bash
   git diff
   git diff --staged
   ```

3. **Check for large binary files**
   ```bash
   git ls-files -s | grep "^100000"
   ```

4. **Temporarily use fallback messages**
   ```json
   {
     "autoGitWorkflow.useAI": false
   }
   ```

5. **Enable debug logging**
   ```json
   {
     "autoGitWorkflow.logLevel": "debug"
   }
   ```

---

### 9. API Key Issues

#### Error: "Invalid API key"

**Solution:**
```bash
# Don't store keys in settings.json
# Use VS Code secret storage instead

# Remove from settings
# Delete autoGitWorkflow.openaiApiKey

# Extension will prompt to store securely
```

#### API key not found

**Solution:**
1. Open Command Palette
2. "Auto Git Workflow: View Settings"
3. Leave `openaiApiKey` empty
4. Extension will prompt to store

#### AI generation not working

**Solution:**
- Verify internet connection
- Check API key validity at https://platform.openai.com/account/api-keys
- Check account has available tokens
- Fall back to template-based generation:
  ```json
  {
    "useAI": false
  }
  ```

---

### 10. Approval Workflow Issues

#### Dialogs not appearing

**Solutions:**
1. Verify approval is enabled
   ```json
   {
     "autoGitWorkflow.requireApproval": true
   }
   ```

2. Check notification settings
   - VS Code > Settings > Notifications
   - Ensure notifications are enabled

3. Increase timeout
   - Dialogs disappear after 5 minutes
   - Keep VS Code window focused

#### Can't approve commits

**Solutions:**
1. Click on the notification message
2. Use keyboard shortcuts
3. Check logs for approval failures

---

### 11. Dry Run Not Working

#### Expected behavior not shown

**Solutions:**
1. Enable dry-run mode
   ```json
   {
     "autoGitWorkflow.dryRun": true
   }
   ```

2. Check logs for dry-run output
   View > Output > Auto Git Workflow

3. Enable debug logging
   ```json
   {
     "autoGitWorkflow.logLevel": "debug"
   }
   ```

4. Verify file changes occurred

---

### 12. Workspace Settings Not Applied

#### Changes not taking effect

**Solutions:**
1. **Reload VS Code**
   - `Ctrl+Shift+P` > "Reload Window"

2. **Check configuration level**
   - Settings > User vs Workspace
   - Workspace settings override user settings

3. **Verify JSON syntax**
   - Check `.vscode/settings.json` for errors
   - Use JSON validator online if needed

4. **Clear cache**
   ```bash
   # Close VS Code
   rm -rf ~/.vscode/extensions/auto-git-workflow*
   # Reopen and reinstall
   ```

---

## Getting Help

### Collecting Diagnostic Information

```bash
# VS Code version
code --version

# Git version
git --version

# Git configuration
git config --list

# Repository status
git status
git log --oneline -5

# Extension logs
# View > Output > Auto Git Workflow > Select all > Copy
```

### Creating an Issue

Include:
1. VS Code version
2. Extension version
3. Git version
4. Relevant configuration (without secrets)
5. Error logs from Output panel
6. Minimal reproduction steps
7. Expected vs actual behavior

### Support Channels

- **GitHub Issues**: GitHub repo issues page
- **VS Code Marketplace**: Extension reviews
- **Documentation**: README.md, SECURITY.md

---

## Performance Tuning

### For Low-End Systems

```json
{
  "autoGitWorkflow.debounceDelay": 10000,
  "autoGitWorkflow.maxCommitsPerHour": 5,
  "autoGitWorkflow.logLevel": "warn",
  "autoGitWorkflow.includePatterns": ["src/**"],
  "autoGitWorkflow.excludePatterns": ["node_modules/**", "dist/**", "build/**"]
}
```

### For High-Activity Repositories

```json
{
  "autoGitWorkflow.debounceDelay": 3000,
  "autoGitWorkflow.maxCommitsPerHour": 50,
  "autoGitWorkflow.minChangeThreshold": 3,
  "autoGitWorkflow.logLevel": "info"
}
```

---

## Advanced Debugging

### Enable VS Code Extension Host Debugging

1. Open extension folder in VS Code
2. Press `F5` to start debugging
3. Set breakpoints in source code
4. Step through execution

### Monitor Git Commands

```bash
# Enable Git tracing
export GIT_TRACE=1
export GIT_TRACE_PERFORMANCE=1
code .
```

### Check System Resources

```bash
# Monitor CPU and memory
top
# or
htop
```

---

**Last Updated**: January 2026
**Version**: 1.0.0
