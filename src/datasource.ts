import { getBackendSrv, isFetchError } from '@grafana/runtime';
import {
  CoreApp,
  DataQueryRequest,
  DataQueryResponse,
  DataSourceApi,
  DataSourceInstanceSettings,
  createDataFrame,
  FieldType,
  MutableDataFrame,
} from '@grafana/data';

import {
  RollbarQuery,
  RollbarDataSourceOptions,
  DEFAULT_QUERY,
  RollbarOccurrencesResponse,
  RollbarItemsResponse,
  RollbarOccurrence,
  RollbarItem
} from './types';
import { lastValueFrom } from 'rxjs';

export class DataSource extends DataSourceApi<RollbarQuery, RollbarDataSourceOptions> {
  baseUrl: string;
  defaultProjectId?: string;

  constructor(instanceSettings: DataSourceInstanceSettings<RollbarDataSourceOptions>) {
    super(instanceSettings);
    this.baseUrl = instanceSettings.url!;
    this.defaultProjectId = instanceSettings.jsonData.projectId;
  }

  getDefaultQuery(_: CoreApp): Partial<RollbarQuery> {
    return DEFAULT_QUERY;
  }

  filterQuery(query: RollbarQuery): boolean {
    // Always allow queries - queryType is required
    return !!query.queryType;
  }

  async query(options: DataQueryRequest<RollbarQuery>): Promise<DataQueryResponse> {
    const promises = options.targets.map(async (target) => {
      try {
        return await this.executeQuery(target, options);
      } catch (error) {
        console.error('Error executing Rollbar query:', error);
        return createDataFrame({
          refId: target.refId,
          fields: [],
          meta: {
            notices: [
              {
                severity: 'error',
                text: `Failed to execute query: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
          },
        });
      }
    });

    const data = await Promise.all(promises);
    return { data };
  }

  private async executeQuery(target: RollbarQuery, options: DataQueryRequest<RollbarQuery>): Promise<MutableDataFrame> {
    const { range } = options;
    const from = range!.from.valueOf();
    const to = range!.to.valueOf();

    switch (target.queryType) {
      case 'occurrences':
        return this.queryOccurrences(target, from, to);
      case 'items':
        return this.queryItems(target, from, to);
      case 'occurrence_counts':
        return this.queryOccurrenceCounts(target, from, to);
      case 'top_active_items':
        return this.queryTopActiveItems(target, from, to);
      default:
        throw new Error(`Unknown query type: ${target.queryType}`);
    }
  }

  private async queryOccurrences(target: RollbarQuery, from: number, to: number): Promise<MutableDataFrame> {
    const params = this.buildQueryParams(target);
    const response = await this.request<RollbarOccurrencesResponse>('/instances', params);

    if (response.data.err !== 0) {
      throw new Error('Rollbar API error');
    }

    const occurrences = response.data.result.instances;

    const frame = new MutableDataFrame({
      refId: target.refId,
      fields: [
        { name: 'time', type: FieldType.time },
        { name: 'id', type: FieldType.number },
        { name: 'item_id', type: FieldType.number },
        { name: 'project_id', type: FieldType.number },
        { name: 'level', type: FieldType.string },
        { name: 'environment', type: FieldType.string },
        { name: 'language', type: FieldType.string },
        { name: 'framework', type: FieldType.string },
        { name: 'title', type: FieldType.string },
        { name: 'uuid', type: FieldType.string },
        { name: 'server_host', type: FieldType.string },
        { name: 'server_root', type: FieldType.string },
        { name: 'notifier_name', type: FieldType.string },
        { name: 'notifier_version', type: FieldType.string },
        { name: 'billable', type: FieldType.number },
      ],
    });

    occurrences.forEach((occurrence: RollbarOccurrence) => {
      frame.add({
        time: occurrence.timestamp * 1000, // Convert to milliseconds
        id: occurrence.id,
        item_id: occurrence.item_id,
        project_id: occurrence.project_id,
        level: occurrence.data.level,
        environment: occurrence.data.environment,
        language: occurrence.data.language,
        framework: occurrence.data.framework,
        title: occurrence.data.body?.message?.body || occurrence.data.body?.trace?.exception?.class || 'Unknown',
        uuid: occurrence.data.uuid,
        server_host: occurrence.data.server?.host || '',
        server_root: occurrence.data.server?.root || '',
        notifier_name: occurrence.data.notifier?.name || '',
        notifier_version: occurrence.data.notifier?.version || '',
        billable: occurrence.billable,
      });
    });

    return frame;
  }

  private async queryItems(target: RollbarQuery, from: number, to: number): Promise<MutableDataFrame> {
    const params = this.buildQueryParams(target);
    const response = await this.request<RollbarItemsResponse>('/items', params);

    if (response.data.err !== 0) {
      throw new Error('Rollbar API error');
    }

    const items = response.data.result.items;

    const frame = new MutableDataFrame({
      refId: target.refId,
      fields: [
        { name: 'time', type: FieldType.time },
        { name: 'id', type: FieldType.number },
        { name: 'title', type: FieldType.string },
        { name: 'level', type: FieldType.string },
        { name: 'environment', type: FieldType.string },
        { name: 'status', type: FieldType.string },
        { name: 'total_occurrences', type: FieldType.number },
        { name: 'unique_occurrences', type: FieldType.number },
        { name: 'last_occurrence_timestamp', type: FieldType.time },
        { name: 'first_occurrence_timestamp', type: FieldType.time },
      ],
    });

    items.forEach((item: RollbarItem) => {
      frame.add({
        time: item.last_occurrence_timestamp * 1000,
        id: item.id,
        title: item.title,
        level: item.level,
        environment: item.environment,
        status: item.status,
        total_occurrences: item.total_occurrences,
        unique_occurrences: item.unique_occurrences,
        last_occurrence_timestamp: item.last_occurrence_timestamp * 1000,
        first_occurrence_timestamp: item.first_occurrence_timestamp * 1000,
      });
    });

    return frame;
  }

  private async queryOccurrenceCounts(target: RollbarQuery, from: number, to: number): Promise<MutableDataFrame> {
    // This would typically be a POST request to /reports/occurrence_counts
    // For now, we'll simulate it by grouping occurrences by time
    const params = this.buildQueryParams(target);
    const response = await this.request<RollbarOccurrencesResponse>('/instances', params);

    if (response.data.err !== 0) {
      throw new Error('Rollbar API error');
    }

    const occurrences = response.data.result.instances;

    // Group occurrences by hour
    const counts: { [key: number]: number } = {};
    occurrences.forEach((occurrence: RollbarOccurrence) => {
      const hourTimestamp = Math.floor(occurrence.timestamp / 3600) * 3600;
      counts[hourTimestamp] = (counts[hourTimestamp] || 0) + 1;
    });

    const frame = new MutableDataFrame({
      refId: target.refId,
      fields: [
        { name: 'time', type: FieldType.time },
        { name: 'count', type: FieldType.number },
      ],
    });

    Object.entries(counts).forEach(([timestamp, count]) => {
      frame.add({
        time: parseInt(timestamp) * 1000,
        count: count,
      });
    });

    return frame;
  }

  private async queryTopActiveItems(target: RollbarQuery, from: number, to: number): Promise<MutableDataFrame> {
    const params = this.buildQueryParams(target);
    const response = await this.request<RollbarItemsResponse>('/items', params);

    if (response.data.err !== 0) {
      throw new Error('Rollbar API error');
    }

    // Sort items by total occurrences and take top 10
    const items = response.data.result.items
      .sort((a, b) => b.total_occurrences - a.total_occurrences)
      .slice(0, 10);

    const frame = new MutableDataFrame({
      refId: target.refId,
      fields: [
        { name: 'time', type: FieldType.time },
        { name: 'title', type: FieldType.string },
        { name: 'total_occurrences', type: FieldType.number },
        { name: 'level', type: FieldType.string },
        { name: 'environment', type: FieldType.string },
        { name: 'status', type: FieldType.string },
      ],
    });

    items.forEach((item: RollbarItem) => {
      frame.add({
        time: item.last_occurrence_timestamp * 1000,
        title: item.title,
        total_occurrences: item.total_occurrences,
        level: item.level,
        environment: item.environment,
        status: item.status,
      });
    });

    return frame;
  }

  private buildQueryParams(target: RollbarQuery): string {
    const params = new URLSearchParams();

    if (target.environment) {
      params.append('environment', target.environment);
    }
    if (target.level) {
      params.append('level', target.level);
    }
    if (target.status && target.queryType === 'items') {
      params.append('status', target.status);
    }
    if (target.framework) {
      params.append('framework', target.framework);
    }
    if (target.assigned_user) {
      params.append('assigned_user', target.assigned_user);
    }

    return params.toString();
  }

  async request<T>(url: string, params?: string) {
    const fullUrl = `${this.baseUrl}/rollbar${url}${params?.length ? `?${params}` : ''}`;

    const response = getBackendSrv().fetch<T>({
      url: fullUrl,
    });
    return lastValueFrom(response);
  }

  /**
   * Checks whether we can connect to the API.
   */
  async testDatasource() {
    const defaultErrorMessage = 'Cannot connect to Rollbar API';

    try {
      // Test with the instances endpoint - this should work with read tokens
      // According to Rollbar docs: GET https://api.rollbar.com/api/1/instances
      const response = await this.request('/instances');

      if (response.status === 200) {
        return {
          status: 'success',
          message: 'Successfully connected to Rollbar API',
        };
      } else {
        return {
          status: 'error',
          message: response.statusText ? response.statusText : defaultErrorMessage,
        };
      }
    } catch (err) {
      let message = '';
      if (typeof err === 'string') {
        message = err;
      } else if (isFetchError(err)) {
        message = 'Fetch error: ' + (err.statusText ? err.statusText : defaultErrorMessage);
        if (err.data && err.data.message) {
          message += ': ' + err.data.message;
        } else if (err.data && err.data.error && err.data.error.message) {
          message += ': ' + err.data.error.message;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      return {
        status: 'error',
        message: message || defaultErrorMessage,
      };
    }
  }
}
