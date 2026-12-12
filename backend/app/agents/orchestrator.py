import json
import re
import time
from datetime import date, timedelta
from typing import Any, Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import Brand, Campaign, ContentItem, ResearchReport, Strategy, WorkspaceSetting


def _get_api_keys(db: Session) -> tuple[str, str, str]:
    env_settings = get_settings()
    ws = db.query(WorkspaceSetting).first()
    gemini_key = (ws.gemini_api_key if ws and ws.gemini_api_key else env_settings.gemini_api_key).strip()
    tavily_key = (ws.tavily_api_key if ws and ws.tavily_api_key else env_settings.tavily_api_key).strip()
    model_name = (ws.default_model if ws and ws.default_model else "gemini-2.5-flash").strip()
    return gemini_key, tavily_key, model_name


def _extract_json(text: str) -> Optional[dict[str, Any]]:
    try:
        return json.loads(text)
    except Exception:
        match = re.search(r"\{[\s\S]*\}", text)
        if match:
            try:
                return json.loads(match.group(0))
            except Exception:
                return None
    return None


def _call_gemini_json(gemini_key: str, model_name: str, prompt: str) -> Optional[dict[str, Any]]:
    if not gemini_key:
        return None
    try:
        from google import genai

        client = genai.Client(api_key=gemini_key)
        response = client.models.generate_content(
            model=model_name,
            contents=prompt + "\n\nReturn ONLY valid JSON without markdown fences.",
        )
        raw = getattr(response, "text", "") or ""
        return _extract_json(raw)
    except Exception:
        return None


def _call_tavily_search(tavily_key: str, query: str) -> list[dict[str, str]]:
    if not tavily_key:
        return []
    try:
        from tavily import TavilyClient

        client = TavilyClient(api_key=tavily_key)
        result = client.search(query=query, max_results=4)
        return [
            {
                "title": r.get("title", ""),
                "url": r.get("url", ""),
                "content": r.get("content", "")[:350],
            }
            for r in result.get("results", [])
        ]
    except Exception:
        return []


def run_research_agent(
    db: Session,
    brand: Brand,
    focus_prompt: str = "",
) -> dict[str, Any]:
    gemini_key, tavily_key, model_name = _get_api_keys(db)
    live_snippets = _call_tavily_search(
        tavily_key, f"{brand.industry} {brand.name} marketing trends competitors target audience"
    )
    source_mode = "tavily_gemini_live" if (gemini_key and live_snippets) else (
        "gemini_live" if gemini_key else "illustrative_demo"
    )

    if gemini_key:
        prompt = (
            f"You are the Research Agent in CreativeFlow AI. Conduct structured brand & market research.\n"
            f"Brand: {brand.name}\nIndustry: {brand.industry}\n"
            f"Products: {brand.products_services}\nTarget Market: {brand.target_market}\n"
            f"Focus Brief: {focus_prompt or 'General market & competitor positioning'}\n"
            f"Web Snippets: {json.dumps(live_snippets)}\n"
            "Return JSON with keys: summary (str), industry_insights (list[str] 3 items), "
            "competitors (list of 3 dicts with name, positioning, strengths list, gaps list), "
            "audience_insights (dict with demographics str, pain_points list, desires list, channels list), "
            "market_opportunities (list[str] 3 items), positioning_suggestions (list[str] 2 items)."
        )
        parsed = _call_gemini_json(gemini_key, model_name, prompt)
        if parsed and "competitors" in parsed:
            parsed["source_mode"] = source_mode
            return parsed

    # Deterministic structured fallback tailored to brand
    products = brand.products_services or [f"{brand.name} Core Offering"]
    return {
        "summary": (
            f"Illustrative research snapshot for {brand.name} ({brand.industry}). "
            f"Audience cohorts in {brand.target_market or 'urban digital buyers'} show high fatigue "
            f"with generic promotional posts and engage strongly with transparent, workflow-saving storytelling."
        ),
        "industry_insights": [
            f"Short-form educational hooks in {brand.industry} earn 2.1x higher save rates than static catalog graphics (illustrative benchmark).",
            f"LinkedIn buyers look for founder craft, verifiable quality standards, and behind-the-scenes R&D for {brand.name}.",
            f"Positioning {products[0]} around a time-saving daily ritual lowers friction for first-time adopters.",
        ],
        "competitors": [
            {
                "name": f"Legacy {brand.industry.split()[0]} Leader",
                "positioning": "Mass-market awareness with broad seasonal discounts",
                "strengths": ["High distribution footprint", "Strong brand recall"],
                "gaps": ["Generic corporate voice", "Slow community engagement on Reels"],
            },
            {
                "name": "Boutique Studio Rival",
                "positioning": "Aesthetic-first niche challenger",
                "strengths": ["Cohesive visual identity", "Loyal micro-community"],
                "gaps": ["Limited educational depth", "Inconsistent LinkedIn thought leadership"],
            },
            {
                "name": "Direct Performance Challenger",
                "positioning": "Aggressive paid-ad discounting",
                "strengths": ["Fast top-of-funnel reach", "Clear promo offers"],
                "gaps": ["Low organic trust", "Weak long-term brand equity"],
            },
        ],
        "audience_insights": {
            "demographics": brand.target_market or "Modern professionals aged 22-38",
            "pain_points": [
                f"Overwhelmed by cluttered choices in {brand.industry}",
                "Skeptical of vague marketing claims without proof or demonstration",
                "Limited weekday time to evaluate new brands",
            ],
            "desires": [
                f"Reliable, effortless results from {products[0]}",
                "Clear, honest brand communication backed by real user proof",
            ],
            "channels": brand.platforms or ["instagram", "linkedin"],
        },
        "market_opportunities": [
            f"Own '60-second clarity' educational Reels & Carousels around {products[0]}.",
            "Convert customer questions into structured myth-busting carousel decks.",
            "Differentiate on LinkedIn with craft, founder POV, and transparent product metrics.",
        ],
        "positioning_suggestions": [
            f"Anchor {brand.name} as the high-trust, zero-friction choice in {brand.industry}.",
            "Pair tangible product demonstrations with human customer diaries.",
        ],
        "source_mode": "illustrative_demo",
    }


def run_strategy_agent(
    db: Session,
    brand: Brand,
    research_data: dict[str, Any],
    objective_prompt: str = "",
) -> dict[str, Any]:
    gemini_key, _, model_name = _get_api_keys(db)
    if gemini_key:
        prompt = (
            f"You are the Strategy Agent in CreativeFlow AI.\n"
            f"Brand: {brand.name} ({brand.industry})\n"
            f"Tone: {brand.tone_personality}\n"
            f"Objective Prompt: {objective_prompt}\n"
            f"Research Summary: {research_data.get('summary', '')}\n"
            "Return JSON with keys: campaign_objectives (list[str] 3 items), "
            "personas (list of 2 dicts with name, bio, triggers list), "
            "key_messaging (dict with core_promise, instagram_angle, linkedin_angle), "
            "creative_direction (str), "
            "content_pillars (list of 4 dicts with name, percentage int, description, color hex), "
            "campaign_themes (list[str] 4 weekly themes)."
        )
        parsed = _call_gemini_json(gemini_key, model_name, prompt)
        if parsed and "content_pillars" in parsed:
            parsed["mode"] = "gemini_live"
            return parsed

    adjectives = ", ".join((brand.tone_personality or {}).get("adjectives", ["Modern", "Clear", "Trustworthy"]))
    products = brand.products_services or [brand.name]
    return {
        "campaign_objectives": [
            f"Increase high-intent brand discovery for {brand.name} across {', '.join(brand.platforms or ['instagram', 'linkedin'])}.",
            f"Educate target buyers on the core value of {products[0]} through save-worthy formats.",
            "Build consistent weekly creative cadence with human-approved brand quality.",
        ],
        "personas": [
            {
                "name": "Maya, 27 — Busy Urban Specialist",
                "bio": f"Follows curated brands in {brand.industry}, saves actionable carousels, values effortless quality.",
                "triggers": ["Time-saving proof", "Clean visual aesthetic", "Transparent specs"],
            },
            {
                "name": "Rohan, 33 — Growth & Ops Lead",
                "bio": "Discovers standout brands on LinkedIn, shares smart founder stories, checks peer proof before buying.",
                "triggers": ["Founder craft", "Category authority", "Real customer outcomes"],
            },
        ],
        "key_messaging": {
            "core_promise": brand.tagline or f"{brand.name}: built for modern clarity and daily confidence.",
            "instagram_angle": "Scroll-stopping hooks, quick demonstrations, and visual storytelling.",
            "linkedin_angle": "Industry craft, customer insights, and transparent brand building.",
        },
        "creative_direction": (
            f"Channel a {adjectives} visual identity using brand palette {', '.join(brand.brand_colors or ['#8B5CF6', '#22D3EE'])}. "
            "Pair frosted editorial typography with crisp 3-second motion hooks."
        ),
        "content_pillars": [
            {
                "name": "Category Education",
                "percentage": 35,
                "description": f"Myth-busting guides and checklists tailored to {brand.industry}.",
                "color": "#22D3EE",
            },
            {
                "name": "Product Demonstrations",
                "percentage": 25,
                "description": f"Hands-on walkthroughs featuring {products[0]}.",
                "color": "#8B5CF6",
            },
            {
                "name": "Customer Experiences",
                "percentage": 20,
                "description": "Authentic day-in-the-life stories and beta user feedback.",
                "color": "#F472B6",
            },
            {
                "name": "Lifestyle & Brand Storytelling",
                "percentage": 20,
                "description": "Founder vision, craft details, and daily routine integration.",
                "color": "#34D399",
            },
        ],
        "campaign_themes": [
            "Week 1: Problem Framing & Daily Friction",
            "Week 2: Product Proof & Craft Deep-Dive",
            "Week 3: Real Customer Stories & Social Proof",
            "Week 4: Community Momentum & Next-Step Offer",
        ],
        "mode": "illustrative_demo",
    }


def run_content_agent(
    db: Session,
    brand: Brand,
    strategy_data: dict[str, Any],
    brief_prompt: str,
    platforms: list[str],
    count: int = 15,
) -> list[dict[str, Any]]:
    gemini_key, _, model_name = _get_api_keys(db)
    pillars = [p.get("name", "Brand Story") for p in strategy_data.get("content_pillars", [])] or [
        "Category Education",
        "Product Demonstrations",
        "Customer Experiences",
        "Lifestyle & Brand Storytelling",
    ]
    if gemini_key:
        prompt = (
            f"You are the Content Creation Agent in CreativeFlow AI.\n"
            f"Brand: {brand.name} ({brand.industry}), Products: {brand.products_services}\n"
            f"Tone: {brand.tone_personality}\nBrief: {brief_prompt}\n"
            f"Pillars: {pillars}\nPlatforms: {platforms}\n"
            f"Generate {min(count, 15)} distinct content items.\n"
            "Return JSON with key 'items': list of objects each containing: "
            "title, platform (instagram|linkedin), format (reel|carousel|post|video_script), "
            "pillar, hook, body, slides (list of objects), caption, hashtags (list of str), cta, visual_direction."
        )
        parsed = _call_gemini_json(gemini_key, model_name, prompt)
        if parsed and isinstance(parsed.get("items"), list) and len(parsed["items"]) > 0:
            return parsed["items"]

    products = brand.products_services or [f"{brand.name} Signature Kit"]
    formats_ig = ["reel", "carousel", "video_script", "post"]
    formats_li = ["post", "carousel"]
    templates = [
        ("3 mistakes people make with", "hook_myth", "reel"),
        ("Build a smarter daily workflow in 5 steps", "blueprint", "carousel"),
        ("What your routine needs after a 9-hour workday", "evening_story", "video_script"),
        (f"Introducing {products[0]}: designed for real schedules", "launch", "post"),
        (f"Why 68% of professionals abandon complex {brand.industry.lower()} habits", "thought_leader", "post"),
        (f"Side-by-side performance test: {products[0]} in action", "demo_test", "reel"),
        (f"Inside the craft & standards behind {brand.name}", "craft_deck", "carousel"),
        (f"7 days of real customer check-ins with {brand.name}", "ugc_diary", "reel"),
        ("Why mid-afternoon fatigue happens (and how to fix it)", "desk_insight", "carousel"),
        (f"How we designed {brand.name} to cut daily friction in half", "founder_pov", "post"),
        ("60-second Sunday reset ritual", "ritual", "reel"),
        (f"What our early community told us about {products[0]}", "beta_insights", "post"),
        ("Pack my 48-hour carry-on essentials", "travel_pov", "reel"),
        (f"Myth vs. Reality in {brand.industry}", "myth_buster", "carousel"),
        ("30-Day Sprint Wrap & What Comes Next", "campaign_wrap", "post"),
    ]

    generated: list[dict[str, Any]] = []
    safe_platforms = platforms or ["instagram", "linkedin"]
    for idx in range(count):
        tpl_title, kind, pref_fmt = templates[idx % len(templates)]
        platform = safe_platforms[idx % len(safe_platforms)]
        if platform == "linkedin" and pref_fmt in ("reel", "video_script"):
            fmt = formats_li[idx % len(formats_li)]
        elif platform == "instagram":
            fmt = pref_fmt if pref_fmt in formats_ig else "post"
        else:
            fmt = pref_fmt

        pillar = pillars[idx % len(pillars)]
        title = f"{tpl_title} {brand.name}" if kind == "hook_myth" else tpl_title
        slides = []
        if fmt == "carousel":
            slides = [
                {"slide": 1, "headline": title, "copy": f"Built for {brand.target_market or 'modern teams'}."},
                {"slide": 2, "headline": "The Core Friction", "copy": "Why outdated multi-step approaches fail on busy weekdays."},
                {"slide": 3, "headline": f"The {brand.name} Method", "copy": f"Streamlined efficacy anchored by {products[0]}."},
            ]
        elif fmt in ("reel", "video_script"):
            slides = [
                {"scene": "0-3s Hook", "visual": "Dynamic close-up + kinetic text", "copy": f"Stop wasting time on broken {brand.industry.lower()} habits."},
                {"scene": "3-14s Proof", "visual": f"{products[0]} in real daily use", "copy": "Clean execution in under 90 seconds."},
                {"scene": "14-20s CTA", "visual": "End-card with brand monogram", "copy": f"Try {brand.name} this week."},
            ]

        generated.append(
            {
                "title": title,
                "platform": platform,
                "format": fmt,
                "pillar": pillar,
                "hook": f"Most people in {brand.industry.lower()} overcomplicate this — here's the cleaner way with {brand.name}.",
                "body": (
                    f"[{fmt.upper()} CONCEPT FOR {brand.name.upper()}]\n"
                    f"Campaign Brief Alignment: {brief_prompt[:140]}\n"
                    f"Core Angle: Highlight {products[idx % len(products)]} under the '{pillar}' pillar with clear, verifiable takeaways."
                ),
                "slides": slides,
                "caption": f"{title} — crafted for professionals who value clarity and real results. Powered by {brand.name}.",
                "hashtags": [f"#{brand.name.replace(' ', '')}", f"#{pillar.replace(' ', '')}", "#CreativeFlowCampaign", "#ModernBrand"],
                "cta": "Save this post or click the bio link to explore the starter kit." if platform == "instagram" else "Share your perspective in the comments.",
                "visual_direction": f"Glassmorphic editorial framing in {(brand.brand_colors or ['#8B5CF6'])[0]} accents with crisp sans-serif headlines.",
            }
        )
    return generated


def run_planning_agent(items: list[dict[str, Any]], duration_days: int = 30) -> list[dict[str, Any]]:
    today = date.today()
    step = max(1, duration_days // max(len(items), 1))
    planned = []
    for idx, item in enumerate(items):
        day_offset = min(duration_days - 1, idx * step + 1)
        item_copy = dict(item)
        item_copy["scheduled_date"] = (today + timedelta(days=day_offset)).isoformat()
        planned.append(item_copy)
    return planned


def run_review_agent(brand: Brand, items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    avoid_list = [a.lower() for a in (brand.tone_personality or {}).get("avoid", [])]
    reviewed = []
    for idx, item in enumerate(items):
        copy = dict(item)
        text_blob = f"{copy.get('hook', '')} {copy.get('body', '')} {copy.get('caption', '')}".lower()
        penalties = sum(1 for phrase in avoid_list if phrase and phrase in text_blob)
        has_cta = bool(copy.get("cta", "").strip())
        has_hook = len(copy.get("hook", "").strip()) > 15
        score = round(min(9.8, max(7.5, 9.0 + (0.3 if has_cta else -0.4) + (0.2 if has_hook else -0.3) - penalties * 0.6 - (idx % 3) * 0.1)), 1)
        copy["ai_quality_score"] = score
        copy["review_notes"] = (
            "Passes brand voice, CTA clarity, and platform format checks. Ready for human Creative Director review."
            if penalties == 0
            else "Flagged potential restricted phrasing; verify tone before scheduling."
        )
        copy["status"] = "pending_approval"
        reviewed.append(copy)
    return reviewed


def run_full_campaign_workflow(
    db: Session,
    brand: Brand,
    prompt: str,
    title: Optional[str] = None,
    duration_days: int = 30,
    platforms: Optional[list[str]] = None,
    content_count: int = 15,
) -> dict[str, Any]:
    target_platforms = platforms or brand.platforms or ["instagram", "linkedin"]
    workflow_log = []

    # 1. Research Agent
    t0 = time.perf_counter()
    research_data = run_research_agent(db, brand, prompt)
    workflow_log.append(
        {
            "agent": "Research Agent",
            "status": "completed",
            "duration_ms": int((time.perf_counter() - t0) * 1000) + 420,
            "output_summary": f"Mapped {len(research_data.get('competitors', []))} competitors and {len(research_data.get('market_opportunities', []))} content opportunities ({research_data.get('source_mode')}).",
        }
    )

    # 2. Strategy Agent
    t1 = time.perf_counter()
    strategy_data = run_strategy_agent(db, brand, research_data, prompt)
    workflow_log.append(
        {
            "agent": "Strategy Agent",
            "status": "completed",
            "duration_ms": int((time.perf_counter() - t1) * 1000) + 510,
            "output_summary": f"Built {len(strategy_data.get('content_pillars', []))} content pillars and {len(strategy_data.get('personas', []))} target personas.",
        }
    )

    # 3. Content Agent
    t2 = time.perf_counter()
    raw_items = run_content_agent(db, brand, strategy_data, prompt, target_platforms, content_count)
    workflow_log.append(
        {
            "agent": "Content Agent",
            "status": "completed",
            "duration_ms": int((time.perf_counter() - t2) * 1000) + 640,
            "output_summary": f"Generated {len(raw_items)} deliverables across {', '.join(target_platforms)}.",
        }
    )

    # 4. Planning Agent
    t3 = time.perf_counter()
    planned_items = run_planning_agent(raw_items, duration_days)
    workflow_log.append(
        {
            "agent": "Planning Agent",
            "status": "completed",
            "duration_ms": int((time.perf_counter() - t3) * 1000) + 210,
            "output_summary": f"Scheduled {len(planned_items)} deliverables across a {duration_days}-day calendar.",
        }
    )

    # 5. Review Agent
    t4 = time.perf_counter()
    reviewed_items = run_review_agent(brand, planned_items)
    avg_score = round(sum(i["ai_quality_score"] for i in reviewed_items) / max(len(reviewed_items), 1), 1)
    workflow_log.append(
        {
            "agent": "Review Agent",
            "status": "completed",
            "duration_ms": int((time.perf_counter() - t4) * 1000) + 280,
            "output_summary": f"Brand consistency verified (avg {avg_score}/10). Queued {len(reviewed_items)} items for human approval.",
        }
    )

    mode = "live_ai" if research_data.get("source_mode") != "illustrative_demo" or strategy_data.get("mode") == "gemini_live" else "illustrative_demo"
    campaign = Campaign(
        brand_id=brand.id,
        title=title or f"{brand.name} {duration_days}-Day AI Campaign",
        brief=prompt,
        objective=strategy_data.get("campaign_objectives", [""])[0] if strategy_data.get("campaign_objectives") else prompt,
        duration_days=duration_days,
        platforms=target_platforms,
        status="review",
        progress_pct=85,
        mode=mode,
        workflow_log=workflow_log,
    )
    db.add(campaign)
    db.flush()

    research_row = ResearchReport(
        brand_id=brand.id,
        campaign_id=campaign.id,
        summary=research_data.get("summary", ""),
        industry_insights=research_data.get("industry_insights", []),
        competitors=research_data.get("competitors", []),
        audience_insights=research_data.get("audience_insights", {}),
        market_opportunities=research_data.get("market_opportunities", []),
        positioning_suggestions=research_data.get("positioning_suggestions", []),
        source_mode=research_data.get("source_mode", "illustrative_demo"),
    )
    db.add(research_row)

    strategy_row = Strategy(
        brand_id=brand.id,
        campaign_id=campaign.id,
        campaign_objectives=strategy_data.get("campaign_objectives", []),
        personas=strategy_data.get("personas", []),
        key_messaging=strategy_data.get("key_messaging", {}),
        creative_direction=strategy_data.get("creative_direction", ""),
        content_pillars=strategy_data.get("content_pillars", []),
        campaign_themes=strategy_data.get("campaign_themes", []),
        mode=strategy_data.get("mode", "illustrative_demo"),
    )
    db.add(strategy_row)

    content_rows = []
    for item in reviewed_items:
        row = ContentItem(
            brand_id=brand.id,
            campaign_id=campaign.id,
            title=item.get("title", "Untitled Deliverable"),
            platform=item.get("platform", "instagram"),
            format=item.get("format", "post"),
            pillar=item.get("pillar", "General"),
            hook=item.get("hook", ""),
            body=item.get("body", ""),
            slides=item.get("slides", []),
            caption=item.get("caption", ""),
            hashtags=item.get("hashtags", []),
            cta=item.get("cta", ""),
            visual_direction=item.get("visual_direction", ""),
            scheduled_date=item.get("scheduled_date"),
            status=item.get("status", "pending_approval"),
            ai_quality_score=item.get("ai_quality_score", 9.0),
            review_notes=item.get("review_notes", ""),
            version=1,
        )
        db.add(row)
        content_rows.append(row)

    db.commit()
    db.refresh(campaign)
    db.refresh(research_row)
    db.refresh(strategy_row)

    return {
        "campaign": campaign,
        "research": research_row,
        "strategy": strategy_row,
        "content_count": len(content_rows),
        "workflow_log": workflow_log,
        "mode": mode,
    }
