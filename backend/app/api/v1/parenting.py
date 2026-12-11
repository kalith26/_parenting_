from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.v1.children import compute_age_fields
from app.core.permissions import get_current_user, get_optional_user
from app.database.session import get_db
from app.models.ai_conversation import AIConversation, AIMessage
from app.models.animation import AnimationLesson
from app.models.child import Child, ChildLearningProgress
from app.models.game import Game, GameResult
from app.models.parenting_guide import ParentingGuide
from app.models.parenting_task import ParentingTask, TaskAssignment, TaskCompletionHistory
from app.models.story import Story
from app.models.toy import Toy
from app.models.user import User
from app.schemas.common import AIChatRequest, AIFeedbackRequest, ProgressNoteRequest
from app.services.ai_service import generate_parenting_response

router = APIRouter(tags=["Dashboard, Tasks, Progress & AI"])


def _verify_child_owner(db: Session, child_id: int, user_id: int) -> Child:
    child = db.query(Child).filter(Child.id == child_id, Child.parent_id == user_id).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    return child


def _ensure_daily_tasks(db: Session, child: Child, age_years: int):
    today = date.today()
    existing = db.query(TaskAssignment).filter(TaskAssignment.child_id == child.id, TaskAssignment.assigned_date == today).all()
    if existing:
        return existing
    tasks = db.query(ParentingTask).filter(ParentingTask.age_min <= age_years, ParentingTask.age_max >= age_years).all()
    assignments = []
    for t in tasks:
        a = TaskAssignment(child_id=child.id, task_id=t.id, assigned_date=today, status="pending")
        db.add(a)
        assignments.append(a)
    db.commit()
    for a in assignments:
        db.refresh(a)
    return assignments


@router.get("/dashboard/{child_id}")
def get_dashboard(
    child_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    child = _verify_child_owner(db, child_id, current_user.id)
    age_years, age_months, age_display = compute_age_fields(child.date_of_birth)
    guide = db.query(ParentingGuide).filter(ParentingGuide.age_years == age_years).first()
    assignments = _ensure_daily_tasks(db, child, age_years)
    toys = db.query(Toy).filter(Toy.age_min <= age_years, Toy.age_max >= age_years).limit(3).all()
    animation = db.query(AnimationLesson).filter(AnimationLesson.age_min <= age_years, AnimationLesson.age_max >= age_years).first()
    story = db.query(Story).filter(Story.age_min <= age_years, Story.age_max >= age_years).first()
    games = db.query(Game).filter(Game.age_min <= age_years, Game.age_max >= age_years).limit(4).all()

    completed_count = sum(1 for a in assignments if a.status == "completed")
    return {
        "parent_name": current_user.full_name,
        "child": {
            "id": child.id,
            "name": child.name,
            "age_years": age_years,
            "age_months": age_months,
            "age_display": age_display,
            "is_first_child": child.is_first_child,
        },
        "guide": {
            "stage_name": guide.stage_name if guide else f"Age {age_years}",
            "main_focus": guide.main_focus if guide else "",
            "what_to_expect": guide.what_to_expect if guide else "",
            "what_to_do": guide.what_to_do if guide else "",
        },
        "tasks": [
            {
                "assignment_id": a.id,
                "task_id": a.task_id,
                "title": a.task.title,
                "description": a.task.description,
                "is_compulsory": a.task.is_compulsory,
                "status": a.status,
            }
            for a in assignments
        ],
        "recommended_toys": toys,
        "featured_animation": animation,
        "featured_story": story,
        "recommended_games": games,
        "weekly_progress": {
            "tasks_completed": completed_count,
            "total_tasks": len(assignments),
            "completion_percent": int((completed_count / len(assignments)) * 100) if assignments else 0,
        },
    }


@router.get("/tasks/daily/{child_id}")
def get_daily_tasks(
    child_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    child = _verify_child_owner(db, child_id, current_user.id)
    age_years, _, _ = compute_age_fields(child.date_of_birth)
    assignments = _ensure_daily_tasks(db, child, age_years)
    return [
        {
            "assignment_id": a.id,
            "task_id": a.task_id,
            "title": a.task.title,
            "description": a.task.description,
            "instructions": a.task.instructions,
            "is_compulsory": a.task.is_compulsory,
            "category": a.task.category,
            "status": a.status,
        }
        for a in assignments
    ]


@router.post("/tasks/{assignment_id}/complete")
def complete_task(
    assignment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    assignment = db.query(TaskAssignment).filter(TaskAssignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Task assignment not found")
    _verify_child_owner(db, assignment.child_id, current_user.id)
    assignment.status = "completed"
    db.add(TaskCompletionHistory(child_id=assignment.child_id, task_id=assignment.task_id, action="completed"))
    db.commit()
    return {"message": "Task completed!", "status": "completed"}


@router.post("/tasks/{assignment_id}/skip")
def skip_task(
    assignment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    assignment = db.query(TaskAssignment).filter(TaskAssignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Task assignment not found")
    _verify_child_owner(db, assignment.child_id, current_user.id)
    assignment.status = "skipped"
    db.add(TaskCompletionHistory(child_id=assignment.child_id, task_id=assignment.task_id, action="skipped"))
    db.commit()
    return {"message": "That's okay! Rest and try again tomorrow.", "status": "skipped"}


@router.get("/progress/{child_id}")
def get_progress(
    child_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    child = _verify_child_owner(db, child_id, current_user.id)
    age_years, _, age_display = compute_age_fields(child.date_of_birth)
    game_results = db.query(GameResult).filter(GameResult.child_id == child.id).all()
    tasks_done = db.query(TaskCompletionHistory).filter(TaskCompletionHistory.child_id == child.id, TaskCompletionHistory.action == "completed").count()
    notes = db.query(ChildLearningProgress).filter(ChildLearningProgress.child_id == child.id).all()
    return {
        "child_name": child.name,
        "age_display": age_display,
        "age_years": age_years,
        "games_played": len(game_results),
        "stars_earned": sum(r.stars_earned for r in game_results),
        "tasks_completed": tasks_done,
        "notes": notes,
    }


@router.post("/progress/{child_id}/notes")
def add_progress_note(
    child_id: int,
    payload: ProgressNoteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    child = _verify_child_owner(db, child_id, current_user.id)
    entry = ChildLearningProgress(child_id=child.id, skill_area=payload.skill_area, parent_notes=payload.note)
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


# --- AI Parenting Assistant ---
@router.post("/ai/chat")
async def ai_chat(
    payload: AIChatRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    age = payload.age_context or 2
    if not current_user:
        reply_text = await generate_parenting_response(db, payload.message, age, [])
        return {
            "conversation_id": None,
            "message_id": None,
            "reply": reply_text,
            "age_context": age,
        }

    if payload.child_id:
        child = _verify_child_owner(db, payload.child_id, current_user.id)
        age, _, _ = compute_age_fields(child.date_of_birth)

    if payload.conversation_id:
        conv = db.query(AIConversation).filter(AIConversation.id == payload.conversation_id, AIConversation.user_id == current_user.id).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conv = AIConversation(
            user_id=current_user.id,
            child_id=payload.child_id,
            title=payload.message[:60],
            age_context=age,
        )
        db.add(conv)
        db.flush()

    user_msg = AIMessage(conversation_id=conv.id, role="user", content=payload.message)
    db.add(user_msg)
    db.flush()

    history = [{"role": m.role, "content": m.content} for m in conv.messages]
    reply_text = await generate_parenting_response(db, payload.message, age, history)

    assistant_msg = AIMessage(conversation_id=conv.id, role="assistant", content=reply_text)
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return {
        "conversation_id": conv.id,
        "message_id": assistant_msg.id,
        "reply": reply_text,
        "age_context": age,
    }


@router.get("/ai/conversations")
def list_conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(AIConversation).filter(AIConversation.user_id == current_user.id).order_by(AIConversation.id.desc()).all()


@router.get("/ai/conversations/{conversation_id}")
def get_conversation(conversation_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(AIConversation).filter(AIConversation.id == conversation_id, AIConversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {
        "id": conv.id,
        "title": conv.title,
        "age_context": conv.age_context,
        "messages": [{"id": m.id, "role": m.role, "content": m.content, "feedback": m.feedback} for m in conv.messages],
    }


@router.delete("/ai/conversations/{conversation_id}")
def delete_conversation(conversation_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(AIConversation).filter(AIConversation.id == conversation_id, AIConversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conv)
    db.commit()
    return {"message": "Conversation deleted"}


@router.post("/ai/feedback")
def ai_feedback(payload: AIFeedbackRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    msg = db.query(AIMessage).filter(AIMessage.id == payload.message_id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    msg.feedback = payload.feedback
    db.commit()
    return {"message": "Thank you for your feedback!"}
