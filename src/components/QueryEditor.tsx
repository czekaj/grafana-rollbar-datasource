import React, { ChangeEvent } from 'react';
import { InlineField, Input, Select, Stack } from '@grafana/ui';
import { QueryEditorProps, SelectableValue } from '@grafana/data';
import { DataSource } from '../datasource';
import { RollbarDataSourceOptions, RollbarQuery } from '../types';

type Props = QueryEditorProps<DataSource, RollbarQuery, RollbarDataSourceOptions>;

const queryTypeOptions: Array<SelectableValue<string>> = [
  { label: 'Occurrences', value: 'occurrences', description: 'List all occurrences in the project' },
  { label: 'Items', value: 'items', description: 'List all items (grouped occurrences)' },
  { label: 'Occurrence Counts', value: 'occurrence_counts', description: 'Get occurrence counts over time' },
  { label: 'Top Active Items', value: 'top_active_items', description: 'Get the most active items' },
];

const levelOptions: Array<SelectableValue<string>> = [
  { label: 'All Levels', value: '' },
  { label: 'Critical', value: 'critical' },
  { label: 'Error', value: 'error' },
  { label: 'Warning', value: 'warning' },
  { label: 'Info', value: 'info' },
  { label: 'Debug', value: 'debug' },
];

const statusOptions: Array<SelectableValue<string>> = [
  { label: 'All Statuses', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Muted', value: 'muted' },
];

export function QueryEditor({ query, onChange, onRunQuery }: Props) {
  const onQueryTypeChange = (value: SelectableValue<string>) => {
    onChange({ ...query, queryType: value.value as any });
    onRunQuery();
  };

  const onEnvironmentChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...query, environment: event.target.value });
  };

  const onLevelChange = (value: SelectableValue<string>) => {
    onChange({ ...query, level: value.value });
    onRunQuery();
  };

  const onStatusChange = (value: SelectableValue<string>) => {
    onChange({ ...query, status: value.value });
    onRunQuery();
  };

  const onFrameworkChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...query, framework: event.target.value });
  };

  const onAssignedUserChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...query, assigned_user: event.target.value });
  };

  const onProjectIdChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...query, project_id: event.target.value });
  };

  const { queryType, environment, level, status, framework, assigned_user, project_id } = query;

  return (
    <Stack gap={0}>
      <InlineField label="Query Type" labelWidth={16} tooltip="Select the type of Rollbar data to query">
        <Select
          options={queryTypeOptions}
          value={queryType}
          onChange={onQueryTypeChange}
          width={30}
        />
      </InlineField>

      <InlineField label="Environment" labelWidth={16} tooltip="Filter by environment (e.g., production, staging)">
        <Input
          id="query-editor-environment"
          onChange={onEnvironmentChange}
          value={environment || ''}
          placeholder="e.g., production, staging"
          width={30}
        />
      </InlineField>

      <InlineField label="Level" labelWidth={16} tooltip="Filter by severity level">
        <Select
          options={levelOptions}
          value={level}
          onChange={onLevelChange}
          width={30}
        />
      </InlineField>

      <InlineField label="Status" labelWidth={16} tooltip="Filter by item status">
        <Select
          options={statusOptions}
          value={status}
          onChange={onStatusChange}
          width={30}
        />
      </InlineField>

      <InlineField label="Framework" labelWidth={16} tooltip="Filter by framework (e.g., rails, django, express)">
        <Input
          id="query-editor-framework"
          onChange={onFrameworkChange}
          value={framework || ''}
          placeholder="e.g., rails, django, express"
          width={30}
        />
      </InlineField>

      <InlineField label="Assigned User" labelWidth={16} tooltip="Filter by assigned user ID">
        <Input
          id="query-editor-assigned-user"
          onChange={onAssignedUserChange}
          value={assigned_user || ''}
          placeholder="User ID"
          width={30}
        />
      </InlineField>

      <InlineField label="Project ID" labelWidth={16} tooltip="Specific project ID (optional if configured in datasource)">
        <Input
          id="query-editor-project-id"
          onChange={onProjectIdChange}
          value={project_id || ''}
          placeholder="Project ID"
          width={30}
        />
      </InlineField>
    </Stack>
  );
}
