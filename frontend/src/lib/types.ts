export interface Brand {
  id: number;
  name: string;
  slug: string;
  industry: string;
  tagline: string;
  products_services: string[];
  target_market: string;
  tone_personality: {
    adjectives?: string[];
    formality?: number;
    warmth?: number;
    boldness?: number;
    avoid?: string[];
  };
  brand_colors: string[];
  guidelines: string;
  website_url: string;
  platforms: string[];
  created_at?: string;
  campaign_count?: number;
  content_count?: number;
}

export interface WorkflowStepLog {
  agent: string;
  status: string;
  duration_ms: number;
  output_summary: string;
}

export interface Campaign {
  id: number;
  brand_id: number;
  title: string;
  brief: string;
  objective: string;
  duration_days: number;
  platforms: string[];
  status: string;
  progress_pct: number;
  mode: string;
  workflow_log: WorkflowStepLog[];
  created_at?: string;
  total_items?: number;
  approved_items?: number;
}

export interface CompetitorItem {
  name: string;
  positioning: string;
  strengths: string[];
  gaps: string[];
}

export interface ResearchReport {
  id: number;
  brand_id: number;
  campaign_id?: number | null;
  summary: string;
  industry_insights: string[];
  competitors: CompetitorItem[];
  audience_insights: {
    demographics?: string;
    pain_points?: string[];
    desires?: string[];
    channels?: string[];
  };
  market_opportunities: string[];
  positioning_suggestions: string[];
  source_mode: string;
  created_at?: string;
}

export interface ContentPillar {
  name: string;
  percentage: number;
  description: string;
  color: string;
}

export interface Strategy {
  id: number;
  brand_id: number;
  campaign_id?: number | null;
  campaign_objectives: string[];
  personas: { name: string; bio: string; triggers: string[] }[];
  key_messaging: {
    core_promise?: string;
    instagram_angle?: string;
    linkedin_angle?: string;
  };
  creative_direction: string;
  content_pillars: ContentPillar[];
  campaign_themes: string[];
  mode: string;
  created_at?: string;
}

export interface ContentItem {
  id: number;
  brand_id: number;
  campaign_id?: number | null;
  title: string;
  platform: "instagram" | "linkedin" | string;
  format: "reel" | "carousel" | "video_script" | "post" | string;
  pillar: string;
  hook: string;
  body: string;
  slides: Record<string, string | number>[];
  caption: string;
  hashtags: string[];
  cta: string;
  visual_direction: string;
  scheduled_date: string | null;
  status: "draft" | "pending_approval" | "approved" | "revision_requested" | "rejected" | "scheduled" | string;
  ai_quality_score: number;
  review_notes: string;
  version: number;
  created_at?: string;
  updated_at?: string;
}

export interface Asset {
  id: number;
  brand_id: number;
  name: string;
  category: string;
  file_url: string;
  file_type: string;
  file_size: string;
  tags: string[];
  notes: string;
  created_at?: string;
}

export interface ApprovalLog {
  id: number;
  content_item_id: number;
  action: string;
  reviewer_name: string;
  comment: string;
  version_snapshot: number;
  created_at?: string;
}

export interface DashboardData {
  kpis: {
    total_brands: number;
    active_campaigns: number;
    content_generated: number;
    pending_approvals: number;
    approved_content: number;
    revision_requested: number;
    total_assets: number;
    avg_quality_score: number;
  };
  platform_breakdown: Record<string, number>;
  pillar_breakdown: Record<string, number>;
  campaigns: Campaign[];
  recent_content: ContentItem[];
  brands: Brand[];
  mode_info: {
    demo_mode: boolean;
    gemini_configured: boolean;
    tavily_configured: boolean;
  };
}
