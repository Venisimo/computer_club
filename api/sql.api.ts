import { request } from './http.ts';

export interface SqlResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number | null;
}

export const sqlApi = {
  run(query: string) {
    return request<SqlResult>('/sql', 'POST', { query });
  }
};