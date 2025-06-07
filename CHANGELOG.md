# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2025-01-29

### Added
- Initial release of Rollbar Data Source Plugin for Grafana
- Support for querying Rollbar API endpoints:
  - **Occurrences**: Individual error instances with detailed context
  - **Items**: Grouped error items with aggregated statistics  
  - **Occurrence Counts**: Time-series data for trend analysis
  - **Top Active Items**: Most problematic errors for prioritization
- Comprehensive filtering options:
  - Environment (production, staging, etc.)
  - Error level (critical, error, warning, info, debug)
  - Status (active, resolved, muted)
  - Framework, assigned user, project ID
- Multi-project support via separate data source instances
- Rich error context including server info, user data, and stack traces
- Time-range aware queries with automatic bucket sizing
- User-friendly configuration interface with validation
- Comprehensive documentation and usage examples

### Features
- Real-time error monitoring and alerting capabilities
- Integration with Grafana dashboards and panels
- Support for Rollbar API rate limiting
- Detailed error analysis and debugging tools
- Project-specific API token management
