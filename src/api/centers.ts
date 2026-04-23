import { API_BASE_URL } from "../config/env";
import { apiRequest } from "./http";

/** Maps UI label → URL segment (aligned with web `my-gyms/page.tsx`). */
export const CENTER_TYPE_TO_API_ENDPOINT: Record<string, string> = {
  Gym: "gym",
  "Swimming Pool": "pool",
  "Lawn Tennis": "lawn-tennis",
  "Table Tennis": "table-tennis",
  Badminton: "badminton",
  "Yoga Center": "yoga",
  "Basketball Court": "basketball",
  "Football Ground": "football",
  "Cricket Ground": "cricket",
  "Squash Court": "squash",
  "Boxing Ring": "boxing",
  "Martial Arts Center": "martial-arts",
  "Dance Studio": "dance",
  "Skating Rink": "skating",
  "Golf Course": "golf",
};

export const CENTER_TYPE_OPTIONS = Object.keys(CENTER_TYPE_TO_API_ENDPOINT);

export interface OwnerCenter {
  id: number;
  name: string;
  logo: string | null;
  address: {
    street?: string;
    city: string;
    state?: string;
    zip_code?: string;
    country?: string;
  };
  average_rating: number;
  review_count: number;
  type?: string;
}

interface PaginatedCenters {
  results: OwnerCenter[];
  pagination?: {
    next: string | null;
    count: number;
    current_page: number;
    total_pages: number;
    page_size: number;
  };
}

function normalizeListPayload(json: unknown): OwnerCenter[] {
  const body = json as { data?: OwnerCenter[] | PaginatedCenters };
  if (!body.data) {
    return [];
  }
  if (Array.isArray(body.data)) {
    return body.data;
  }
  const paginated = body.data as PaginatedCenters;
  if (Array.isArray(paginated.results)) {
    return paginated.results;
  }
  return [];
}

export async function fetchOwnerCenters(params: {
  ownerId: number;
  centerTypeLabel: string;
  page?: number;
  pageSize?: number;
  address?: string;
  name?: string;
}): Promise<OwnerCenter[]> {
  const { ownerId, centerTypeLabel, page = 1, pageSize = 24, address, name } = params;
  const endpoint =
    CENTER_TYPE_TO_API_ENDPOINT[centerTypeLabel] ??
    centerTypeLabel.toLowerCase().replace(/\s+/g, "-");

  const qs = new URLSearchParams({
    owner_id: String(ownerId),
    page: String(page),
    page_size: String(pageSize),
  });
  if (address?.trim()) {
    qs.set("address", address.trim());
  }
  if (name?.trim()) {
    qs.set("name", name.trim());
  }

  const path = `/${endpoint}/lists/?${qs.toString()}`;
  const json = await apiRequest<unknown>(path, { method: "GET" });
  return normalizeListPayload(json);
}

export function resolveLogoUri(logo: string | null | undefined): string | null {
  if (!logo) {
    return null;
  }
  if (logo.startsWith("http://") || logo.startsWith("https://")) {
    return logo;
  }
  const base = API_BASE_URL.replace(/\/+$/, "");
  const path = logo.startsWith("/") ? logo : `/${logo}`;
  return `${base}${path}`;
}
