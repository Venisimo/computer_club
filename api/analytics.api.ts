import { request } from './http.ts';

export interface AnalyticsData {
  kpi: { revenue: number; sessions: number; avg_check: number; clients: number };
  byDay: { label: string; revenue: number; sessions: number }[];
  byTariff: { label: string; revenue: number }[];
  byHour: { label: number; value: number }[];
  byEmployee: { label: string; revenue: number }[];
  statuses: { label: string; value: number }[];
}

export const analyticsApi = {
  get(params: { from?: string; to?: string } = {}) {
    const query = new URLSearchParams();
    if (params.from) query.set('from', params.from);
    if (params.to) query.set('to', params.to);
    const qs = query.toString();
    return request<AnalyticsData>(`/analytics${qs ? `?${qs}` : ''}`);
  }
};