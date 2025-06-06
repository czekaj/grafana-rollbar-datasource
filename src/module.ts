import { DataSourcePlugin } from '@grafana/data';
import { DataSource } from './datasource';
import { ConfigEditor } from './components/ConfigEditor';
import { QueryEditor } from './components/QueryEditor';
import { RollbarQuery, RollbarDataSourceOptions } from './types';

export const plugin = new DataSourcePlugin<DataSource, RollbarQuery, RollbarDataSourceOptions>(DataSource)
  .setConfigEditor(ConfigEditor)
  .setQueryEditor(QueryEditor);
