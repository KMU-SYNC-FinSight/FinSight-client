import { api } from './client'
import { ENDPOINTS } from './endpoints'
import type { DashboardResponse, HourlyDashboardResponse } from './types'

export async function getDashboard(storeId: number): Promise<DashboardResponse> {
  const { data } = await api.get<DashboardResponse>(ENDPOINTS.stores.dashboard(storeId))
  return data
}

/**
 * 시간대별 매출·방문. 기간(yyyy-MM-dd, 양 끝 포함)을 비우면 서버가 기본 7일을 정한다.
 * 최대 31일이며 넘기면 400 INVALID_DATE_RANGE 다.
 */
export async function getHourlyDashboard(
  storeId: number,
  range?: { from?: string; to?: string },
): Promise<HourlyDashboardResponse> {
  const { data } = await api.get<HourlyDashboardResponse>(ENDPOINTS.stores.dashboardHourly(storeId), {
    params: { from: range?.from, to: range?.to },
  })
  return data
}
