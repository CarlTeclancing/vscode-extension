# Development Guide

## Project Structure

```
auto-git-workflow/
├── src/
│   ├── extension.ts              # Main extension entry point
│   ├── config/
│   │   └── configManager.ts      # Configuration management
│   ├── git/
│   │   └── gitManager.ts         # Git operations wrapper
│   ├── monitors/
│   │   └── fileMonitor.ts        # File system monitoring
│   ├── ai/
│   │   └── commitMessageGenerator.ts  # Message generation
│   ├── ui/
│   │   └── statusBar.ts          # Status bar UI
│   └── utils/
│       ├── logger.ts             # Logging utility
│       └── securityManager.ts    # Security utilities
├── package.json                  # Dependencies and scripts
├── tsconfig.json                 # TypeScript configuration
├── README.md                     # User documentation
├── SECURITY.md                   # Security guidelines
└── DEVELOPMENT.md               # This file
```

## Setup

### Prerequisites

- Node.js 16+
- npm 8+
- Git 2.30+
- Visual Studio Code 1.84+

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd auto-git-workflow

# Install dependencies
npm install

# Compile TypeScript
npm run compile
```

## Development Workflow

### Building

```bash
# Compile TypeScript once
npm run compile

# Watch for changes and recompile
npm run watch
```

### Testing Locally

1. Open the extension folder in VS Code
2. Press `F5` to start debugging
3. A new VS Code window opens with the extension loaded
4. Test functionality in the debug window
5. Check logs: View > Output > Auto Git Workflow

### Running Tests

```bash
npm test
```

### Linting

```bash
npm run lint
```

## Adding Features

### Adding a New Command

1. Define in `src/extension.ts`:

```typescript
vscode.commands.registerCommand('auto-git-workflow.myCommand', async () => {
  // Implementation
});
```

2. Add to `package.json` contributions:

```json
{
  "contributes": {
    "commands": [
      {
        "command": "auto-git-workflow.myCommand",
        "title": "My Command"
      }
    ]
  }
}
```

### Adding a Configuration Option

1. Define in `package.json` contributions:

```json
{
  "contributes": {
    "configuration": [
      {
        "title": "Auto Git Workflow",
        "properties": {
          "autoGitWorkflow.myOption": {
            "type": "string",
            "default": "value",
            "description": "My option description"
          }
        }
      }
    ]
  }
}
```

2. Add getter in `src/config/configManager.ts`:

```typescript
getMyOption(): string {
  return this.getConfig().get<string>('myOption', 'default');
}
```

### Adding a New Manager Class

1. Create file: `src/managers/myManager.ts`

2. Implement the class:

```typescript
import { Logger } from '../utils/logger';

export class MyManager {
  constructor(private logger: Logger) {}

  async doSomething(): Promise<void> {
    this.logger.info('Doing something');
  }
}
```

3. Initialize in `src/extension.ts`:

```typescript
const myManager = new MyManager(logger);
```

## Code Style

### TypeScript

- Use strict mode (enabled in tsconfig.json)
- Use async/await over callbacks
- Add JSDoc comments for public methods
- Handle all errors explicitly

```typescript
// ✓ Good
async function doSomething(): Promise<string> {
  try {
    const result = await operation();
    return result;
  } catch (error) {
    logger.error('Operation failed', error);
    throw new Error(`Failed: ${error.message}`);
  }
}

// ✗ Bad
function doSomething() {
  return operation();
}
```

### Logging

- Use appropriate log levels:
  - `debug` - Detailed diagnostic info
  - `info` - General information
  - `warn` - Warning messages
  - `error` - Error messages

```typescript
logger.debug('Detailed info');
logger.info('Operation started');
logger.warn('Rate limit approaching');
logger.error('Operation failed', error);
```

### Error Handling

- Always catch and log errors
- Provide user feedback for important errors
- Use specific error messages

```typescript
try {
  await gitManager.push();
} catch (error) {
  logger.error('Push failed', error);
  vscode.window.showErrorMessage(
    `Push failed: ${error instanceof Error ? error.message : 'Unknown error'}`
  );
}
```

## Testing

### Unit Tests (To Implement)

Create tests in `src/test/`:

```typescript
import * as assert from 'assert';
import { ConfigManager } from '../config/configManager';

suite('ConfigManager', () => {
  test('should get enabled status', () => {
    const config = new ConfigManager();
    // Test implementation
  });
});
```

### Integration Tests

Test with actual Git repository:

```bash
# Create test repo
mkdir test-repo
cd test-repo
git init
git config user.email "test@example.com"
git config user.name "Test User"

# Create test files and run extension
```

## Performance Optimization

### Debouncing

File changes are debounced to prevent excessive processing:

```typescript
// Configurable in settings
"autoGitWorkflow.debounceDelay": 5000  // 5 seconds
```

### Caching

File content is cached to detect actual changes:

```typescript
this.lastContentCache.set(filePath, currentContent);
```

### Rate Limiting

Commits are rate-limited to prevent issues:

```typescript
"autoGitWorkflow.maxCommitsPerHour": 20
```

## Debugging

### Enable Debug Logging

```json
{
  "autoGitWorkflow.logLevel": "debug"
}
```

### View Logs

1. Open Output: `Ctrl+Shift+U`
2. Select "Auto Git Workflow" from dropdown
3. Review logs

### Debug in VS Code

1. Open extension folder
2. Press `F5` to start debugging
3. Set breakpoints in code
4. Use Debug Console to inspect variables

### Common Issues

**Extension not loading:**
- Check if `.git` folder exists in workspace
- Verify TypeScript compilation: `npm run compile`
- Check console errors: Help > Toggle Developer Tools

**File changes not detected:**
- Verify include/exclude patterns
- Check debounce delay isn't too high
- Enable debug logging

**Git operations failing:**
- Verify Git is installed: `git --version`
- Check Git config: `git config user.email`
- Review error logs

## Committing Changes

### Commit Message Format

Follow conventional commits:

```
<type>(<scope>): <subject>

<body>

<footer>
```

Examples:
- `feat(file-monitor): Add debouncing for file changes`
- `fix(git-manager): Handle authentication errors`
- `docs: Update configuration examples`
- `refactor(ui): Simplify status bar component`

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes
npm run compile
npm test

# Commit
git commit -m "feat: Add feature description"

# Push
git push origin feature/my-feature

# Create Pull Request
```

## Building for Distribution

### Package Extension

```bash
# Install vsce (VS Code Extension CLI)
npm install -g vsce

# Package
npm run package

# Output: auto-git-workflow-1.0.0.vsix
```

### Publish to Marketplace

```bash
# Create publisher (one-time)
vsce create-publisher your-publisher

# Publish
vsce publish
```

## Dependencies

### Production Dependencies

- **simple-git** (3.20.0+)
  - Provides Git command wrapper
  - Used for: staging, committing, pushing
  - Why: Type-safe Git operations

- **diff** (5.1.0+)
  - Analyzes file changes
  - Used for: Diff parsing
  - Why: Understand change content

### Dev Dependencies

- **@types/vscode** (1.84.0+)
  - VS Code API type definitions
  
- **typescript** (5.3.2+)
  - TypeScript compiler
  
- **eslint** (8.54.0+)
  - Code linting

- **@typescript-eslint/parser** (6.13.0+)
  - TypeScript ESLint support

## Troubleshooting Development

### Module Not Found

```bash
# Reinstall dependencies
rm -rf node_modules
npm install
npm run compile
```

### TypeScript Errors

```bash
# Check for compilation errors
npm run compile

# Fix with strict mode
# All errors must be resolved, no `any` types
```

### Extension Won't Load

1. Check `F5` debug output
2. Verify entry point in `package.json`
3. Check TypeScript compilation errors
4. Review extension logs

### Performance Issues

1. Add debouncing: Increase `debounceDelay`
2. Limit file patterns: Refine `includePatterns`
3. Disable features: Set `autoCommit` to false
4. Add logging: Set `logLevel` to debug

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/name`
3. Make changes and test
4. Run linter: `npm run lint`
5. Commit with conventional format
6. Push and create PR

## Resources

- [VS Code Extension API](https://code.visualstudio.com/api)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Git Command Reference](https://git-scm.com/docs)
- [Simple Git Docs](https://www.npmjs.com/package/simple-git)

## Support

For development questions:
- Review existing code and comments
- Check git commit history for context
- Open GitHub discussions
- Check documentation

---

**Last Updated:** January 2026
**Maintained by:** Auto Git Workflow Team
