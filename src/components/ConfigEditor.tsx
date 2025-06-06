import React, { ChangeEvent } from 'react';
import { InlineField, Input, SecretInput } from '@grafana/ui';
import { DataSourcePluginOptionsEditorProps } from '@grafana/data';
import { RollbarDataSourceOptions, RollbarSecureJsonData } from '../types';

interface Props extends DataSourcePluginOptionsEditorProps<RollbarDataSourceOptions, RollbarSecureJsonData> { }

export function ConfigEditor(props: Props) {
  const { onOptionsChange, options } = props;
  const { jsonData, secureJsonFields, secureJsonData } = options;

  const onProjectIdChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      jsonData: {
        ...jsonData,
        projectId: event.target.value,
      },
    });
  };

  // Secure field (only sent to the backend)
  const onAPIKeyChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      secureJsonData: {
        apiKey: event.target.value,
      },
    });
  };

  const onResetAPIKey = () => {
    onOptionsChange({
      ...options,
      secureJsonFields: {
        ...options.secureJsonFields,
        apiKey: false,
      },
      secureJsonData: {
        ...options.secureJsonData,
        apiKey: '',
      },
    });
  };

  return (
    <>
      <InlineField
        label="Default Project ID"
        labelWidth={16}
        interactive
        tooltip={'Default project ID to use for queries (can be overridden in individual queries)'}
      >
        <Input
          id="config-editor-project-id"
          onChange={onProjectIdChange}
          value={jsonData.projectId || ''}
          placeholder="Enter your Rollbar project ID"
          width={40}
        />
      </InlineField>
      <InlineField
        label="API Token"
        labelWidth={16}
        interactive
        tooltip={'Your Rollbar read token (post_server_item or read scope required)'}
      >
        <SecretInput
          required
          id="config-editor-api-key"
          isConfigured={secureJsonFields.apiKey}
          value={secureJsonData?.apiKey}
          placeholder="Enter your Rollbar API token"
          width={40}
          onReset={onResetAPIKey}
          onChange={onAPIKeyChange}
        />
      </InlineField>
    </>
  );
}
