from datetime import date, timedelta
from sqlalchemy.orm import Session

from app.auth import hash_password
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


def seed_initial_data(db: Session, force: bool = False) -> None:
    if force:
        db.query(ApprovalLog).delete()
        db.query(ContentItem).delete()
        db.query(Strategy).delete()
        db.query(ResearchReport).delete()
        db.query(Asset).delete()
        db.query(Campaign).delete()
        db.query(Brand).delete()
        db.commit()

    if not db.query(WorkspaceSetting).first():
        db.add(
            WorkspaceSetting(
                agency_name="MediaSolace Showcase Agency",
                default_model="gemini-2.5-flash",
                demo_mode=True,
            )
        )

    if not db.query(User).filter(User.email == "demo@creativeflow.ai").first():
        db.add(
            User(
                email="demo@creativeflow.ai",
                full_name="Aarav Mehta",
                agency_name="MediaSolace Partner Studio",
                hashed_password=hash_password("creativeflow123"),
                role="Creative Director",
            )
        )

    if db.query(Brand).first():
        db.commit()
        return

    # 1. Primary Showcase Brand: GlowSkin
    glowskin = Brand(
        name="GlowSkin",
        slug="glowskin",
        industry="Premium Skincare & Clean Beauty",
        tagline="Barrier-first clinical hydration engineered for high-speed city mornings.",
        products_services=[
            "Daily Hydration Barrier Gel-Cream",
            "Niacinamide 5% + Ceramide Morning Serum",
            "Overnight Recovery Peptide Mask",
            "SPF 50 Invisible Dew Fluid",
        ],
        target_market="Urban working professionals aged 22-35 seeking minimal, science-backed 3-step skincare routines.",
        tone_personality={
            "adjectives": ["Editorial", "Clinical-Warm", "Effortless", "Trustworthy"],
            "formality": 62,
            "warmth": 78,
            "boldness": 68,
            "avoid": ["Miracle cure claims", "Overly technical jargon", "Aggressive FOMO"],
        },
        brand_colors=["#B45338", "#2F6F5E", "#D4A373", "#1C1917"],
        guidelines=(
            "Lead with time-saving efficacy and dermatologist-tested transparency. "
            "Pair sunlit editorial skin textures with clean typographic callouts. "
            "Instagram leans visual storytelling & routine Reels; LinkedIn leans founder science & formulation craft."
        ),
        website_url="https://glowskin-demo.creativeflow.ai",
        platforms=["instagram", "linkedin"],
    )
    db.add(glowskin)
    db.flush()

    # Secondary brand so multi-client agency switcher feels real
    velour = Brand(
        name="Veloce Brew",
        slug="veloce-brew",
        industry="Specialty Functional Coffee",
        tagline="Adaptogenic cold-brew rituals for deep-work mornings.",
        products_services=[
            "Lion's Mane Cold Brew Concentrate",
            "Oat Cortado Ready-to-Drink",
            "Morning Focus Starter Kit",
        ],
        target_market="Founders, designers, and remote creatives aged 24-40.",
        tone_personality={
            "adjectives": ["Crisp", "Witty", "Kinetic", "Modern"],
            "formality": 45,
            "warmth": 70,
            "boldness": 84,
            "avoid": ["Generic hustle-bro tropes"],
        },
        brand_colors=["#F59E0B", "#10B981", "#1E293B"],
        guidelines="Focus on sustained calm clarity rather than caffeine jitters.",
        website_url="https://velocebrew-demo.creativeflow.ai",
        platforms=["instagram", "linkedin"],
    )
    db.add(velour)
    db.flush()

    # 2. GlowSkin Active Campaign
    campaign = Campaign(
        brand_id=glowskin.id,
        title="GlowSkin 30-Day Urban Radiance Sprint",
        brief=(
            "Create a 30-day Instagram and LinkedIn campaign for a premium skincare brand "
            "targeting working professionals aged 22-35. Research competitors, identify content "
            "opportunities, develop a creative strategy, and generate the first 15 content ideas."
        ),
        objective="Increase brand awareness and drive high-intent Instagram saves/shares and LinkedIn brand authority among urban professionals aged 22-35.",
        duration_days=30,
        platforms=["instagram", "linkedin"],
        status="active",
        progress_pct=72,
        mode="illustrative_demo",
        workflow_log=[
            {
                "agent": "Research Agent",
                "status": "completed",
                "duration_ms": 1420,
                "output_summary": "Analyzed 3 premium D2C skincare benchmarks and mapped 4 high-opportunity audience friction points (illustrative demo data).",
            },
            {
                "agent": "Strategy Agent",
                "status": "completed",
                "duration_ms": 1680,
                "output_summary": "Defined 2 core personas, 4 weighted content pillars, and dual-platform Instagram + LinkedIn messaging architecture.",
            },
            {
                "agent": "Content Agent",
                "status": "completed",
                "duration_ms": 2340,
                "output_summary": "Generated 15 structured deliverables across Reels, Carousels, Video Scripts, and LinkedIn thought-leadership posts.",
            },
            {
                "agent": "Planning Agent",
                "status": "completed",
                "duration_ms": 890,
                "output_summary": "Distributed 15 launch deliverables across a 30-day alternating cadence avoiding pillar fatigue.",
            },
            {
                "agent": "Review Agent",
                "status": "completed",
                "duration_ms": 1120,
                "output_summary": "Scored all 15 deliverables (avg 9.2/10 brand consistency) and queued items for human Creative Director sign-off.",
            },
        ],
    )
    db.add(campaign)
    db.flush()

    # 3. Research Report for GlowSkin
    research = ResearchReport(
        brand_id=glowskin.id,
        campaign_id=campaign.id,
        summary=(
            "Illustrative agency research brief for GlowSkin. Urban professionals aged 22-35 experience "
            "'routine fatigue' from 8-step influencer routines and respond strongly to 90-second barrier-care "
            "systems backed by ingredient transparency."
        ),
        industry_insights=[
            "Short-form 'get ready with me before work' skincare routines outperform studio product flat-lays on save-to-reach ratio.",
            "LinkedIn skincare audience responds to formulation transparency, sustainable packaging craft, and founder R&D storytelling.",
            "Skin-barrier repair and blue-light/commute pollution protection are top search triggers for 22-35 metro cohorts.",
        ],
        competitors=[
            {
                "name": "Minimalist Lab (Benchmark)",
                "positioning": "Ingredient-first clinical actives at accessible price points",
                "strengths": ["High ingredient literacy", "Strong dermatology credibility"],
                "gaps": ["Cold clinical aesthetic lacks morning lifestyle warmth", "Low LinkedIn founder narrative"],
            },
            {
                "name": "DewCraft Botanicals (Benchmark)",
                "positioning": "Sensorial clean beauty focused on aesthetic packaging",
                "strengths": ["High Instagram visual polish", "Strong gifting appeal"],
                "gaps": ["Vague efficacy claims", "Few educational carousels explaining why ingredients work"],
            },
            {
                "name": "Aether Derm (Benchmark)",
                "positioning": "Luxury dermatologist clinic spin-off",
                "strengths": ["Premium authority", "High retention"],
                "gaps": ["Intimidating price-to-routine complexity for 22-28 early-career buyers"],
            },
        ],
        audience_insights={
            "demographics": "Urban working professionals, ages 22-35, metro hubs, hybrid/office schedules",
            "pain_points": [
                "Zero time for 7-step morning routines before 9 AM standups",
                "Screen fatigue, AC dehydration, and commute pollution causing dullness",
                "Confusion around mixing actives (niacinamide vs. acids)",
            ],
            "desires": [
                "A fast 3-minute ritual that feels luxurious yet clinically dependable",
                "Transparent ingredient percentages without fear-mongering",
            ],
            "channels": ["Instagram Reels & Carousels (discovery + saves)", "LinkedIn (brand credibility + founder craft)"],
        },
        market_opportunities=[
            "Own the '90-Second Desk-to-Dinner Barrier Ritual' narrative on Instagram Reels.",
            "Publish ingredient breakdown carousels engineered specifically for Instagram 'Save' behavior.",
            "Differentiate on LinkedIn by sharing clinical formulation standards and behind-the-lab sustainability metrics.",
        ],
        positioning_suggestions=[
            "Position GlowSkin as 'Clinical Hydration Built for Busy Mornings' — bridging luxury texture with lab-grade clarity.",
            "Use side-by-side 3-step visual simplicity to contrast against bloated 8-step routines.",
        ],
        source_mode="illustrative_demo",
    )
    db.add(research)

    # 4. Strategy for GlowSkin
    strategy = Strategy(
        brand_id=glowskin.id,
        campaign_id=campaign.id,
        campaign_objectives=[
            "Establish GlowSkin as the go-to 3-step morning barrier routine for professionals aged 22-35.",
            "Drive high save-rate educational carousels and shareable morning-mistake Reels on Instagram.",
            "Build brand trust and retail/creator partnership inbound via LinkedIn formulation stories.",
        ],
        personas=[
            {
                "name": "Riya, 26 — Product Designer",
                "bio": "Hybrid worker balancing 9 AM design critiques and evening Pilates. Buys clean skincare that layers seamlessly under SPF and light makeup.",
                "triggers": ["Quick 3-step routine", "Non-greasy finish", "Ingredient clarity"],
            },
            {
                "name": "Kabir, 31 — Strategy Consultant",
                "bio": "Travels weekly, deals with dry cabin/office AC air, wants zero-guesswork hydration without cluttered bathroom shelves.",
                "triggers": ["Travel-ready essentials", "Dermatologist-backed proof", "Minimalist packaging"],
            },
        ],
        key_messaging={
            "core_promise": "Barrier-first clinical hydration in 90 seconds flat.",
            "instagram_angle": "Relatable morning skincare shortcuts, texture close-ups, and myth-busting micro-education.",
            "linkedin_angle": "Formulation integrity, consumer psychology of routine simplicity, and founder R&D insights.",
        },
        creative_direction=(
            "Sun-drenched architectural minimalism meets frosted-glass clinical luxury. "
            "Macro gel-cream textures, crisp kinetic typography in the first 1.5 seconds of Reels, "
            "and high-contrast editorial carousel cards optimized for mobile reading."
        ),
        content_pillars=[
            {
                "name": "Skincare education",
                "percentage": 35,
                "description": "Ingredient literacy, barrier repair myths, and busy-morning routine checklists.",
                "color": "#22D3EE",
            },
            {
                "name": "Product demonstrations",
                "percentage": 25,
                "description": "Texture close-ups, 3-step layering demos, and SPF finish tests.",
                "color": "#8B5CF6",
            },
            {
                "name": "Customer experiences",
                "percentage": 20,
                "description": "14-day barrier journals, commuter skin check-ins, and authentic routine reviews.",
                "color": "#F472B6",
            },
            {
                "name": "Lifestyle and brand storytelling",
                "percentage": 20,
                "description": "Desk-to-dinner rituals, lab formulation transparency, and founder vision.",
                "color": "#34D399",
            },
        ],
        campaign_themes=[
            "Week 1: Audit Your Morning (Stop Over-Complicating Skin)",
            "Week 2: Inside the Barrier Formula (Clinical Transparency)",
            "Week 3: Real Desk-to-Dinner Skin Stories",
            "Week 4: The 30-Day Glow Reset Challenge",
        ],
        mode="illustrative_demo",
    )
    db.add(strategy)

    # 5. 15 GlowSkin Content Ideas across 30 Days
    today = date.today()
    items_spec = [
        {
            "title": "3 skincare mistakes people make during busy mornings",
            "platform": "instagram",
            "format": "reel",
            "pillar": "Skincare education",
            "hook": "Skipping moisturizer because you're late? That's why your skin feels tight by 2 PM.",
            "body": "Scene 1 (0-3s): Fast morning coffee pour + split-screen clock at 8:42 AM. Text: '3 rush-hour skincare mistakes.'\nScene 2 (3-10s): Mistake #1: Applying Vitamin C on dry skin and rushing out without barrier seal. Mistake #2: Using foaming cleanser twice in the morning. Mistake #3: Skipping SPF near office windows.\nScene 3 (10-18s): Cut to 90-second GlowSkin 3-step reset (Niacinamide Serum + Daily Hydration Gel-Cream + Invisible SPF).",
            "slides": [
                {"scene": "0-3s", "visual": "8:42 AM espresso + mirror check", "copy": "3 skincare mistakes during busy mornings"},
                {"scene": "3-10s", "visual": "Quick split-screen red X / green check", "copy": "Over-cleansing, skipping ceramides, forgetting window UVA"},
                {"scene": "10-18s", "visual": "Dewy gel-cream swatch on cheek", "copy": "90 seconds. 3 steps. Zero afternoon tightness."},
            ],
            "caption": "Busy mornings shouldn't cost you your skin barrier. Save these 3 quick fixes before tomorrow's 9 AM call.",
            "hashtags": ["#GlowSkin", "#MorningSkincare", "#SkinBarrier", "#BusyProfessionals", "#SkincareMistakes"],
            "cta": "Save this Reel for tomorrow's 8:30 AM routine.",
            "visual_direction": "Natural warm window light, crisp bold kinetic sans-serif captions, macro texture transition.",
            "day_offset": 1,
            "status": "approved",
            "score": 9.6,
        },
        {
            "title": "Build a simple skincare routine in five steps",
            "platform": "instagram",
            "format": "carousel",
            "pillar": "Skincare education",
            "hook": "You don't need 11 bottles on your sink. Just 5 intentional steps.",
            "body": "A save-worthy visual blueprint walking young professionals through Cleanse, Hydrate, Seal, Protect, and Evening Recover without ingredient clashes.",
            "slides": [
                {"slide": 1, "headline": "Build a Simple Skincare Routine in 5 Steps", "copy": "Designed for 8 AM standups and 8 PM wind-downs."},
                {"slide": 2, "headline": "01. Gentle Amino Cleanse", "copy": "Removes overnight oil without stripping your lipid barrier."},
                {"slide": 3, "headline": "02. Niacinamide 5% Serum", "copy": "Balances T-zone shine and calms commute-stressed skin."},
                {"slide": 4, "headline": "03. Daily Hydration Gel-Cream", "copy": "Locks in 24-hour moisture under office AC."},
                {"slide": 5, "headline": "04. SPF 50 + 05. Night Peptide Mask", "copy": "Daytime UV defense + overnight barrier recovery."},
            ],
            "caption": "Skincare works best when you can actually stick to it on a Tuesday morning. Swipe through the 5-step blueprint and bookmark it.",
            "hashtags": ["#MinimalistSkincare", "#SkincareRoutine", "#GlowSkin", "#CleanBeauty"],
            "cta": "Tap Save and share with a friend drowning in skincare bottles.",
            "visual_direction": "Frosted glass card layout with numbered badge pills and clean product silhouette cutouts.",
            "day_offset": 3,
            "status": "approved",
            "score": 9.5,
        },
        {
            "title": "What your skin needs after a long working day",
            "platform": "instagram",
            "format": "video_script",
            "pillar": "Lifestyle and brand storytelling",
            "hook": "8 hours of office AC + blue light + commute dust: here's what your skin actually asks for at 7 PM.",
            "body": "Talking-head founder/esthetician reel shot in soft evening bathroom lighting. Explains transepidermal water loss during long desk days and demonstrates the soothing 2-step evening reset with the Overnight Recovery Peptide Mask.",
            "slides": [
                {"scene": "Hook 0-4s", "visual": "Laptop closing at 7:15 PM, camera eye contact", "copy": "Your laptop shuts down at 7. Your skin barrier is still recovering."},
                {"scene": "Insight 4-15s", "visual": "B-roll applying cool water + serum", "copy": "Office AC drops humidity below 35%, pulling moisture out of skin."},
                {"scene": "Solution 15-28s", "visual": "Peptide mask application", "copy": "Swap harsh exfoliants for barrier lipids at night."},
            ],
            "caption": "Long workdays dehydrate your skin barrier quietly. Give it 2 minutes of recovery before sleep.",
            "hashtags": ["#EveningSkincare", "#DeskToDinner", "#BarrierRepair", "#GlowSkin"],
            "cta": "Drop 'RESET' in comments for our evening routine guide.",
            "visual_direction": "Warm tungsten evening rim light, calm conversational pacing, subtle ambient audio.",
            "day_offset": 5,
            "status": "pending_approval",
            "score": 9.3,
        },
        {
            "title": "Introducing the GlowSkin daily hydration range",
            "platform": "instagram",
            "format": "post",
            "pillar": "Product demonstrations",
            "hook": "Meet the Daily Hydration Range: clinical barrier science, weightless finish.",
            "body": "Hero carousel-style static launch frame showcasing all 4 GlowSkin SKUs arranged on architectural travertine with translucent water droplets and key active callouts (5% Niacinamide, Triple Ceramides, Peptides).",
            "slides": [],
            "caption": "Formulated for high-output mornings and zero-grease comfort. Introducing the GlowSkin Daily Hydration Range — dermatologist-tested for urban skin.",
            "hashtags": ["#GlowSkinLaunch", "#DailyHydration", "#CeramideCare", "#ClinicalClean"],
            "cta": "Explore the 3-step starter kit via link in bio.",
            "visual_direction": "Editorial macro still-life on cool stone with violet-cyan prism refraction.",
            "day_offset": 7,
            "status": "approved",
            "score": 9.4,
        },
        {
            "title": "Why 68% of young professionals quit complex skincare routines",
            "platform": "linkedin",
            "format": "post",
            "pillar": "Lifestyle and brand storytelling",
            "hook": "In skincare, consistency beats complexity every single time — yet most brands sell 9-step friction.",
            "body": "When we started formulating GlowSkin, our consumer interviews revealed a clear pattern: working professionals aged 22-35 don't lack skincare knowledge — they lack 15 spare minutes at 8 AM.\n\nSo we engineered multi-active barrier formulas that consolidate hydration, tone evening, and UV prep into 90 seconds. Less packaging waste, higher daily adherence, measurable skin calm.",
            "slides": [],
            "caption": "Why we built GlowSkin around a strict 3-step morning ceiling. Read our formulation philosophy.",
            "hashtags": ["#BrandBuilding", "#CleanBeauty", "#ConsumerInsights", "#GlowSkin"],
            "cta": "How many steps is your realistic weekday skincare routine?",
            "visual_direction": "Clean founder lab portrait paired with minimal typography stat card.",
            "day_offset": 8,
            "status": "pending_approval",
            "score": 9.2,
        },
        {
            "title": "Gel-cream vs. heavy balm under SPF: texture test",
            "platform": "instagram",
            "format": "reel",
            "pillar": "Product demonstrations",
            "hook": "Ever had your sunscreen pill right before an important meeting?",
            "body": "Side-by-side macro wrist and cheek application comparing a silicone-heavy balm vs. GlowSkin Daily Hydration Gel-Cream layered under SPF 50.",
            "slides": [
                {"scene": "0-4s", "visual": "Close-up pilling test on left cheek", "copy": "Why your SPF pills before work"},
                {"scene": "4-14s", "visual": "GlowSkin Gel-Cream absorption timer: 18 seconds", "copy": "Breathable water-gel matrix absorbs clean"},
            ],
            "caption": "Zero pilling, zero white cast, zero midday shine. Watch the 18-second absorption test.",
            "hashtags": ["#SPFTest", "#TextureTuesday", "#GlowSkin", "#SkincareScience"],
            "cta": "Save this before buying your next summer moisturizer.",
            "visual_direction": "Macro 60fps texture shots with on-screen timer badge.",
            "day_offset": 10,
            "status": "pending_approval",
            "score": 9.1,
        },
        {
            "title": "Inside our Niacinamide 5% + Ceramide clinical ratios",
            "platform": "linkedin",
            "format": "carousel",
            "pillar": "Skincare education",
            "hook": "Why 5% Niacinamide outperforms 10-12% shock formulas for daily use.",
            "body": "A B2B & pro-consumer LinkedIn PDF carousel breaking down clinical irritation thresholds, ceramide-cholesterol-fatty acid ratios, and why sustainable daily efficacy beats viral high-percentage marketing.",
            "slides": [
                {"slide": 1, "headline": "The 5% Sweet Spot in Niacinamide", "copy": "Why higher active percentages don't always equal better skin."},
                {"slide": 2, "headline": "Clinical Efficacy vs. Irritation", "copy": "Studies show 4-5% visibly refines pores without sensitization."},
                {"slide": 3, "headline": "Paired with 3:1:1 Barrier Lipids", "copy": "How GlowSkin stabilizes hydration for 24 hours."},
            ],
            "caption": "Ingredient transparency shouldn't be a percentage arms race. Swipe through the formulation breakdown.",
            "hashtags": ["#CosmeticChemistry", "#SkincareRND", "#GlowSkin", "#D2CBeauty"],
            "cta": "Follow GlowSkin for weekly formulation breakdowns.",
            "visual_direction": "Editorial LinkedIn deck with clean molecular charts and slate-glass background.",
            "day_offset": 12,
            "status": "approved",
            "score": 9.4,
        },
        {
            "title": "7 days of morning check-ins with Riya (Product Designer)",
            "platform": "instagram",
            "format": "reel",
            "pillar": "Customer experiences",
            "hook": "Real unretouched morning skin check-in: Day 1 vs Day 7 of switching to 3 steps.",
            "body": "Authentic UGC-style diary following a 26-year-old product designer commuting on metro + working in AC office, showing texture calm and mid-day hydration resilience.",
            "slides": [],
            "caption": "No studio ring lights, no filters — just Riya's honest 7-day diary with the GlowSkin Daily Hydration Kit.",
            "hashtags": ["#RealSkin", "#GlowSkinDiaries", "#UGCSkincare", "#BarrierGlow"],
            "cta": "Tag someone who loves honest unedited skin check-ins.",
            "visual_direction": "Handheld smartphone natural daylight aesthetic, authentic timestamps.",
            "day_offset": 14,
            "status": "revision_requested",
            "score": 8.4,
        },
        {
            "title": "Office AC is silently dehydrating your skin barrier",
            "platform": "instagram",
            "format": "carousel",
            "pillar": "Skincare education",
            "hook": "Look at your desk right now. Here's why 3 PM tightness happens.",
            "body": "Educational carousel explaining indoor humidity drop, blue light oxidative stress, and 3 desk-friendly hydration habits.",
            "slides": [
                {"slide": 1, "headline": "Why Your Skin Feels Tight at 3 PM", "copy": "Blame indoor climate control, not just genetics."},
                {"slide": 2, "headline": "Humectants Need an Occlusive Seal", "copy": "Hyaluronic acid alone without ceramides can backfire in dry AC."},
                {"slide": 3, "headline": "The 1-Pump Midday Rescue", "copy": "How to layer hydration without disturbing SPF."},
            ],
            "caption": "If your forehead feels oily yet tight by 3 PM, your barrier is dehydrated. Swipe to fix it.",
            "hashtags": ["#OfficeSkincare", "#DehydratedSkin", "#GlowSkinTips"],
            "cta": "Send this to your work bestie sitting under the AC vent.",
            "visual_direction": "Split editorial desk photo + frosted glass infographic overlays.",
            "day_offset": 16,
            "status": "pending_approval",
            "score": 9.0,
        },
        {
            "title": "How sustainable refill glass cut our packaging footprint by 42%",
            "platform": "linkedin",
            "format": "post",
            "pillar": "Lifestyle and brand storytelling",
            "hook": "Premium skincare shouldn't generate single-use plastic guilt every 45 days.",
            "body": "LinkedIn sustainability spotlight detailing GlowSkin's lightweight recyclable glass + refill pod system and supply-chain lessons for modern D2C beauty teams.",
            "slides": [],
            "caption": "Design, unit economics, and refill adoption: what changed when we redesigned our hydration jar.",
            "hashtags": ["#SustainablePackaging", "#D2C", "#CleanBeauty", "#GlowSkin"],
            "cta": "Read the packaging breakdown and share your thoughts below.",
            "visual_direction": "Exploded architectural view of the refillable GlowSkin frosted jar.",
            "day_offset": 18,
            "status": "scheduled",
            "score": 9.1,
        },
        {
            "title": "60-second Sunday skin reset ritual",
            "platform": "instagram",
            "format": "reel",
            "pillar": "Lifestyle and brand storytelling",
            "hook": "Sunday night reset before Monday hits.",
            "body": "ASMR-forward visual reel: warm herbal tea, double cleanse, generous Overnight Recovery Peptide Mask layer, chilled gua sha glide.",
            "slides": [],
            "caption": "Slow down for 60 seconds tonight. Your Monday morning skin will thank you.",
            "hashtags": ["#SundayReset", "#PeptideMask", "#GlowSkinRitual"],
            "cta": "Save for tonight's wind-down.",
            "visual_direction": "Slow-shutter aesthetic, ASMR bottle clicks and cream swirls.",
            "day_offset": 20,
            "status": "pending_approval",
            "score": 9.2,
        },
        {
            "title": "What 120 beta customers told us about SPF texture",
            "platform": "linkedin",
            "format": "post",
            "pillar": "Customer experiences",
            "hook": "The #1 reason professionals skip daily sunscreen isn't forgetfulness — it's texture.",
            "body": "Sharing anonymized takeaways from GlowSkin's pre-launch beta cohort: why white cast, eye sting, and midday grease drove formulation revisions before launch.",
            "slides": [],
            "caption": "Customer feedback shaped every iteration of our SPF 50 Invisible Dew Fluid.",
            "hashtags": ["#ProductDevelopment", "#CustomerFirst", "#SkincareInnovation"],
            "cta": "What's your non-negotiable requirement in a daily SPF?",
            "visual_direction": "Minimalist stat graphic with clean quote callouts.",
            "day_offset": 22,
            "status": "draft",
            "score": 8.9,
        },
        {
            "title": "Pack my 48-hour work-trip skincare pouch",
            "platform": "instagram",
            "format": "reel",
            "pillar": "Product demonstrations",
            "hook": "Carry-on only, zero leaks, calm skin after a 3-hour flight.",
            "body": "POV packing reel showing GlowSkin travel trio fitting into a sleek pouch alongside boarding pass and noise-canceling headphones.",
            "slides": [],
            "caption": "Airplane cabins sit at 15% humidity. Here's the exact 3-product carry-on edit.",
            "hashtags": ["#TravelSkincare", "#CarryOnEssentials", "#GlowSkin"],
            "cta": "Comment 'FLIGHT' for our cabin hydration checklist.",
            "visual_direction": "Overhead flat-lay transition into airport window light.",
            "day_offset": 24,
            "status": "pending_approval",
            "score": 9.0,
        },
        {
            "title": "Dermatologist Q&A: Can you layer Niacinamide with Vitamin C?",
            "platform": "instagram",
            "format": "carousel",
            "pillar": "Skincare education",
            "hook": "Stop believing this 2010 skincare myth.",
            "body": "Myth-busting 5-slide carousel clarifying modern stabilized pH compatibility between Vitamin C and Niacinamide for brighter, calmer morning skin.",
            "slides": [
                {"slide": 1, "headline": "Can You Layer Niacinamide + Vitamin C?", "copy": "Spoiler: Yes — when formulated at modern stabilized pH."},
                {"slide": 2, "headline": "Where the Myth Started", "copy": "1960s unstabilized studies at extreme heat."},
                {"slide": 3, "headline": "How to Layer Safely", "copy": "Thinnest to thickest: Vitamin C -> Niacinamide Serum -> Gel-Cream."},
            ],
            "caption": "Ingredient myths cost you results. Swipe for the actual chemistry in 30 seconds.",
            "hashtags": ["#SkincareMyths", "#Niacinamide", "#GlowSkinScience"],
            "cta": "Save this myth-buster for your next shelf audit.",
            "visual_direction": "Editorial typography cards with subtle lab-glass backdrop.",
            "day_offset": 26,
            "status": "approved",
            "score": 9.5,
        },
        {
            "title": "30-Day GlowSkin Community Results & What's Next",
            "platform": "linkedin",
            "format": "post",
            "pillar": "Customer experiences",
            "hook": "30 days of helping busy professionals reclaim their mornings — campaign wrap & key learnings.",
            "body": "End-of-month reflection post highlighting top-saved educational formats, community routine feedback, and previewing next month's dermatologist live Q&A series.",
            "slides": [],
            "caption": "Wrapping our 30-day Urban Radiance Sprint with gratitude for every morning routine shared.",
            "hashtags": ["#CampaignWrap", "#GlowSkin", "#CommunityLed"],
            "cta": "Join next month's formulation & routine roundtable.",
            "visual_direction": "Editorial mosaic grid of community routines and hero product line.",
            "day_offset": 29,
            "status": "draft",
            "score": 9.1,
        },
    ]

    created_items = []
    for spec in items_spec:
        sched = (today + timedelta(days=spec["day_offset"])).isoformat()
        item = ContentItem(
            brand_id=glowskin.id,
            campaign_id=campaign.id,
            title=spec["title"],
            platform=spec["platform"],
            format=spec["format"],
            pillar=spec["pillar"],
            hook=spec["hook"],
            body=spec["body"],
            slides=spec["slides"],
            caption=spec["caption"],
            hashtags=spec["hashtags"],
            cta=spec["cta"],
            visual_direction=spec["visual_direction"],
            scheduled_date=sched,
            status=spec["status"],
            ai_quality_score=spec["score"],
            review_notes=(
                "Strong hook alignment with 22-35 commuter persona."
                if spec["status"] == "approved"
                else "Please add natural outdoor light clip in first 2 seconds before final sign-off."
                if spec["status"] == "revision_requested"
                else ""
            ),
            version=2 if spec["status"] == "revision_requested" else 1,
        )
        db.add(item)
        created_items.append(item)

    db.flush()

    # Approval logs for realistic audit trail
    for item in created_items:
        if item.status == "approved":
            db.add(
                ApprovalLog(
                    content_item_id=item.id,
                    action="approved",
                    reviewer_name="Sarah Jenkins (Creative Director)",
                    comment="Approved for publishing calendar. Brand tone and CTA are crisp.",
                    version_snapshot=item.version,
                )
            )
        elif item.status == "revision_requested":
            db.add(
                ApprovalLog(
                    content_item_id=item.id,
                    action="revision_requested",
                    reviewer_name="Sarah Jenkins (Creative Director)",
                    comment="Add outdoor daylight opener to sharpen authenticity in first 2 seconds.",
                    version_snapshot=item.version,
                )
            )

    # 6. Creative Asset Library (custom high-craft data-URI SVG visuals matching warm editorial studio palette)
    assets_spec = [
        {
            "name": "GlowSkin Primary Monogram Logo",
            "category": "logo",
            "file_type": "image/svg+xml",
            "file_size": "18 KB",
            "tags": ["logo", "brand-mark", "editorial"],
            "notes": "Primary vector wordmark for Reels end-cards and LinkedIn headers.",
            "svg_bg": "#EFECE4",
            "svg_accent": "#B45338",
            "svg_accent2": "#D4A373",
            "label": "GLOWSKIN",
            "sub": "CLINICAL BARRIER LAB",
        },
        {
            "name": "Daily Hydration Gel-Cream Hero Render",
            "category": "product_image",
            "file_type": "image/svg+xml",
            "file_size": "142 KB",
            "tags": ["sku", "gel-cream", "hero"],
            "notes": "Key visual for Day 7 Launch Post and Instagram carousel covers.",
            "svg_bg": "#EAE5DC",
            "svg_accent": "#2F6F5E",
            "svg_accent2": "#A3B8AE",
            "label": "HYDRATION GEL",
            "sub": "50 ML · CERAMIDE 3:1:1",
        },
        {
            "name": "Niacinamide 5% Morning Serum Bottle",
            "category": "product_image",
            "file_type": "image/svg+xml",
            "file_size": "118 KB",
            "tags": ["sku", "serum", "niacinamide"],
            "notes": "Frosted dropper bottle visual for education carousels.",
            "svg_bg": "#F2EAE4",
            "svg_accent": "#C26A5A",
            "svg_accent2": "#E0B8A8",
            "label": "SERUM 5%",
            "sub": "NIACINAMIDE + ZINC",
        },
        {
            "name": "Urban Radiance Key Visual Moodboard",
            "category": "reference_creative",
            "file_type": "image/svg+xml",
            "file_size": "295 KB",
            "tags": ["moodboard", "key-visual", "editorial"],
            "notes": "Sunlit travertine & frosted glass direction for Sprint 01.",
            "svg_bg": "#E7ECE8",
            "svg_accent": "#3B6E5C",
            "svg_accent2": "#C9B99B",
            "label": "KEY VISUAL",
            "sub": "URBAN RADIANCE SPRINT",
        },
        {
            "name": "Instagram Carousel Frame Template (4:5)",
            "category": "campaign_asset",
            "file_type": "image/svg+xml",
            "file_size": "86 KB",
            "tags": ["template", "instagram", "carousel"],
            "notes": "Approved typography safe-zone grid for 5-step routine slides.",
            "svg_bg": "#F0EBE3",
            "svg_accent": "#9A422B",
            "svg_accent2": "#8C7A6B",
            "label": "4:5 DECK",
            "sub": "CAROUSEL GRID SYSTEM",
        },
    ]

    import urllib.parse

    for a in assets_spec:
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420">'
            f'<defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">'
            f'<stop offset="0%" stop-color="{a["svg_accent"]}" stop-opacity="0.16"/>'
            f'<stop offset="100%" stop-color="{a["svg_accent2"]}" stop-opacity="0.22"/>'
            f'</linearGradient></defs>'
            f'<rect width="600" height="420" fill="{a["svg_bg"]}"/>'
            f'<circle cx="150" cy="110" r="160" fill="{a["svg_accent"]}" fill-opacity="0.12"/>'
            f'<circle cx="470" cy="320" r="180" fill="{a["svg_accent2"]}" fill-opacity="0.2"/>'
            f'<rect x="44" y="44" width="512" height="332" rx="28" fill="url(#g)" stroke="rgba(28,25,23,0.16)" stroke-width="1.5"/>'
            f'<text x="300" y="198" text-anchor="middle" fill="#1C1917" font-family="system-ui,sans-serif" font-size="38" font-weight="700" letter-spacing="6">{a["label"]}</text>'
            f'<text x="300" y="240" text-anchor="middle" fill="#57534E" font-family="monospace" font-size="16" letter-spacing="3">{a["sub"]}</text>'
            f'</svg>'
        )
        data_uri = "data:image/svg+xml;utf8," + urllib.parse.quote(svg)
        db.add(
            Asset(
                brand_id=glowskin.id,
                name=a["name"],
                category=a["category"],
                file_url=data_uri,
                file_type=a["file_type"],
                file_size=a["file_size"],
                tags=a["tags"],
                notes=a["notes"],
            )
        )

    db.commit()
