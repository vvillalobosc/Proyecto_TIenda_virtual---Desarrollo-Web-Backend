import { tiendaApi } from '@/api/tiendaApi';

export type AccessLogEvent = 'ingreso' | 'salida';

export interface AccessLog {
  id: string;
  userId: string | null;
  userEmail: string;
  ipAddress: string | null;
  event: AccessLogEvent;
  browser: string;
  createdAt: string;
  user: {
    fullName: string;
    email: string;
  } | null;
}

export const getAccessLogsAction = async (): Promise<AccessLog[]> =>
  (await tiendaApi.get<AccessLog[]>('/access-logs')).data;
