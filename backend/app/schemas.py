from datetime import datetime
from typing import Any, Optional
from pydantic import BaseModel, Field


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict[str, Any]


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    email: str
    password: str
    full_name: str
    agency_name: str = "MediaSolace Partner Agency"


class BrandCreate(BaseModel):
    name: str
    industry: str
    tagline: str = ""
    products_services: list[str] = Field(default_factory=list)
    target_market: str = ""
    tone_personality: dict[str, Any] = Field(default_factory=dict)
    brand_colors: list[str] = Field(default_factory=lambda: ["#8B5CF6", "#22D3EE", "#F472B6"])
    guidelines: str = ""
    website_url: str = ""
    platforms: list[str] = Field(default_factory=lambda: ["instagram", "linkedin"])


class BrandUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    tagline: Optional[str] = None
    products_services: Optional[list[str]] = None
    target_market: Optional[str] = None
    tone_personality: Optional[dict[str, Any]] = None
    brand_colors: Optional[list[str]] = None
    guidelines: Optional[str] = None
    website_url: Optional[str] = None
    platforms: Optional[list[str]] = None


class BrandOut(BaseModel):
    id: int
    name: str
    slug: str
    industry: str
    tagline: str
    products_services: list[str]
    target_market: str
    tone_personality: dict[str, Any]
    brand_colors: list[str]
    guidelines: str
    website_url: str
    platforms: list[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class WorkflowRunRequest(BaseModel):
    brand_id: int
    prompt: str
    title: Optional[str] = None
    duration_days: int = 30
    platforms: list[str] = Field(default_factory=lambda: ["instagram", "linkedin"])
    content_count: int = 15


class ResearchGenerateRequest(BaseModel):
    brand_id: int
    focus_prompt: str = ""


class StrategyGenerateRequest(BaseModel):
    brand_id: int
    research_id: Optional[int] = None
    objective_prompt: str = ""


class ContentGenerateRequest(BaseModel):
    brand_id: int
    campaign_id: Optional[int] = None
    platform: str = "instagram"
    format: str = "post"
    pillar: str = "Skincare education"
    topic: str = ""


class ContentUpdateRequest(BaseModel):
    title: Optional[str] = None
    platform: Optional[str] = None
    format: Optional[str] = None
    pillar: Optional[str] = None
    hook: Optional[str] = None
    body: Optional[str] = None
    slides: Optional[list[dict[str, Any]]] = None
    caption: Optional[str] = None
    hashtags: Optional[list[str]] = None
    cta: Optional[str] = None
    visual_direction: Optional[str] = None
    scheduled_date: Optional[str] = None
    status: Optional[str] = None


class ApprovalActionRequest(BaseModel):
    action: str  # approved | revision_requested | rejected | pending_approval
    comment: str = ""
    reviewer_name: str = "Sarah Jenkins (Creative Director)"


class AssetCreateRequest(BaseModel):
    brand_id: int
    name: str
    category: str = "campaign_asset"
    file_url: str
    file_type: str = "image/png"
    file_size: str = "240 KB"
    tags: list[str] = Field(default_factory=list)
    notes: str = ""


class SettingsUpdateRequest(BaseModel):
    agency_name: Optional[str] = None
    gemini_api_key: Optional[str] = None
    tavily_api_key: Optional[str] = None
    default_model: Optional[str] = None
    demo_mode: Optional[bool] = None
