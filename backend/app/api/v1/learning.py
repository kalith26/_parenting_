from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.permissions import get_current_user, get_optional_user
from app.database.session import get_db
from app.models.animation import AnimationCompletion, AnimationLesson
from app.models.child import Child
from app.models.game import Game, GameQuestion, GameResult
from app.models.parenting_guide import ParentingGuide
from app.models.story import Story, StoryBookmark, StoryPage, StoryReadingProgress
from app.models.toy import Toy
from app.models.user import User
from app.schemas.common import GameSubmitRequest, StoryGenerateRequest

router = APIRouter(tags=["Learning, Stories, Games & Toys"])


@router.get("/home")
def get_home_data(db: Session = Depends(get_db)):
    guides = db.query(ParentingGuide).filter(ParentingGuide.is_featured == True).order_by(ParentingGuide.age_years).all()
    stories = db.query(Story).filter(Story.is_featured == True).limit(3).all()
    games = db.query(Game).filter(Game.is_featured == True).limit(3).all()
    animations = db.query(AnimationLesson).limit(3).all()
    return {
        "featured_guides": [{"id": g.id, "age_years": g.age_years, "title": g.title, "stage_name": g.stage_name, "main_focus": g.main_focus} for g in guides],
        "featured_stories": [{"id": s.id, "title": s.title, "age_min": s.age_min, "age_max": s.age_max, "cover_emoji": s.cover_emoji, "preview_text": s.preview_text} for s in stories],
        "featured_games": [{"id": gm.id, "title": gm.title, "category": gm.category, "icon_emoji": gm.icon_emoji, "description": gm.description} for gm in games],
        "featured_animations": [{"id": a.id, "title": a.title, "thumbnail_emoji": a.thumbnail_emoji, "duration_minutes": a.duration_minutes} for a in animations],
    }


# --- Animations ---
@router.get("/animations")
def list_animations(skill: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(AnimationLesson)
    if skill:
        q = q.filter(AnimationLesson.skill_tag == skill)
    return q.all()


@router.get("/animations/{lesson_id}")
def get_animation(lesson_id: int, db: Session = Depends(get_db)):
    lesson = db.query(AnimationLesson).filter(AnimationLesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Animation lesson not found")
    return lesson


@router.post("/animations/{lesson_id}/complete")
def complete_animation(
    lesson_id: int,
    child_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lesson = db.query(AnimationLesson).filter(AnimationLesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    target_child_id = child_id
    if not target_child_id:
        first_child = db.query(Child).filter(Child.parent_id == current_user.id).first()
        target_child_id = first_child.id if first_child else 0
    if target_child_id:
        db.add(AnimationCompletion(lesson_id=lesson_id, user_id=current_user.id, child_id=target_child_id))
        db.commit()
    return {"message": "Lesson marked as completed!", "lesson_id": lesson_id}


# --- Stories ---
@router.get("/stories")
def list_stories(db: Session = Depends(get_db)):
    return db.query(Story).all()


@router.get("/stories/featured")
def featured_stories(db: Session = Depends(get_db)):
    return db.query(Story).filter(Story.is_featured == True).all()


@router.get("/stories/{story_id}")
def get_story(story_id: int, db: Session = Depends(get_db)):
    story = db.query(Story).filter(Story.id == story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return {
        "id": story.id,
        "title": story.title,
        "age_min": story.age_min,
        "age_max": story.age_max,
        "reading_time_minutes": story.reading_time_minutes,
        "cover_emoji": story.cover_emoji,
        "moral_lesson": story.moral_lesson,
        "reflection_question": story.reflection_question,
        "parent_conversation_prompt": story.parent_conversation_prompt,
        "pages": [{"page_number": p.page_number, "content": p.content} for p in story.pages],
    }


@router.post("/stories/generate")
def generate_story(
    payload: StoryGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    story = Story(
        title=f"The {payload.character_type} {payload.favorite_animal}",
        age_min=max(1, payload.age - 1),
        age_max=min(10, payload.age + 2),
        reading_time_minutes=3 if payload.length == "short" else 6,
        cover_emoji="🌙",
        preview_text=f"A gentle {payload.theme.lower()} story about a {payload.favorite_animal.lower()} learning {payload.learning_objective.lower()}.",
        moral_lesson=f"We grow stronger when we practice {payload.learning_objective.lower()}.",
        reflection_question=f"What did you like most about the {payload.favorite_animal.lower()}'s adventure?",
        parent_conversation_prompt="Ask your child how they would help a friend in a similar situation.",
        is_ai_generated=True,
    )
    db.add(story)
    db.flush()
    pages = [
        f"Once upon a time, a {payload.character_type.lower()} {payload.favorite_animal.lower()} lived in a peaceful, starlit valley.",
        f"One evening, the {payload.favorite_animal.lower()} discovered a wonderful opportunity to practice {payload.learning_objective.lower()}.",
        f"With a warm heart and gentle steps, everything turned out peaceful and bright. Goodnight, little one!",
    ]
    for idx, content in enumerate(pages, start=1):
        db.add(StoryPage(story_id=story.id, page_number=idx, content=content))
    db.commit()
    db.refresh(story)
    return {"id": story.id, "title": story.title}


@router.post("/stories/{story_id}/bookmark")
def bookmark_story(story_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = db.query(StoryBookmark).filter(StoryBookmark.story_id == story_id, StoryBookmark.user_id == current_user.id).first()
    if not existing:
        db.add(StoryBookmark(story_id=story_id, user_id=current_user.id))
        db.commit()
    return {"message": "Story bookmarked"}


# --- Games ---
@router.get("/games")
def list_games(age: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(Game)
    if age is not None:
        q = q.filter(Game.age_min <= age, Game.age_max >= age)
    return q.all()


@router.get("/games/featured")
def featured_games(db: Session = Depends(get_db)):
    return db.query(Game).filter(Game.is_featured == True).all()


@router.get("/games/{game_id}")
def get_game(game_id: int, db: Session = Depends(get_db)):
    game = db.query(Game).filter(Game.id == game_id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    return {
        "id": game.id,
        "title": game.title,
        "category": game.category,
        "age_min": game.age_min,
        "age_max": game.age_max,
        "description": game.description,
        "icon_emoji": game.icon_emoji,
        "questions": [
            {
                "id": q.id,
                "prompt": q.prompt,
                "audio_text": q.audio_text,
                "hint": q.hint,
                "options": [{"id": o.id, "label": o.label, "emoji": o.emoji, "is_correct": o.is_correct} for o in q.options],
            }
            for q in game.questions
        ],
    }


@router.post("/games/{game_id}/submit")
def submit_game(
    game_id: int,
    payload: GameSubmitRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    if current_user and payload.child_id:
        child = db.query(Child).filter(Child.id == payload.child_id, Child.parent_id == current_user.id).first()
        if child:
            db.add(GameResult(
                game_id=game_id,
                child_id=child.id,
                score=payload.score,
                total_questions=payload.total_questions,
                stars_earned=payload.stars_earned,
            ))
            db.commit()
    return {"message": "Great job!", "score": payload.score, "stars_earned": payload.stars_earned}


# --- Toys ---
@router.get("/toys")
def list_toys(age: Optional[int] = None, environment: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Toy)
    if age is not None:
        q = q.filter(Toy.age_min <= age, Toy.age_max >= age)
    if environment:
        q = q.filter(Toy.environment == environment)
    return q.all()
