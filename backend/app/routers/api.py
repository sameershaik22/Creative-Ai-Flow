import os
import re
import uuid
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.agents.orchestrator import (
    run_content_agent,
    run_full_campaign_workflow,
    run_research_agent,
    run_review_agent,
    run_strategy_agent,
)
from app.auth import create_access_token, hash_password, verify_password
from app.database import get_db
from app.models import (
    ApprovalLog,
    Asset,
    Brand,
    Campaign,
    ContentItem,
    ResearchReport,
    Strategy,
    User,
    WorkspaceSetting,
)
from app.schemas import (
    ApprovalActionRequest,
    AssetCreateRequest,
    BrandCreate,
    BrandUpdate,
    ContentGenerateRequest,
    ContentUpdateRequest,
    LoginRequest,
    RegisterRequest,
    ResearchGenerateRequest,
    SettingsUpdateRequest,
    StrategyGenerateRequest,
    TokenResponse,
    WorkflowRunRequest,
)
from app.seed import seed_initial_data

router = APIRouter(prefix="/api")

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def _slugify(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug or f"brand-{uuid.uuid4().hex[:6]}"


@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    ws = db.query(WorkspaceSetting).first()
    return {
        "status": "ok",
        "service": "CreativeFlow AI API",
        "demo_mode": ws.demo_mode if ws else True,
        "gemini_configured": bool(ws and ws.gemini_api_key),
        "tavily_configured": bool(ws and ws.tavily_api_key),
    }


@router.post("/auth/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": user.email, "uid": user.id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "agency_name": user.agency_name,
            "role": user.role,
        },
    }


@router.post("/auth/register", response_model=TokenResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        email=payload.email,
        full_name=payload.full_name,
        agency_name=payload.agency_name,
        hashed_password=hash_password(payload.password),
        role="Agency Strategist",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": user.email, "uid": user.id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "agency_name": user.agency_name,
            "role": user.role,
        },
    }


@router.get("/dashboard")
def get_dashboard(brand_id: Optional[int] = None, db: Session = Depends(get_db)):
    brands = db.query(Brand).order_by(Brand.id.asc()).all()
    campaigns_q = db.query(Campaign)
    content_q = db.query(ContentItem)
    assets_q = db.query(Asset)
    if brand_id:
        campaigns_q = campaigns_q.filter(Campaign.brand_id == brand_id)
        content_q = content_q.filter(ContentItem.brand_id == brand_id)
        assets_q = assets_q.filter(Asset.brand_id == brand_id)

    campaigns = campaigns_q.order_by(Campaign.created_at.desc()).all()
    items = content_q.order_by(ContentItem.scheduled_date.asc()).all()
    assets = assets_q.all()

    pending_count = sum(1 for i in items if i.status == "pending_approval")
    approved_count = sum(1 for i in items if i.status in ("approved", "scheduled"))
    revision_count = sum(1 for i in items if i.status == "revision_requested")
    avg_score = round(sum(i.ai_quality_score or 0 for i in items) / max(len(items), 1), 1)

    platform_counts = {}
    pillar_counts = {}
    for i in items:
        platform_counts[i.platform] = platform_counts.get(i.platform, 0) + 1
        pillar_counts[i.pillar] = pillar_counts.get(i.pillar, 0) + 1

    ws = db.query(WorkspaceSetting).first()

    return {
        "kpis": {
            "total_brands": len(brands),
            "active_campaigns": len(campaigns),
            "content_generated": len(items),
            "pending_approvals": pending_count,
            "approved_content": approved_count,
            "revision_requested": revision_count,
            "total_assets": len(assets),
            "avg_quality_score": avg_score,
        },
        "platform_breakdown": platform_counts,
        "pillar_breakdown": pillar_counts,
        "campaigns": [
            {
                "id": c.id,
                "brand_id": c.brand_id,
                "title": c.title,
                "brief": c.brief,
                "objective": c.objective,
                "duration_days": c.duration_days,
                "platforms": c.platforms,
                "status": c.status,
                "progress_pct": c.progress_pct,
                "mode": c.mode,
                "workflow_log": c.workflow_log,
                "created_at": c.created_at,
            }
            for c in campaigns
        ],
        "recent_content": [
            {
                "id": i.id,
                "brand_id": i.brand_id,
                "title": i.title,
                "platform": i.platform,
                "format": i.format,
                "pillar": i.pillar,
                "status": i.status,
                "scheduled_date": i.scheduled_date,
                "ai_quality_score": i.ai_quality_score,
            }
            for i in items[:8]
        ],
        "brands": [
            {
                "id": b.id,
                "name": b.name,
                "slug": b.slug,
                "industry": b.industry,
                "tagline": b.tagline,
                "platforms": b.platforms,
                "brand_colors": b.brand_colors,
            }
            for b in brands
        ],
        "mode_info": {
            "demo_mode": ws.demo_mode if ws else True,
            "gemini_configured": bool(ws and ws.gemini_api_key),
            "tavily_configured": bool(ws and ws.tavily_api_key),
        },
    }


@router.get("/brands")
def list_brands(db: Session = Depends(get_db)):
    brands = db.query(Brand).order_by(Brand.id.asc()).all()
    results = []
    for b in brands:
        camp_count = db.query(Campaign).filter(Campaign.brand_id == b.id).count()
        content_count = db.query(ContentItem).filter(ContentItem.brand_id == b.id).count()
        results.append(
            {
                "id": b.id,
                "name": b.name,
                "slug": b.slug,
                "industry": b.industry,
                "tagline": b.tagline,
                "products_services": b.products_services,
                "target_market": b.target_market,
                "tone_personality": b.tone_personality,
                "brand_colors": b.brand_colors,
                "guidelines": b.guidelines,
                "website_url": b.website_url,
                "platforms": b.platforms,
                "created_at": b.created_at,
                "campaign_count": camp_count,
                "content_count": content_count,
            }
        )
    return results


@router.post("/brands")
def create_brand(payload: BrandCreate, db: Session = Depends(get_db)):
    base_slug = _slugify(payload.name)
    slug = base_slug
    counter = 1
    while db.query(Brand).filter(Brand.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    brand = Brand(
        name=payload.name,
        slug=slug,
        industry=payload.industry,
        tagline=payload.tagline,
        products_services=payload.products_services,
        target_market=payload.target_market,
        tone_personality=payload.tone_personality,
        brand_colors=payload.brand_colors,
        guidelines=payload.guidelines,
        website_url=payload.website_url,
        platforms=payload.platforms,
    )
    db.add(brand)
    db.commit()
    db.refresh(brand)
    return brand


@router.get("/brands/{brand_id}")
def get_brand(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    return brand


@router.patch("/brands/{brand_id}")
def update_brand(brand_id: int, payload: BrandUpdate, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(brand, field, value)
    db.commit()
    db.refresh(brand)
    return brand


@router.delete("/brands/{brand_id}")
def delete_brand(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    db.delete(brand)
    db.commit()
    return {"deleted": True, "id": brand_id}


@router.get("/research")
def list_research(brand_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(ResearchReport)
    if brand_id:
        q = q.filter(ResearchReport.brand_id == brand_id)
    return q.order_by(ResearchReport.created_at.desc()).all()


@router.post("/research/generate")
def generate_research(payload: ResearchGenerateRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == payload.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    data = run_research_agent(db, brand, payload.focus_prompt)
    row = ResearchReport(
        brand_id=brand.id,
        summary=data.get("summary", ""),
        industry_insights=data.get("industry_insights", []),
        competitors=data.get("competitors", []),
        audience_insights=data.get("audience_insights", {}),
        market_opportunities=data.get("market_opportunities", []),
        positioning_suggestions=data.get("positioning_suggestions", []),
        source_mode=data.get("source_mode", "illustrative_demo"),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/strategy")
def list_strategies(brand_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(Strategy)
    if brand_id:
        q = q.filter(Strategy.brand_id == brand_id)
    return q.order_by(Strategy.created_at.desc()).all()


@router.post("/strategy/generate")
def generate_strategy(payload: StrategyGenerateRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == payload.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    research_row = None
    if payload.research_id:
        research_row = db.query(ResearchReport).filter(ResearchReport.id == payload.research_id).first()
    if not research_row:
        research_row = (
            db.query(ResearchReport)
            .filter(ResearchReport.brand_id == brand.id)
            .order_by(ResearchReport.created_at.desc())
            .first()
        )
    research_dict = {"summary": research_row.summary if research_row else brand.target_market}
    data = run_strategy_agent(db, brand, research_dict, payload.objective_prompt)
    row = Strategy(
        brand_id=brand.id,
        campaign_objectives=data.get("campaign_objectives", []),
        personas=data.get("personas", []),
        key_messaging=data.get("key_messaging", {}),
        creative_direction=data.get("creative_direction", ""),
        content_pillars=data.get("content_pillars", []),
        campaign_themes=data.get("campaign_themes", []),
        mode=data.get("mode", "illustrative_demo"),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/content")
def list_content(
    brand_id: Optional[int] = None,
    platform: Optional[str] = None,
    status: Optional[str] = None,
    format: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(ContentItem)
    if brand_id:
        q = q.filter(ContentItem.brand_id == brand_id)
    if platform and platform != "all":
        q = q.filter(ContentItem.platform == platform)
    if status and status != "all":
        q = q.filter(ContentItem.status == status)
    if format and format != "all":
        q = q.filter(ContentItem.format == format)
    return q.order_by(ContentItem.scheduled_date.asc(), ContentItem.id.desc()).all()


@router.post("/content/generate")
def generate_content(payload: ContentGenerateRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == payload.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    strategy = (
        db.query(Strategy)
        .filter(Strategy.brand_id == brand.id)
        .order_by(Strategy.created_at.desc())
        .first()
    )
    strat_dict = {
        "content_pillars": strategy.content_pillars if strategy else [{"name": payload.pillar}]
    }
    topic_prompt = payload.topic or f"Create a high-converting {payload.format} for {payload.platform} under {payload.pillar}"
    generated = run_content_agent(
        db,
        brand,
        strat_dict,
        topic_prompt,
        [payload.platform],
        count=1,
    )
    reviewed = run_review_agent(brand, generated)[0]
    if payload.topic:
        reviewed["title"] = payload.topic
    reviewed["platform"] = payload.platform
    reviewed["format"] = payload.format
    reviewed["pillar"] = payload.pillar

    from datetime import date, timedelta

    row = ContentItem(
        brand_id=brand.id,
        campaign_id=payload.campaign_id,
        title=reviewed["title"],
        platform=reviewed["platform"],
        format=reviewed["format"],
        pillar=reviewed["pillar"],
        hook=reviewed["hook"],
        body=reviewed["body"],
        slides=reviewed.get("slides", []),
        caption=reviewed["caption"],
        hashtags=reviewed.get("hashtags", []),
        cta=reviewed["cta"],
        visual_direction=reviewed["visual_direction"],
        scheduled_date=(date.today() + timedelta(days=2)).isoformat(),
        status="pending_approval",
        ai_quality_score=reviewed["ai_quality_score"],
        review_notes=reviewed["review_notes"],
        version=1,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.patch("/content/{content_id}")
def update_content(content_id: int, payload: ContentUpdateRequest, db: Session = Depends(get_db)):
    item = db.query(ContentItem).filter(ContentItem.id == content_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Content item not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    item.version = (item.version or 1) + 1
    db.commit()
    db.refresh(item)
    return item


@router.post("/content/{content_id}/regenerate")
def regenerate_content(content_id: int, db: Session = Depends(get_db)):
    item = db.query(ContentItem).filter(ContentItem.id == content_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Content item not found")
    brand = db.query(Brand).filter(Brand.id == item.brand_id).first()
    generated = run_content_agent(
        db,
        brand,
        {"content_pillars": [{"name": item.pillar}]},
        f"Refresh angle and tighten hook for: {item.title}",
        [item.platform],
        count=1,
    )
    reviewed = run_review_agent(brand, generated)[0]
    item.hook = f"[Refreshed v{item.version + 1}] " + reviewed["hook"]
    item.caption = reviewed["caption"]
    item.cta = reviewed["cta"]
    item.ai_quality_score = min(9.8, round((item.ai_quality_score or 9.0) + 0.2, 1))
    item.version = (item.version or 1) + 1
    item.status = "pending_approval"
    db.commit()
    db.refresh(item)
    return item


@router.delete("/content/{content_id}")
def delete_content(content_id: int, db: Session = Depends(get_db)):
    item = db.query(ContentItem).filter(ContentItem.id == content_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Content item not found")
    db.delete(item)
    db.commit()
    return {"deleted": True, "id": content_id}


@router.get("/approvals")
def list_approvals(brand_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(ContentItem)
    if brand_id:
        q = q.filter(ContentItem.brand_id == brand_id)
    items = q.order_by(ContentItem.updated_at.desc()).all()
    logs = db.query(ApprovalLog).order_by(ApprovalLog.created_at.desc()).limit(30).all()
    return {"items": items, "logs": logs}


@router.post("/content/{content_id}/approval")
def act_on_approval(content_id: int, payload: ApprovalActionRequest, db: Session = Depends(get_db)):
    item = db.query(ContentItem).filter(ContentItem.id == content_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Content item not found")
    valid_actions = {"approved", "revision_requested", "rejected", "pending_approval", "scheduled"}
    if payload.action not in valid_actions:
        raise HTTPException(status_code=400, detail="Invalid approval action")
    item.status = payload.action
    if payload.comment:
        item.review_notes = payload.comment
    log = ApprovalLog(
        content_item_id=item.id,
        action=payload.action,
        reviewer_name=payload.reviewer_name,
        comment=payload.comment or f"Marked as {payload.action}",
        version_snapshot=item.version,
    )
    db.add(log)
    db.commit()
    db.refresh(item)
    return {"item": item, "log": log}


@router.get("/assets")
def list_assets(brand_id: Optional[int] = None, category: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Asset)
    if brand_id:
        q = q.filter(Asset.brand_id == brand_id)
    if category and category != "all":
        q = q.filter(Asset.category == category)
    return q.order_by(Asset.created_at.desc()).all()


@router.post("/assets")
def create_asset(payload: AssetCreateRequest, db: Session = Depends(get_db)):
    row = Asset(**payload.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.post("/assets/upload")
async def upload_asset(
    brand_id: int = Form(...),
    name: str = Form(...),
    category: str = Form("campaign_asset"),
    tags: str = Form(""),
    notes: str = Form(""),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    ext = os.path.splitext(file.filename or "asset.png")[1] or ".png"
    safe_filename = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / safe_filename
    content = await file.read()
    dest.write_bytes(content)

    size_kb = max(1, round(len(content) / 1024))
    tag_list = [t.strip() for t in tags.split(",") if t.strip()]
    row = Asset(
        brand_id=brand_id,
        name=name,
        category=category,
        file_url=f"/uploads/{safe_filename}",
        file_type=file.content_type or "application/octet-stream",
        file_size=f"{size_kb} KB",
        tags=tag_list,
        notes=notes,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/assets/{asset_id}")
def delete_asset(asset_id: int, db: Session = Depends(get_db)):
    row = db.query(Asset).filter(Asset.id == asset_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Asset not found")
    db.delete(row)
    db.commit()
    return {"deleted": True, "id": asset_id}


@router.get("/campaigns")
def list_campaigns(brand_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(Campaign)
    if brand_id:
        q = q.filter(Campaign.brand_id == brand_id)
    campaigns = q.order_by(Campaign.created_at.desc()).all()
    results = []
    for c in campaigns:
        total_items = db.query(ContentItem).filter(ContentItem.campaign_id == c.id).count()
        approved_items = (
            db.query(ContentItem)
            .filter(ContentItem.campaign_id == c.id, ContentItem.status.in_(["approved", "scheduled"]))
            .count()
        )
        results.append(
            {
                "id": c.id,
                "brand_id": c.brand_id,
                "title": c.title,
                "brief": c.brief,
                "objective": c.objective,
                "duration_days": c.duration_days,
                "platforms": c.platforms,
                "status": c.status,
                "progress_pct": c.progress_pct,
                "mode": c.mode,
                "workflow_log": c.workflow_log,
                "created_at": c.created_at,
                "total_items": total_items,
                "approved_items": approved_items,
            }
        )
    return results


@router.post("/campaigns/run-workflow")
def run_campaign_workflow_endpoint(payload: WorkflowRunRequest, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == payload.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    return run_full_campaign_workflow(
        db=db,
        brand=brand,
        prompt=payload.prompt,
        title=payload.title,
        duration_days=payload.duration_days,
        platforms=payload.platforms,
        content_count=payload.content_count,
    )


@router.get("/settings")
def get_workspace_settings(db: Session = Depends(get_db)):
    ws = db.query(WorkspaceSetting).first()
    if not ws:
        ws = WorkspaceSetting()
        db.add(ws)
        db.commit()
        db.refresh(ws)
    return {
        "agency_name": ws.agency_name,
        "gemini_api_key_set": bool(ws.gemini_api_key),
        "gemini_api_key_preview": f"...{ws.gemini_api_key[-4:]}" if ws.gemini_api_key else "",
        "tavily_api_key_set": bool(ws.tavily_api_key),
        "tavily_api_key_preview": f"...{ws.tavily_api_key[-4:]}" if ws.tavily_api_key else "",
        "default_model": ws.default_model,
        "demo_mode": ws.demo_mode,
        "updated_at": ws.updated_at,
    }


@router.patch("/settings")
def update_workspace_settings(payload: SettingsUpdateRequest, db: Session = Depends(get_db)):
    ws = db.query(WorkspaceSetting).first()
    if not ws:
        ws = WorkspaceSetting()
        db.add(ws)
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        if v is not None:
            setattr(ws, k, v)
    db.commit()
    db.refresh(ws)
    return {
        "updated": True,
        "agency_name": ws.agency_name,
        "gemini_api_key_set": bool(ws.gemini_api_key),
        "tavily_api_key_set": bool(ws.tavily_api_key),
        "default_model": ws.default_model,
        "demo_mode": ws.demo_mode,
    }


@router.post("/settings/reset-demo")
def reset_demo_workspace(db: Session = Depends(get_db)):
    seed_initial_data(db, force=True)
    return {"reset": True, "message": "GlowSkin & Veloce Brew showcase data restored."}
