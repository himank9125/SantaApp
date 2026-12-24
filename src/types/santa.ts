import type { User } from '@/types/auth';

export interface EventDetails {
  id?: string;
  name?: string;
  phase?: string;
  status?: string;
  description?: string;
  registrationDeadline?: string;
  drawDate?: string;
  scratchOpenAt?: string;
  guessOpenAt?: string;
  revealAt?: string;
  nextPhaseAt?: string;
  countdownTarget?: string;
  [key: string]: unknown;
}

export interface Participant {
  id: string;
  name: string;
  email?: string;
  teamName?: string;
  wishlist?: string;
  profilePicture?: string | null;
  role?: string;
}

export interface ScratchResult {
  receiver?: Participant;
  assignedReceiver?: Participant;
  wishlist?: string;
  message?: string;
  [key: string]: unknown;
}

export interface GuessResponse {
  message?: string;
  guessedSantaId?: string;
  guessedSanta?: Participant;
  [key: string]: unknown;
}

export interface MyResult {
  santa?: Participant;
  secretSanta?: Participant;
  guessedSanta?: Participant;
  guessedSantaId?: string;
  receiver?: Participant;
  isCorrect?: boolean;
  correct?: boolean;
  message?: string;
  [key: string]: unknown;
}

export interface ResultEntry {
  id?: string;
  giver?: Participant;
  santa?: Participant;
  receiver?: Participant;
  user?: Participant;
  guessedSanta?: Participant;
  isCorrect?: boolean;
  correct?: boolean;
  [key: string]: unknown;
}

export interface AssignmentEntry {
  id?: string;
  giver?: Participant;
  santa?: Participant;
  receiver?: Participant;
  [key: string]: unknown;
}

export type AdminUser = User;

/**
 * Helper to detect "not open yet" / phase-locked responses from the API.
 */
export function isNotOpenYetError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const status = (error as { status?: number }).status;
  const message = String((error as { message?: string }).message ?? '').toLowerCase();
  if (
    message.includes('not open') ||
    message.includes('not started') ||
    message.includes('not available') ||
    message.includes('locked') ||
    message.includes('wait until') ||
    message.includes('final reveal') ||
    message.includes('draw has not') ||
    message.includes('not been drawn') ||
    message.includes('closed')
  ) {
    return true;
  }
  return status === 403 || status === 423;
}
