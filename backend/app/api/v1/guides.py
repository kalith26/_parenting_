from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.permissions import get_current_user
from app.database.session import get_db
from app.models.child import Child
from app.models.parenting_guide import ParentingDoDont, ParentingGuide, ParentingGuideTopic, SavedGuide
from app.models.user import User

router = APIRouter(tags=["Parenting Guides & Support"])

FIRST_TIME_TOPICS = [
    {
        "id": "crying",
        "title": "Why is my child crying?",
        "category": "Managing Crying",
        "understanding": "Crying is your child's primary way of communicating hunger, tiredness, discomfort, or a need for closeness.",
        "possible_reasons": ["Hunger or thirst", "Overstimulation or overtiredness", "Discomfort or needing a diaper change", "Need for comfort and reassurance"],
        "what_to_try": ["Check basic needs first", "Hold your child close in a quiet room", "Speak in a soft, steady voice"],
        "what_to_avoid": ["Do not shake or yell at your child", "Avoid feeling like a failure—crying is communication"],
        "when_to_seek_help": "Seek medical care if crying is accompanied by fever, breathing trouble, inconsolable pain, or lethargy.",
    },
    {
        "id": "routine",
        "title": "How do I build a daily routine?",
        "category": "Building Routines",
        "understanding": "Predictable rhythms help young children feel safe and reduce daily power struggles.",
        "possible_reasons": ["Transitions between play, meals, and sleep feel sudden", "Unpredictable nap or bedtime hours"],
        "what_to_try": ["Anchor the day around consistent meal and sleep times", "Use a simple 3-step bedtime routine", "Give a 5-minute warning before transitions"],
        "what_to_avoid": ["Avoid rigid schedules that ignore your child's cues", "Avoid introducing too many changes at once"],
        "when_to_seek_help": "Talk to your pediatrician if sleep or feeding struggles persist despite gentle routines.",
    },
    {
        "id": "overwhelmed",
        "title": "How can I stay calm when I feel overwhelmed?",
        "category": "Caring for Yourself",
        "understanding": "First-time parenting is intense. Feeling overwhelmed does not mean you are doing it wrong.",
        "possible_reasons": ["Sleep deprivation", "Constant caregiving demands", "Comparing yourself to unrealistic standards"],
        "what_to_try": ["Place your child in a safe space and take 3 slow breaths", "Ask a partner, family member, or friend for a 20-minute break", "Lower non-essential household expectations"],
        "what_to_avoid": ["Do not suffer in silence or guilt", "Avoid skipping your own meals and hydration"],
        "when_to_seek_help": "If you feel persistently sad, hopeless, or unable to cope, reach out to a healthcare professional or support helpline.",
    },
]


@router.get("/guides")
def list_guides(db: Session = Depends(get_db)):
    guides = db.query(ParentingGuide).order_by(ParentingGuide.age_years).all()
    return [
        {
            "id": g.id,
            "age_years": g.age_years,
            "title": g.title,
            "stage_name": g.stage_name,
            "main_focus": g.main_focus,
            "what_to_expect": g.what_to_expect,
            "is_featured": g.is_featured,
        }
        for g in guides
    ]


@router.get("/guides/featured")
def featured_guides(db: Session = Depends(get_db)):
    guides = db.query(ParentingGuide).filter(ParentingGuide.is_featured == True).order_by(ParentingGuide.age_years).all()
    return [{"id": g.id, "age_years": g.age_years, "title": g.title, "stage_name": g.stage_name, "main_focus": g.main_focus} for g in guides]


@router.get("/guides/{age}")
def get_guide_by_age(age: int, db: Session = Depends(get_db)):
    g = db.query(ParentingGuide).filter(ParentingGuide.age_years == age).first()
    if not g:
        raise HTTPException(status_code=404, detail="Guide not found for this age")
    return {
        "id": g.id,
        "age_years": g.age_years,
        "title": g.title,
        "stage_name": g.stage_name,
        "main_focus": g.main_focus,
        "overview": g.overview,
        "what_to_expect": g.what_to_expect,
        "what_to_do": g.what_to_do,
        "what_to_avoid": g.what_to_avoid,
        "daily_care": g.daily_care,
        "feeding_nutrition": g.feeding_nutrition,
        "sleep_routine": g.sleep_routine,
        "emotional_development": g.emotional_development,
        "learning_play": g.learning_play,
        "safety_guidance": g.safety_guidance,
        "communication_tips": g.communication_tips,
        "disclaimer": "Every child develops at their own pace. This guide is educational and not a substitute for professional medical advice.",
    }


@router.get("/guides/{age}/topics")
def get_guide_topics(age: int, db: Session = Depends(get_db)):
    g = db.query(ParentingGuide).filter(ParentingGuide.age_years == age).first()
    if not g:
        raise HTTPException(status_code=404, detail="Guide not found")
    return g.topics


@router.post("/guides/{age}/save")
def save_guide(age: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    g = db.query(ParentingGuide).filter(ParentingGuide.age_years == age).first()
    if not g:
        raise HTTPException(status_code=404, detail="Guide not found")
    existing = db.query(SavedGuide).filter(SavedGuide.user_id == current_user.id, SavedGuide.guide_id == g.id).first()
    if not existing:
        db.add(SavedGuide(user_id=current_user.id, guide_id=g.id))
        db.commit()
    return {"message": "Guide saved"}


@router.get("/parenting-dos-donts/{age}")
def get_dos_donts(age: int, db: Session = Depends(get_db)):
    g = db.query(ParentingGuide).filter(ParentingGuide.age_years == age).first()
    if not g:
        raise HTTPException(status_code=404, detail="Guide not found")
    items = db.query(ParentingDoDont).filter(ParentingDoDont.guide_id == g.id).all()
    return {
        "age": age,
        "dos": [i for i in items if i.kind == "do"],
        "donts": [i for i in items if i.kind == "dont"],
    }


@router.get("/support/first-time-parents")
def first_time_parent_support():
    return {"topics": FIRST_TIME_TOPICS}


@router.get("/support/topics/{topic_id}")
def first_time_topic_detail(topic_id: str):
    for t in FIRST_TIME_TOPICS:
        if t["id"] == topic_id:
            return t
    raise HTTPException(status_code=404, detail="Support topic not found")
