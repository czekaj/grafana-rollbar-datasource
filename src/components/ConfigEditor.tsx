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
      <div style={{ marginBottom: '16px', padding: '12px', border: '1px solid #ffa940', borderRadius: '4px' }}>
        <strong>Important:</strong> Rollbar API tokens are project-specific. For multiple Rollbar projects, create separate data source instances for each project.
      </div>

      <InlineField
        label="Rollbar Project ID"
        labelWidth={16}
        interactive
        tooltip={'Project ID to use for queries. Should match the project associated with your API token.'}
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
        tooltip={'Your Rollbar read token (post_server_item or read scope required). Each token is tied to a specific Rollbar project.'}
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
