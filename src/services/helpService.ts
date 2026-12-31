import { apiRequest } from '../api/client';
import type {
  ComplaintPriority,
  ComplaintStatus,
  HelpCenterResponse,
  HelpComplaint,
  HelpGuide,
  HelpGuidePayload,
  UserRole,
} from '../types';

export const HelpService = {
  getAllGuides: (token: string): Promise<HelpGuide[]> =>
    apiRequest<HelpGuide[]>('/api/help/all', { token }),

  getChatbotRoadmap: (token: string): Promise<HelpCenterResponse> =>
    apiRequest<HelpCenterResponse>('/api/help', { token }),

  addHelpShortcut: (
    token: string,
    payload: HelpGuidePayload,
  ): Promise<HelpGuide> =>
    apiRequest<HelpGuide>('/api/help/shortcuts', {
      method: 'POST',
      token,
      body: payload,
    }),

  updateHelpGuide: (
    token: string,
    id: string,
    payload: Partial<HelpGuidePayload>,
  ): Promise<HelpGuide> =>
    apiRequest<HelpGuide>(`/api/help/shortcuts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token,
      body: payload,
    }),

  deleteHelpGuide: (token: string, id: string): Promise<void> =>
    apiRequest<void>(`/api/help/shortcuts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    }),

  getAllComplaints: (
    token: string,
    filters: {
      status?: ComplaintStatus | '';
      priority?: ComplaintPriority | '';
      role?: UserRole | '';
    } = {},
  ): Promise<HelpComplaint[]> => {
    const params = Object.entries(filters)
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    const query = params ? `?${params}` : '';
    return apiRequest<HelpComplaint[]>(`/api/admin/complaints${query}`, { token });
  },

  updateComplaint: (
    token: string,
    id: string,
    body: {
      status?: ComplaintStatus;
      priority?: ComplaintPriority;
      adminNote?: string;
      creditAmount?: number;
    },
  ): Promise<HelpComplaint> =>
    apiRequest<HelpComplaint>(`/api/admin/complaints/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token,
      body,
    }),
};
