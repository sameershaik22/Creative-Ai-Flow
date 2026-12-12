from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    JSON,
)
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    agency_name = Column(String(255), default="MediaSolace Showcase Agency")
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="Creative Director")
    created_at = Column(DateTime(timezone=True), default=utcnow)


class WorkspaceSetting(Base):
    __tablename__ = "workspace_settings"

    id = Column(Integer, primary_key=True, index=True)
    agency_name = Column(String(255), default="CreativeFlow Studio")
    gemini_api_key = Column(String(500), default="")
    tavily_api_key = Column(String(500), default="")
    default_model = Column(String(100), default="gemini-2.5-flash")
    demo_mode = Column(Boolean, default=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class Brand(Base):
    __tablename__ = "brands"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, index=True, nullable=False)
    industry = Column(String(255), nullable=False)
    tagline = Column(String(500), default="")
    products_services = Column(JSON, default=list)
    target_market = Column(Text, default="")
    tone_personality = Column(JSON, default=dict)
    brand_colors = Column(JSON, default=list)
    guidelines = Column(Text, default="")
    website_url = Column(String(500), default="")
    platforms = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    campaigns = relationship("Campaign", back_populates="brand", cascade="all, delete-orphan")
    research_reports = relationship("ResearchReport", back_populates="brand", cascade="all, delete-orphan")
    strategies = relationship("Strategy", back_populates="brand", cascade="all, delete-orphan")
    content_items = relationship("ContentItem", back_populates="brand", cascade="all, delete-orphan")
    assets = relationship("Asset", back_populates="brand", cascade="all, delete-orphan")


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=False)
    title = Column(String(255), nullable=False)
    brief = Column(Text, nullable=False)
    objective = Column(Text, default="")
    duration_days = Column(Integer, default=30)
    platforms = Column(JSON, default=list)
    status = Column(String(50), default="active")
    progress_pct = Column(Integer, default=65)
    mode = Column(String(50), default="illustrative_demo")
    workflow_log = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    brand = relationship("Brand", back_populates="campaigns")
    research_reports = relationship("ResearchReport", back_populates="campaign")
    strategies = relationship("Strategy", back_populates="campaign")
    content_items = relationship("ContentItem", back_populates="campaign")


class ResearchReport(Base):
    __tablename__ = "research_reports"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=False)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=True)
    summary = Column(Text, default="")
    industry_insights = Column(JSON, default=list)
    competitors = Column(JSON, default=list)
    audience_insights = Column(JSON, default=dict)
    market_opportunities = Column(JSON, default=list)
    positioning_suggestions = Column(JSON, default=list)
    source_mode = Column(String(50), default="illustrative_demo")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    brand = relationship("Brand", back_populates="research_reports")
    campaign = relationship("Campaign", back_populates="research_reports")


class Strategy(Base):
    __tablename__ = "strategies"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=False)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=True)
    campaign_objectives = Column(JSON, default=list)
    personas = Column(JSON, default=list)
    key_messaging = Column(JSON, default=dict)
    creative_direction = Column(Text, default="")
    content_pillars = Column(JSON, default=list)
    campaign_themes = Column(JSON, default=list)
    mode = Column(String(50), default="illustrative_demo")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    brand = relationship("Brand", back_populates="strategies")
    campaign = relationship("Campaign", back_populates="strategies")


class ContentItem(Base):
    __tablename__ = "content_items"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=False)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=True)
    title = Column(String(255), nullable=False)
    platform = Column(String(50), nullable=False)
    format = Column(String(50), nullable=False)
    pillar = Column(String(120), default="General")
    hook = Column(Text, default="")
    body = Column(Text, default="")
    slides = Column(JSON, default=list)
    caption = Column(Text, default="")
    hashtags = Column(JSON, default=list)
    cta = Column(String(500), default="")
    visual_direction = Column(Text, default="")
    scheduled_date = Column(String(20), nullable=True)
    status = Column(String(50), default="pending_approval")
    ai_quality_score = Column(Float, default=9.1)
    review_notes = Column(Text, default="")
    version = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    brand = relationship("Brand", back_populates="content_items")
    campaign = relationship("Campaign", back_populates="content_items")
    approval_logs = relationship("ApprovalLog", back_populates="content_item", cascade="all, delete-orphan")


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=False)
    name = Column(String(255), nullable=False)
    category = Column(String(80), default="campaign_asset")
    file_url = Column(String(1000), nullable=False)
    file_type = Column(String(80), default="image/svg+xml")
    file_size = Column(String(50), default="124 KB")
    tags = Column(JSON, default=list)
    notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    brand = relationship("Brand", back_populates="assets")


class ApprovalLog(Base):
    __tablename__ = "approval_logs"

    id = Column(Integer, primary_key=True, index=True)
    content_item_id = Column(Integer, ForeignKey("content_items.id"), nullable=False)
    action = Column(String(50), nullable=False)
    reviewer_name = Column(String(255), default="Agency Strategist")
    comment = Column(Text, default="")
    version_snapshot = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    content_item = relationship("ContentItem", back_populates="approval_logs")
