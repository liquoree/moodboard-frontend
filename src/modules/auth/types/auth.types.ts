export type LoginPayload = { login: string; password: string };
export type RegisterPayload = { email: string; username: string; password: string };
export interface AuthToken {
  access_token: string;
  token_type: 'bearer';
  expires_in: number;
}
