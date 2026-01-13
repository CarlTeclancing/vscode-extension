# Security Policy

## Overview

Auto Git Workflow is designed with security as a core principle. This document outlines security features, best practices, and guidelines.

## Security Features

### 1. Secure Credential Storage

**✓ Implemented:**
- API keys stored in VS Code secret storage (encrypted)
- Secrets NOT stored in plain text in settings
- Credentials isolated per workspace

**Usage:**
```json
// settings.json - DO NOT store API keys here
{
  "autoGitWorkflow.openaiApiKey": ""  // Leave empty!
}

// VS Code will prompt to store credentials securely
```

### 2. Input Validation & Sanitization

**✓ Implemented:**
- All user inputs sanitized to prevent injection
- Dangerous shell characters removed
- Length limits enforced
- Path traversal checks

**Code example:**
```typescript
import { SecurityManager } from './utils/securityManager';

const safeInput = SecurityManager.sanitizeInput(userInput);
```

### 3. Commit Message Validation

**✓ Implemented:**
- Message length limits (3-100 characters)
- Rejects suspicious patterns (WIP, DEBUG, etc.)
- Warns on vague messages
- Conventional commit format enforcement

### 4. File Access Control

**✓ Implemented:**
- Blocks access outside workspace
- Excludes sensitive directories by default
- Respects file permissions
- No access to `.git`, `.env`, or credentials

**Default exclusions:**
```json
{
  "autoGitWorkflow.excludePatterns": [
    "node_modules/**",
    ".git/**",
    ".env*",
    "**/*.key",
    "**/*.pem",
    "**/secrets/**"
  ]
}
```

### 5. Git Operation Safety

**✓ Implemented:**
- No force push support
- No reset/rebase operations
- Only commits to current branch
- Rate limiting prevents runaway commits
- Requires explicit push approval

**Disabled operations:**
```typescript
// These operations are NOT supported:
// - git push --force
// - git reset
// - git rebase
// - git clean -fd
```

### 6. Rate Limiting

**✓ Implemented:**
- Configurable max commits per hour (default: 20)
- Tracks commit timestamps
- Blocks operations when limit exceeded
- User notification on rate limit

```json
{
  "autoGitWorkflow.maxCommitsPerHour": 20
}
```

### 7. Approval Workflow

**✓ Implemented:**
- Optional but recommended approval for all operations
- Shows affected files before committing
- Shows commit message for review
- Shows push confirmation separately

```json
{
  "autoGitWorkflow.requireApproval": true
}
```

### 8. Audit Logging

**✓ Implemented:**
- Comprehensive operation logging
- Timestamp on all entries
- Severity levels (debug, info, warn, error)
- All Git operations logged
- User approvals recorded

**Access logs:**
1. View > Output
2. Select "Auto Git Workflow"

### 9. Configuration Validation

**✓ Implemented:**
- Settings validated on startup
- Invalid configurations reported
- Warnings on suspicious settings
- Fallbacks to safe defaults

## Best Practices

### For Users

1. **Enable Approval Workflow**
   ```json
   {
     "autoGitWorkflow.requireApproval": true
   }
   ```
   Always review changes before committing to main/master.

2. **Use File Exclusions**
   ```json
   {
     "autoGitWorkflow.excludePatterns": [
       "**/.env*",
       "**/secrets/**",
       "**/*.key",
       "**/config/private/**"
     ]
   }
   ```

3. **Store Secrets Securely**
   - Never commit `.env` files
   - Use VS Code secret storage for API keys
   - Use environment variables for sensitive data

4. **Review Logs Regularly**
   - Check "Auto Git Workflow" output for unexpected activity
   - Verify all commits are intended
   - Monitor for errors

5. **Disable in Production**
   - Only enable in development/staging
   - Never enable on production branch
   - Use manual workflows for main/master

6. **Set Reasonable Rate Limits**
   ```json
   {
     "autoGitWorkflow.maxCommitsPerHour": 10
   }
   ```

### For Developers

1. **API Key Handling**
   ```typescript
   // ✓ CORRECT
   const key = await context.secrets.get('openaiApiKey');
   
   // ✗ WRONG
   const key = vscode.workspace.getConfiguration().get('openaiApiKey');
   ```

2. **Input Sanitization**
   ```typescript
   // ✓ CORRECT
   const safe = SecurityManager.sanitizeInput(userInput);
   
   // ✗ WRONG
   exec(`git commit -m "${userMessage}"`);
   ```

3. **Error Handling**
   ```typescript
   try {
     await gitManager.push();
   } catch (error) {
     logger.error('Push failed', error);
     vscode.window.showErrorMessage(`Error: ${error.message}`);
   }
   ```

4. **Path Validation**
   ```typescript
   // ✓ CORRECT
   if (!SecurityManager.isSafeFilePath(filePath, workspaceRoot)) {
     throw new Error('Unsafe file path');
   }
   
   // ✗ WRONG
   await fs.read(userProvidedPath);
   ```

## Security Checklist

Before using this extension, verify:

- [ ] Git is installed: `git --version`
- [ ] Git credentials configured: `git config user.email`
- [ ] Remote is secure (HTTPS or SSH)
- [ ] `.env` files are in `.gitignore`
- [ ] Approval workflow enabled for main/master
- [ ] File exclusions configured for sensitive files
- [ ] API keys stored securely (not in settings)
- [ ] Rate limits configured appropriately
- [ ] Logs are reviewed regularly
- [ ] Extension disabled when not needed

## Vulnerability Reporting

If you discover a security vulnerability:

1. **Do NOT** open a public GitHub issue
2. Email security@example.com with:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

We will:
- Acknowledge receipt within 48 hours
- Investigate the vulnerability
- Develop and test a fix
- Release a patched version
- Credit the reporter (if desired)

## Compliance

This extension follows:

- **OWASP Top 10** security guidelines
- **CWE** best practices
- **NIST** security recommendations
- **Microsoft** security policies for extensions

## Third-Party Dependencies

### simple-git (3.20.0+)
- Used for Git operations
- Well-maintained by community
- No known security vulnerabilities
- Active security monitoring

### diff (5.1.0+)
- Used for analyzing file changes
- Minimal functionality
- No security-sensitive operations
- Regularly updated

## Data Handling

### What We DO:
- ✓ Read file contents for change detection
- ✓ Read Git diffs for message generation
- ✓ Store settings locally
- ✓ Execute Git commands locally

### What We DON'T:
- ✗ Send code to external servers
- ✗ Store user data
- ✗ Track user behavior
- ✗ Share configuration
- ✗ Access clipboard or history

### Optional AI Features:
- ✓ Only if explicitly enabled
- ✓ Requires explicit API key
- ✓ Can be used with local models
- ✓ User controls data transmission

## Testing

Security is tested via:

- Unit tests for validation functions
- Integration tests for Git operations
- Static analysis (TypeScript strict mode)
- Manual security review
- Community vulnerability scanning

Run tests:
```bash
npm test
```

## Updates & Patches

- Security patches released within 24-48 hours
- Minor updates within 1-2 weeks
- Major updates reviewed for security implications
- All changes logged in CHANGELOG.md

## Support

For security questions or concerns:
- Email: security@example.com
- GitHub Issues (non-critical): github.com/username/repo/issues
- VS Code Extension: Rating & reviews

---

**Last Updated:** January 2026
**Version:** 1.0.0
