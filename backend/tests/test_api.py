from app.database import Base, SessionLocal, engine
from app.routers.api import (
    act_on_approval,
    create_brand,
    delete_brand,
    get_dashboard,
    health_check,
    list_brands,
    run_campaign_workflow_endpoint,
)
from app.schemas import ApprovalActionRequest, BrandCreate, WorkflowRunRequest
from app.seed import seed_initial_data


def _setup_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_initial_data(db)
    return db


def test_health_and_seeded_glowskin():
    db = _setup_db()
    try:
        health = health_check(db=db)
        assert health["status"] == "ok"

        brands = list_brands(db=db)
        assert any(b["name"] == "GlowSkin" for b in brands)

        dash = get_dashboard(db=db)
        assert dash["kpis"]["content_generated"] >= 15
    finally:
        db.close()


def test_brand_crud_workflow_and_approval():
    db = _setup_db()
    try:
        created = create_brand(
            BrandCreate(
                name="Aura Botanics Test",
                industry="Clean Skincare",
                tagline="Botanical science for city skin.",
                products_services=["Hydra Mist"],
                target_market="Professionals 24-34",
                tone_personality={"adjectives": ["Warm", "Clinical"]},
                platforms=["instagram", "linkedin"],
            ),
            db=db,
        )
        assert created.id is not None

        wf = run_campaign_workflow_endpoint(
            WorkflowRunRequest(
                brand_id=created.id,
                prompt="Launch a 14-day hydration campaign targeting city professionals.",
                duration_days=14,
                platforms=["instagram", "linkedin"],
                content_count=4,
            ),
            db=db,
        )
        assert len(wf["workflow_log"]) == 5
        assert wf["content_count"] == 4

        dash = get_dashboard(brand_id=created.id, db=db)
        first_item_id = dash["recent_content"][0]["id"]
        approval = act_on_approval(
            first_item_id,
            ApprovalActionRequest(action="approved", comment="Looks crisp!"),
            db=db,
        )
        assert approval["item"].status == "approved"

        deleted = delete_brand(created.id, db=db)
        assert deleted["deleted"] is True
    finally:
        db.close()
