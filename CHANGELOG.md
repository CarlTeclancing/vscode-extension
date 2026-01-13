# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-12

### Added
- Initial release of Auto Git Workflow
- File system monitoring with meaningful change detection
- Intelligent commit message generation based on code analysis
- Automatic file staging with Git integration
- Configurable automatic commit and push operations
- Rate limiting to prevent runaway commits
- Approval workflow for safety-conscious users
- Status bar indicator with real-time updates
- Comprehensive logging system with configurable levels
- Security utilities for safe file and input handling
- Support for excluding sensitive files
- Dry-run mode for configuration testing
- Template-based commit message generation
- Support for conventional commit format
- Debouncing for performance optimization

### Features
- **File Monitoring**: Real-time detection of file changes
- **Change Detection**: Smart analysis to distinguish meaningful changes from timestamps
- **Auto Staging**: Automatic file staging based on configured patterns
- **Message Generation**: Context-aware commit message generation
- **Git Integration**: Native Git operations using simple-git
- **Approval Workflow**: Optional user approval for all operations
- **Rate Limiting**: Configurable limits on commits per hour
- **Logging**: Comprehensive logging for debugging and auditing
- **Configuration**: Highly customizable settings for different workflows
- **Security**: Secure credential storage and input validation

### Configuration Options
- `enabled`: Enable/disable extension (default: false)
- `autoCommit`: Automatic commit (default: false)
- `autoPush`: Automatic push (default: false)
- `requireApproval`: Require user approval (default: true)
- `debounceDelay`: Debounce delay in ms (default: 5000)
- `maxCommitsPerHour`: Rate limit (default: 20)
- `includePatterns`: Glob patterns to monitor
- `excludePatterns`: Glob patterns to exclude
- `commitMessageTemplate`: Message template
- `logLevel`: Logging level (debug, info, warn, error)
- `dryRun`: Preview without executing (default: false)

### Commands
- `Auto Git Workflow: Enable`
- `Auto Git Workflow: Disable`
- `Auto Git Workflow: Toggle Auto Commit`
- `Auto Git Workflow: Show Status`
- `Auto Git Workflow: View Settings`

### Documentation
- Complete user guide in README.md
- Security policy in SECURITY.md
- Development guide in DEVELOPMENT.md
- Configuration examples in CONFIGURATION_EXAMPLES.md

### Security
- Secure credential storage using VS Code secrets
- Input sanitization for preventing injection attacks
- File path validation to prevent directory traversal
- Commit message validation
- Safe Git operations (no force push)
- Rate limiting for abuse prevention

### Known Limitations
- Requires Git to be installed and configured
- Works with GitHub and Git-compatible remotes
- Limited to workspace folders
- No GPG signature support yet
- No multiple remote support yet

### Dependencies
- simple-git (3.20.0+) - Git operations
- diff (5.1.0+) - Change analysis

## Future Releases

### [1.1.0] (Planned)
- GPG signature support
- Multiple remote support
- Advanced AI with model selection
- Commit message templates library
- Issue tracking integration

### [1.2.0] (Planned)
- Webhook support
- Analytics dashboard
- Team collaboration features
- Branch protection checks

### [2.0.0] (Planned)
- Full rewrite with enhanced performance
- Extended Git provider support
- Advanced security features
- Professional grade audit logging

---

## Release Notes

### Version 1.0.0 (Current)

The first production release of Auto Git Workflow with:
- Core functionality for automatic Git workflow management
- Comprehensive security features
- Extensive configuration options
- Professional-grade documentation

Suitable for development, testing, and non-critical production environments.

### Migration Guide

N/A - First release

### Breaking Changes

N/A - First release

### Deprecations

None at this time

### Removed

N/A - First release

---

## Version History

| Version | Release Date | Status | End of Life |
|---------|-------------|--------|------------|
| 1.0.0 | 2026-01-12 | Stable | TBD |
| 0.x.x | N/A | Pre-release | Retired |

---

## Contributing

When adding changes, please:

1. Update this file with your changes
2. Follow [Conventional Commits](https://www.conventionalcommits.org/)
3. Include issue numbers when applicable
4. Document breaking changes clearly

### Change Categories

- **Added**: New features
- **Changed**: Changes to existing functionality
- **Deprecated**: Soon-to-be removed features
- **Removed**: Removed features
- **Fixed**: Bug fixes
- **Security**: Security fixes and improvements

---

## Reporting Issues

If you find a bug or have a feature request:

1. Check existing issues first
2. Provide detailed reproduction steps
3. Include VS Code version
4. Include extension version
5. Attach relevant logs

---

**Last Updated**: 2026-01-12
**Current Version**: 1.0.0
