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
  counter: number;
  timestamp: number;
  uuid: string;
  level: string;
  environment: string;
  platform: string;
  framework: string;
  language: string;
  server?: {
    host?: string;
    branch?: string;
    code_version?: string;
  };
  client?: {
    browser?: string;
    os?: string;
  };
  custom?: Record<string, any>;
  body: {
    trace?: any;
    trace_chain?: any;
    message?: {
      body: string;
    };
    crash_report?: any;
  };
}

export interface RollbarItem {
  id: number;
  counter: number;
  environment: string;
  platform: string;
  framework: string;
  hash: string;
  level: string;
  title: string;
  first_occurrence_timestamp: number;
  last_occurrence_timestamp: number;
  last_activated_timestamp: number;
  last_resolved_timestamp?: number;
  last_muted_timestamp?: number;
  activating_occurrence_id: number;
  project_id: number;
  status: string;
  unique_occurrences: number;
  total_occurrences: number;
  grouping_key: any[];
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
  result: {
    timestamp: number;
    count: number;
  }[];
}

export interface RollbarTopActiveItemsResponse {
  err: number;
  result: RollbarItem[];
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
