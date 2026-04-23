export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface UserSummary {
  id: number;
  username: string;
  email: string;
  name: string;
  role: string;
  contact_number?: string;
  profile_picture?: string | null;
}
