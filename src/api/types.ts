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
  /** Present for owners after `/auth/users/details/` — matches web Redux user shape. */
  user_details?: {
    owner_id?: number;
    centers?: string[];
    gyms?: { id: number; name: string; logo?: string }[];
  };
}
