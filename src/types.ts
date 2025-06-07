import { DataSourceJsonData } from '@grafana/data';
import { DataQuery } from '@grafana/schema';

export interface RollbarQuery extends DataQuery {
  queryType: 'occurrences' | 'items' | 'occurrence_counts' | 'top_active_items';
  environment?: string;
  level?: string;
  status?: string;
  framework?: string;
  assigned_user?: string;
  project_id?: string;
}

export const DEFAULT_QUERY: Partial<RollbarQuery> = {
  queryType: 'occurrences',
};

export interface RollbarOccurrence {
  id: number;
  project_id: number;
  timestamp: number;
  version: number;
  billable: number;
  item_id: number;
  data: {
    timestamp: number;
    environment: string;
    level: string;
    language: string;
    framework: string;
    server?: {
      host?: string;
      root?: string;
      pid?: number;
      branch?: string;
      code_version?: string;
    };
    client?: {
      browser?: string;
      os?: string;
    };
    notifier?: {
      name: string;
      version: string;
      configured_options?: Record<string, any>;
    };
    body: {
      trace?: any;
      trace_chain?: any;
      message?: {
        body: string;
      };
      crash_report?: any;
    };
    uuid: string;
    metadata?: {
      customer_timestamp?: number;
      timestamp_ms?: number;
      access_token?: string;
      api_server_hostname?: string;
      debug?: Record<string, any>;
    };
    custom?: Record<string, any>;
    retentionDays?: number;
  };
}

export interface RollbarItem {
  id: string;
  project_id: number;
  counter: number;
  environment: string;
  framework: string;
  title: string;
  last_occurrence_id: number;
  last_occurrence_timestamp: number;
  total_occurrences: number;
  status: string;
  level: string;
  resolved_in_version?: string | null;
  assigned_user_id?: number | null;
  group_status: number;
  group_item_id?: number | null;
  platform: string;
  hash: string;
  activating_occurrence_id: number;
  first_occurrence_timestamp: number;
  first_occurrence_id: number;
  integrations_data?: any;
  public_item_id?: string | null;
  title_lock: number;
  level_lock: number;
  last_activated_timestamp: number;
  last_resolved_timestamp?: number | null;
  last_muted_timestamp?: number | null;
  last_modified_by?: number;
  project_slug: string;
  snooze_type?: string | null;
  snooze_status?: string | null;
  snooze_expiration_threshold_seconds?: number | null;
  snooze_expiration_datetime?: string | null;
  assigned_team_id?: number | null;
  item_group_item_id: number;
  counts: number[];
  occurrences_count: number;
  unique_occurrences: number;
}

export interface RollbarOccurrencesResponse {
  err: number;
  result: {
    instances: RollbarOccurrence[];
    page: number;
  };
}

export interface RollbarItemsResponse {
  err: number;
  result: {
    items: RollbarItem[];
    page: number;
  };
}

export interface RollbarOccurrenceCountsResponse {
  err: number;
  result: Array<[number, number]>; // Array of [timestamp, count] pairs
}

export interface RollbarTopActiveItem {
  item: {
    id: number;
    counter: number;
    environment: string;
    framework: number;
    last_occurrence_timestamp: number;
    level: number;
    occurrences: number;
    project_id: number;
    title: string;
    unique_occurrences: number;
  };
  counts: number[]; // 24 hourly counts, oldest first
}

export interface RollbarTopActiveItemsResponse {
  err: number;
  result: RollbarTopActiveItem[];
}

/**
 * These are options configured for each DataSource instance
 */
export interface RollbarDataSourceOptions extends DataSourceJsonData {
  path?: string;
  projectId?: string;
}

/**
 * Value that is used in the backend, but never sent over HTTP to the frontend
 */
export interface RollbarSecureJsonData {
  apiKey?: string;
}

// Legacy type aliases for backwards compatibility
export type MyQuery = RollbarQuery;
export type MyDataSourceOptions = RollbarDataSourceOptions;
export type MySecureJsonData = RollbarSecureJsonData;
export type DataSourceResponse = RollbarOccurrencesResponse | RollbarItemsResponse | RollbarOccurrenceCountsResponse | RollbarTopActiveItemsResponse;
