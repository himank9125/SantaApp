export interface User {
  id: string;
  name: string;
  email: string;
  teamName: string;
  wishlist: string;
  profilePicture?: string | null;
  role: 'user' | 'manager' | 'admin' | string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ProfilePictureAsset {
  uri: string;
  name: string;
  type: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  teamName: string;
  wishlist: string;
  profilePicture?: ProfilePictureAsset | null;
}

export type UiState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string }
  | { status: 'not_open_yet'; message?: string };
