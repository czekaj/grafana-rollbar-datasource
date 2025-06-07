# Rollbar Data Source Plugin for Grafana

A Grafana data source plugin that enables you to query and visualize error monitoring data from Rollbar directly in your Grafana dashboards.

## Overview

This plugin provides seamless integration between Rollbar's error monitoring service and Grafana, allowing you to:

- Monitor error trends and patterns over time
- Create alerts based on error thresholds  
- Correlate errors with other metrics in unified dashboards
- Track error resolution progress and team performance

## Features

### Query Types
- **Occurrences**: Individual error instances with detailed context
- **Items**: Grouped error items with aggregated statistics
- **Occurrence Counts**: Time-series data for trend analysis
- **Top Active Items**: Most problematic errors for prioritization

### Filtering & Analysis
- Filter by environment, error level, framework, and more
- Support for multiple Rollbar projects via separate data sources
- Rich error context including server info, user data, and stack traces
- Time-range aware queries with automatic bucket sizing

## Prerequisites

- Grafana 10.4.0 or later
- Rollbar account with API access
- Rollbar read token (`read` or `post_server_item` scope)

## Installation

### From Release (Recommended)

1. Download the latest release from the [releases page](https://github.com/czekaj/grafana-rollbar-datasource/releases)
2. Extract to your Grafana plugins directory:
   ```bash
   # Default locations:
   # Linux: /var/lib/grafana/plugins/
   # macOS: /usr/local/var/lib/grafana/plugins/
   # Windows: data/plugins/ (relative to Grafana installation)
   
   unzip rollbar-datasource-*.zip -d /var/lib/grafana/plugins/
   ```
3. Restart Grafana
4. Go to Configuration > Data Sources > Add data source
5. Select "Rollbar" from the list

### Development Installation

Clone and build the plugin locally:

```bash
git clone https://github.com/czekaj/grafana-rollbar-datasource.git
cd grafana-rollbar-datasource
npm install
npm run build
```

## Configuration

### Data Source Setup

1. **API Token**: Get your Rollbar read token
   - Go to your Rollbar project → Settings → Project Access Tokens
   - Create or copy a token with `read` scope

2. **Project ID**: Find your Rollbar project ID
   - Available in your Rollbar project URL: `rollbar.com/YourAccount/projects/PROJECT_ID/`

3. **Multiple Projects**: Create separate data source instances for each Rollbar project
   - Each API token is project-specific
   - Name them clearly (e.g., "Rollbar - Production", "Rollbar - Staging")

### Example Configuration

```yaml
apiVersion: 1
datasources:
  - name: Rollbar Production
    type: peppermintengineering-rollbar-datasource
    access: proxy
    url: https://api.rollbar.com/api/1/
    jsonData:
      projectId: "123456"
    secureJsonData:
      apiKey: "your-rollbar-read-token"
```

## Usage Examples

### Error Rate Monitoring

Create a time-series panel with "Occurrence Counts" to monitor error rates:

```
Query Type: Occurrence Counts
Environment: production
Level: error
Time Range: Last 24 hours
```

### Error Prioritization

Use "Top Active Items" in a table panel to identify critical issues:

```
Query Type: Top Active Items
Environment: production
Level: error,critical
```

### Detailed Error Analysis

Combine "Occurrences" and "Items" queries for comprehensive error investigation:

```
Query Type: Occurrences
Environment: production
Framework: rails
Level: error
```

## Development

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Development mode** (with file watching)
   ```bash
   npm run dev
   ```

3. **Production build**
   ```bash
   npm run build
   ```

4. **Run tests**
   ```bash
   npm run test
   ```

5. **Development server** (Docker-based Grafana instance)
   ```bash
   npm run server
   ```

6. **E2E tests**
   ```bash
   npm run e2e
   ```

### Project Structure

```
├── src/
│   ├── components/          # React components
│   │   ├── ConfigEditor.tsx # Data source configuration UI
│   │   └── QueryEditor.tsx  # Query builder UI
│   ├── datasource.ts        # Main data source implementation
│   ├── types.ts            # TypeScript interfaces
│   └── module.ts           # Plugin entry point
├── dist/                   # Built plugin files
└── tests/                  # Test files
```

### API Integration

The plugin integrates with these Rollbar API endpoints:

- `GET /api/1/instances` - Individual occurrences
- `GET /api/1/items` - Grouped error items  
- `POST /api/1/reports/occurrence_counts` - Time-series counts
- `GET /api/1/reports/top_active_items` - Most active errors

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a pull request

### Guidelines

- Follow TypeScript best practices
- Add tests for new functionality
- Update documentation as needed
- Ensure all tests pass before submitting

## Troubleshooting

### Common Issues

**"Cannot connect to Rollbar API"**
- Verify API token has correct permissions
- Check network connectivity to `api.rollbar.com`
- Ensure token matches the configured project ID

**No data returned**
- Verify project ID is correct
- Check time range has data
- Review filter settings (environment, level, etc.)

**Rate limiting**
- Rollbar allows 5,000 requests/hour for read tokens
- Consider longer refresh intervals for high-frequency dashboards

### Debug Mode

Enable debug logging in Grafana:
```bash
# Add to grafana.ini
[log]
level = debug
filters = plugins.rollbar-datasource:debug
```

## License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.

## Support

- 📖 [Documentation](src/README.md)
- 🐛 [Issue Tracker](https://github.com/czekaj/grafana-rollbar-datasource/issues)
- 💬 [Discussions](https://github.com/czekaj/grafana-rollbar-datasource/discussions)
- 📧 [Contact](https://github.com/czekaj)

## Acknowledgments

- Built with [@grafana/create-plugin](https://github.com/grafana/plugin-tools)
- Rollbar API documentation and support
- Grafana community for plugin development resources
