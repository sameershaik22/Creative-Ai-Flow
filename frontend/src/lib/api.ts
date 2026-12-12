import type {
  ApprovalLog,
  Asset,
  Brand,
  Campaign,
  ContentItem,
  DashboardData,
  ResearchReport,
  Strategy,
} from "./types";

export function getApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return `http://${window.location.hostname}:8000`;
  }
  return "http://127.0.0.1:8000";
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${getApiBase()}${path}`, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `API error ${res.status}`);
  }
  return res.json();
}

export const api = {
  health: () =>
    request<{
      status: string;
      demo_mode: boolean;
      gemini_configured: boolean;
      tavily_configured: boolean;
    }>("/api/health"),

  getDashboard: (brandId?: number) =>
    request<DashboardData>(
      `/api/dashboard${brandId ? `?brand_id=${brandId}` : ""}`
    ),

  getBrands: () => request<Brand[]>("/api/brands"),
  createBrand: (payload: Partial<Brand>) =>
    request<Brand>("/api/brands", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateBrand: (id: number, payload: Partial<Brand>) =>
    request<Brand>(`/api/brands/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteBrand: (id: number) =>
    request<{ deleted: boolean }>(`/api/brands/${id}`, { method: "DELETE" }),

  getResearch: (brandId?: number) =>
    request<ResearchReport[]>(
      `/api/research${brandId ? `?brand_id=${brandId}` : ""}`
    ),
  generateResearch: (brand_id: number, focus_prompt = "") =>
    request<ResearchReport>("/api/research/generate", {
      method: "POST",
      body: JSON.stringify({ brand_id, focus_prompt }),
    }),

  getStrategies: (brandId?: number) =>
    request<Strategy[]>(
      `/api/strategy${brandId ? `?brand_id=${brandId}` : ""}`
    ),
  generateStrategy: (brand_id: number, objective_prompt = "") =>
    request<Strategy>("/api/strategy/generate", {
      method: "POST",
      body: JSON.stringify({ brand_id, objective_prompt }),
    }),

  getContent: (params?: {
    brand_id?: number;
    platform?: string;
    status?: string;
    format?: string;
  }) => {
    const q = new URLSearchParams();
    if (params?.brand_id) q.set("brand_id", String(params.brand_id));
    if (params?.platform) q.set("platform", params.platform);
    if (params?.status) q.set("status", params.status);
    if (params?.format) q.set("format", params.format);
    const qs = q.toString();
    return request<ContentItem[]>(`/api/content${qs ? `?${qs}` : ""}`);
  },
  generateContent: (payload: {
    brand_id: number;
    platform: string;
    format: string;
    pillar: string;
    topic: string;
  }) =>
    request<ContentItem>("/api/content/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateContent: (id: number, payload: Partial<ContentItem>) =>
    request<ContentItem>(`/api/content/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  regenerateContent: (id: number) =>
    request<ContentItem>(`/api/content/${id}/regenerate`, {
      method: "POST",
    }),
  deleteContent: (id: number) =>
    request<{ deleted: boolean }>(`/api/content/${id}`, { method: "DELETE" }),

  getApprovals: (brandId?: number) =>
    request<{ items: ContentItem[]; logs: ApprovalLog[] }>(
      `/api/approvals${brandId ? `?brand_id=${brandId}` : ""}`
    ),
  actApproval: (
    contentId: number,
    action: string,
    comment: string,
    reviewer_name = "Sarah Jenkins (Creative Director)"
  ) =>
    request<{ item: ContentItem; log: ApprovalLog }>(
      `/api/content/${contentId}/approval`,
      {
        method: "POST",
        body: JSON.stringify({ action, comment, reviewer_name }),
      }
    ),

  getAssets: (brandId?: number, category?: string) => {
    const q = new URLSearchParams();
    if (brandId) q.set("brand_id", String(brandId));
    if (category && category !== "all") q.set("category", category);
    const qs = q.toString();
    return request<Asset[]>(`/api/assets${qs ? `?${qs}` : ""}`);
  },
  uploadAsset: (formData: FormData) =>
    request<Asset>("/api/assets/upload", {
      method: "POST",
      body: formData,
    }),
  createAsset: (payload: Partial<Asset>) =>
    request<Asset>("/api/assets", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteAsset: (id: number) =>
    request<{ deleted: boolean }>(`/api/assets/${id}`, { method: "DELETE" }),

  getCampaigns: (brandId?: number) =>
    request<Campaign[]>(
      `/api/campaigns${brandId ? `?brand_id=${brandId}` : ""}`
    ),
  runWorkflow: (payload: {
    brand_id: number;
    prompt: string;
    title?: string;
    duration_days?: number;
    platforms?: string[];
    content_count?: number;
  }) =>
    request<{
      campaign: Campaign;
      research: ResearchReport;
      strategy: Strategy;
      content_count: number;
      workflow_log: Campaign["workflow_log"];
      mode: string;
    }>("/api/campaigns/run-workflow", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getSettings: () =>
    request<{
      agency_name: string;
      gemini_api_key_set: boolean;
      gemini_api_key_preview: string;
      tavily_api_key_set: boolean;
      tavily_api_key_preview: string;
      default_model: string;
      demo_mode: boolean;
    }>("/api/settings"),
  updateSettings: (payload: {
    agency_name?: string;
    gemini_api_key?: string;
    tavily_api_key?: string;
    default_model?: string;
    demo_mode?: boolean;
  }) =>
    request("/api/settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  resetDemo: () =>
    request<{ reset: boolean; message: string }>("/api/settings/reset-demo", {
      method: "POST",
    }),
};

export function resolveAssetUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("data:") || url.startsWith("http")) return url;
  return `${getApiBase()}${url}`;
}
