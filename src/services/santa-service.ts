import { apiRequest } from '@/services/api-client';
import type {
  AdminUser,
  AssignmentEntry,
  EventDetails,
  GuessResponse,
  MyResult,
  Participant,
  ResultEntry,
  ScratchResult,
} from '@/types/santa';

export const santaService = {
  // Event & Participants (Auth)
  getEvent: () => apiRequest<EventDetails>('/event'),

  getParticipants: async (): Promise<Participant[]> => {
    const res = await apiRequest<Participant[] | { participants?: Participant[]; data?: Participant[] }>(
      '/participants'
    );
    if (Array.isArray(res)) return res;
    return res.participants ?? res.data ?? [];
  },

  getResults: async (): Promise<ResultEntry[]> => {
    const res = await apiRequest<ResultEntry[] | { results?: ResultEntry[]; data?: ResultEntry[] }>(
      '/results'
    );
    if (Array.isArray(res)) return res;
    return res.results ?? res.data ?? [];
  },

  // User (/me)
  updateWishlist: (wishlist: string) =>
    apiRequest<{ wishlist?: string; message?: string }>('/me/wishlist', {
      method: 'PUT',
      body: { wishlist },
    }),

  scratch: () =>
    apiRequest<ScratchResult>('/me/scratch', {
      method: 'POST',
    }),

  submitGuess: (guessedSantaId: string) =>
    apiRequest<GuessResponse>('/me/guess', {
      method: 'POST',
      body: { guessedSantaId },
    }),

  getMyResult: () => apiRequest<MyResult>('/me/result'),

  // Admin (/admin — manager role)
  getAdminUsers: async (): Promise<AdminUser[]> => {
    const res = await apiRequest<AdminUser[] | { users?: AdminUser[]; data?: AdminUser[] }>(
      '/admin/users'
    );
    if (Array.isArray(res)) return res;
    return res.users ?? res.data ?? [];
  },

  deleteUser: (userId: string) =>
    apiRequest<{ message?: string }>(`/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    }),

  resetUserPassword: (userId: string, newPassword: string) =>
    apiRequest<{ message?: string }>(
      `/admin/users/${encodeURIComponent(userId)}/reset-password`,
      {
        method: 'POST',
        body: { newPassword },
      }
    ),

  runDraw: () =>
    apiRequest<{ message?: string }>('/admin/draw', {
      method: 'POST',
    }),

  getAssignments: async (): Promise<AssignmentEntry[]> => {
    const res = await apiRequest<
      AssignmentEntry[] | { assignments?: AssignmentEntry[]; data?: AssignmentEntry[] }
    >('/admin/assignments');
    if (Array.isArray(res)) return res;
    return res.assignments ?? res.data ?? [];
  },
};
