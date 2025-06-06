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
  RollbarOccurrenceCountsResponse,
  RollbarTopActiveItemsResponse,
  RollbarTopActiveItem,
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
        { name: 'id', type: FieldType.string },
        { name: 'project_id', type: FieldType.number },
        { name: 'title', type: FieldType.string },
        { name: 'level', type: FieldType.string },
        { name: 'environment', type: FieldType.string },
        { name: 'framework', type: FieldType.string },
        { name: 'platform', type: FieldType.string },
        { name: 'status', type: FieldType.string },
        { name: 'total_occurrences', type: FieldType.number },
        { name: 'occurrences_count', type: FieldType.number },
        { name: 'unique_occurrences', type: FieldType.number },
        { name: 'counter', type: FieldType.number },
        { name: 'hash', type: FieldType.string },
        { name: 'project_slug', type: FieldType.string },
        { name: 'assigned_user_id', type: FieldType.number },
        { name: 'assigned_team_id', type: FieldType.number },
        { name: 'last_occurrence_id', type: FieldType.number },
        { name: 'last_occurrence_timestamp', type: FieldType.time },
        { name: 'first_occurrence_timestamp', type: FieldType.time },
        { name: 'last_activated_timestamp', type: FieldType.time },
        { name: 'last_resolved_timestamp', type: FieldType.time },
        { name: 'last_muted_timestamp', type: FieldType.time },
        { name: 'resolved_in_version', type: FieldType.string },
      ],
    });

    items.forEach((item: RollbarItem) => {
      frame.add({
        time: item.last_occurrence_timestamp * 1000,
        id: item.id,
        project_id: item.project_id,
        title: item.title,
        level: item.level,
        environment: item.environment,
        framework: item.framework,
        platform: item.platform,
        status: item.status,
        total_occurrences: item.total_occurrences,
        occurrences_count: item.occurrences_count,
        unique_occurrences: item.unique_occurrences,
        counter: item.counter,
        hash: item.hash,
        project_slug: item.project_slug,
        assigned_user_id: item.assigned_user_id || 0,
        assigned_team_id: item.assigned_team_id || 0,
        last_occurrence_id: item.last_occurrence_id,
        last_occurrence_timestamp: item.last_occurrence_timestamp * 1000,
        first_occurrence_timestamp: item.first_occurrence_timestamp * 1000,
        last_activated_timestamp: item.last_activated_timestamp * 1000,
        last_resolved_timestamp: item.last_resolved_timestamp ? item.last_resolved_timestamp * 1000 : 0,
        last_muted_timestamp: item.last_muted_timestamp ? item.last_muted_timestamp * 1000 : 0,
        resolved_in_version: item.resolved_in_version || '',
      });
    });

    return frame;
  }

  private async queryOccurrenceCounts(target: RollbarQuery, from: number, to: number): Promise<MutableDataFrame> {
    // Build query parameters for the occurrence counts endpoint
    const params = new URLSearchParams();

    if (target.environment) {
      params.append('environment', target.environment);
    }
    if (target.level) {
      params.append('level', target.level);
    }
    if (target.framework) {
      params.append('framework', target.framework);
    }

    // Add time range parameters (Rollbar expects timestamps in seconds)
    params.append('min_timestamp', Math.floor(from / 1000).toString());
    params.append('max_timestamp', Math.floor(to / 1000).toString());

    const response = await this.request<RollbarOccurrenceCountsResponse>('/reports/occurrence_counts', params.toString());

    if (response.data.err !== 0) {
      throw new Error('Rollbar API error');
    }

    const countData = response.data.result;

    const frame = new MutableDataFrame({
      refId: target.refId,
      fields: [
        { name: 'time', type: FieldType.time },
        { name: 'count', type: FieldType.number },
      ],
    });

    countData.forEach(([timestamp, count]) => {
      frame.add({
        time: timestamp * 1000, // Convert to milliseconds for Grafana
        count: count,
      });
    });

    return frame;
  }

  private async queryTopActiveItems(target: RollbarQuery, from: number, to: number): Promise<MutableDataFrame> {
    const params = this.buildQueryParams(target);
    const response = await this.request<RollbarTopActiveItemsResponse>('/reports/top_active_items', params);

    if (response.data.err !== 0) {
      throw new Error('Rollbar API error');
    }

    const topItems = response.data.result;

    const frame = new MutableDataFrame({
      refId: target.refId,
      fields: [
        { name: 'time', type: FieldType.time },
        { name: 'id', type: FieldType.number },
        { name: 'title', type: FieldType.string },
        { name: 'occurrences', type: FieldType.number },
        { name: 'unique_occurrences', type: FieldType.number },
        { name: 'counter', type: FieldType.number },
        { name: 'level', type: FieldType.number },
        { name: 'framework', type: FieldType.number },
        { name: 'environment', type: FieldType.string },
        { name: 'project_id', type: FieldType.number },
        { name: 'counts_sum', type: FieldType.number }, // Sum of 24h counts
        { name: 'counts_recent', type: FieldType.number }, // Last hour count
      ],
    });

    topItems.forEach((topItem: RollbarTopActiveItem) => {
      const item = topItem.item;
      const countsSum = topItem.counts.reduce((sum: number, count: number) => sum + count, 0);
      const recentCount = topItem.counts[topItem.counts.length - 1] || 0; // Last hour

      frame.add({
        time: item.last_occurrence_timestamp * 1000,
        id: item.id,
        title: item.title,
        occurrences: item.occurrences,
        unique_occurrences: item.unique_occurrences,
        counter: item.counter,
        level: item.level,
        framework: item.framework,
        environment: item.environment,
        project_id: item.project_id,
        counts_sum: countsSum,
        counts_recent: recentCount,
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
