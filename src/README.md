<!-- This README file is going to be the one displayed on the Grafana.com website for your plugin. Uncomment and replace the content here before publishing.

Remove any remaining comments before publishing as these may be displayed on Grafana.com -->

# Rollbar Data Source Plugin for Grafana

This Grafana data source plugin allows you to query and visualize data from Rollbar, the error monitoring and crash reporting service.

## Features

- **Multiple Query Types**: Support for various Rollbar API endpoints
  - Occurrences: List individual error occurrences
  - Items: List grouped error items 
  - Occurrence Counts: Get time-series data of occurrence counts
  - Top Active Items: Get the most active error items

- **Flexible Filtering**: Filter data by:
  - Environment (production, staging, etc.)
  - Error level (critical, error, warning, info, debug)
  - Status (active, resolved, muted)
  - Framework
  - Assigned user
  - Project ID

## Prerequisites

- Grafana 10.4.0 or later
- A Rollbar account with API access
- A Rollbar read token (with `read` or `post_server_item` scope)

## Installation

1. Download the plugin files to your Grafana plugins directory
2. Restart Grafana
3. Go to Configuration > Data Sources in Grafana
4. Add a new data source and select "Rollbar"

## Configuration

> **Important**: Rollbar API tokens are project-specific. If you have multiple Rollbar projects, you'll need to create separate Grafana data source instances for each project, as each data source can only be configured with one API token.

### Required Settings

- **API Token**: Your Rollbar read token
  - Go to your Rollbar project settings
  - Navigate to Project Access Tokens
  - Create or copy a token with `read` scope
  - **Note**: Each API token is tied to a specific Rollbar project

### Optional Settings

- **Default Project ID**: Set a default project ID to use for all queries
  - This can be overridden in individual queries
  - Find your project ID in the Rollbar URL when viewing your project
  - Should match the project associated with your API token

## Usage

### Managing Multiple Rollbar Projects

If you need to monitor multiple Rollbar projects in Grafana:

1. **Create separate data sources** for each Rollbar project
2. **Name them clearly** (e.g., "Rollbar - Production", "Rollbar - Staging", "Rollbar - Mobile App")
3. **Configure each with its project-specific API token**
4. **Set the appropriate Project ID** for each data source
5. **Use different data sources** when creating dashboards for different projects

This approach ensures proper isolation and security between your different Rollbar projects.

### Query Types

#### 1. Occurrences
Lists individual error occurrences with detailed information including timestamps, error levels, environments, and error details.

**Best for**: Detailed error analysis, debugging specific issues

#### 2. Items  
Lists grouped error items with aggregated statistics like total occurrences, unique occurrences, and status.

**Best for**: Overview of error patterns, monitoring error trends

#### 3. Occurrence Counts
Provides time-series data showing the number of occurrences over time, grouped by hour.

**Best for**: Time-series dashboards, monitoring error rates over time

#### 4. Top Active Items
Shows the most active error items sorted by total occurrence count.

**Best for**: Identifying the most problematic errors, prioritizing fixes

### Filtering Options

- **Environment**: Filter by deployment environment (e.g., "production", "staging")
- **Level**: Filter by error severity (critical, error, warning, info, debug)
- **Status**: Filter by item status (active, resolved, muted)
- **Framework**: Filter by application framework (e.g., "rails", "django", "express")
- **Assigned User**: Filter by assigned user ID
- **Project ID**: Override the default project ID for this query

## Example Dashboards

### Error Monitoring Dashboard

1. **Time Series Panel** with "Occurrence Counts" query type
   - Shows error trends over time
   - Filter by environment=production and level=error

2. **Table Panel** with "Top Active Items" query type  
   - Shows most problematic errors
   - Helps prioritize fixes

3. **Stat Panel** with "Items" query type
   - Shows total number of active errors
   - Use aggregation to count rows

### Detailed Error Analysis

1. **Table Panel** with "Occurrences" query type
   - Shows recent error occurrences
   - Useful for debugging specific issues

2. **Pie Chart** with "Items" query type grouped by level
   - Shows distribution of error severity

## API Rate Limits

Be aware of Rollbar's API rate limits:
- 5,000 requests per hour for read tokens
- Consider caching strategies for high-frequency dashboards

## Troubleshooting

### Common Issues

1. **"Cannot connect to Rollbar API"**
   - Verify your API token is correct and has proper permissions
   - Check that your Grafana instance can reach api.rollbar.com

2. **No data returned**
   - Verify the project ID is correct
   - Check that your filters aren't too restrictive
   - Ensure there's data in the selected time range

3. **Permission errors**
   - Ensure your API token has `read` scope
   - Verify you have access to the specified project

### Getting Help

- Check the Rollbar API documentation: https://docs.rollbar.com/reference/
- Review Grafana logs for detailed error messages
- Verify your query parameters match Rollbar's API requirements
