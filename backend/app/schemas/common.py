from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


# --- Auth & User ---
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8, max_length=128)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    email_verified: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=120)


class SettingsOut(BaseModel):
    preferred_language: str
    email_notifications: bool
    daily_task_reminders: bool
    ai_personalization: bool
    experience_level: str

    model_config = {"from_attributes": True}


class SettingsUpdate(BaseModel):
    preferred_language: Optional[str] = None
    email_notifications: Optional[bool] = None
    daily_task_reminders: Optional[bool] = None
    ai_personalization: Optional[bool] = None
    experience_level: Optional[str] = None


# --- Child ---
class ChildCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    date_of_birth: date
    gender_optional: Optional[str] = None
    parent_relationship: str = "Mother"
    is_first_child: bool = True
    primary_concerns: Optional[str] = None
    preferred_language: str = "English"
    experience_level: str = "First-time parent"
    notification_preference: str = "Daily gentle reminder"


class ChildUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    date_of_birth: Optional[date] = None
    gender_optional: Optional[str] = None
    parent_relationship: Optional[str] = None
    is_first_child: Optional[bool] = None
    primary_concerns: Optional[str] = None
    preferred_language: Optional[str] = None
    experience_level: Optional[str] = None
    notification_preference: Optional[str] = None


class ChildOut(BaseModel):
    id: int
    parent_id: int
    name: str
    date_of_birth: date
    age_years: int
    age_months: int
    age_display: str
    gender_optional: Optional[str]
    parent_relationship: str
    is_first_child: bool
    primary_concerns: Optional[str]
    preferred_language: str
    experience_level: str
    notification_preference: str

    model_config = {"from_attributes": True}


# --- AI Chat ---
class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    child_id: Optional[int] = None
    age_context: Optional[int] = Field(None, ge=1, le=10)
    conversation_id: Optional[int] = None


class AIMessageOut(BaseModel):
    id: int
    role: str
    content: str
    feedback: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class AIConversationOut(BaseModel):
    id: int
    title: str
    age_context: int
    child_id: Optional[int]
    created_at: datetime
    messages: List[AIMessageOut] = []

    model_config = {"from_attributes": True}


class AIFeedbackRequest(BaseModel):
    message_id: int
    feedback: str = Field(..., pattern="^(helpful|not_helpful)$")


# --- Story Generation ---
class StoryGenerateRequest(BaseModel):
    age: int = Field(3, ge=1, le=10)
    favorite_animal: str = Field("Bunny", min_length=2, max_length=60)
    character_type: str = Field("Kind Explorer", min_length=2, max_length=60)
    theme: str = Field("Bedtime Calm", min_length=2, max_length=80)
    length: str = Field("short", pattern="^(short|medium)$")
    learning_objective: str = Field("Kindness and sharing", min_length=2, max_length=120)


# --- Game Submission ---
class GameSubmitRequest(BaseModel):
    child_id: Optional[int] = None
    score: int = Field(..., ge=0)
    total_questions: int = Field(..., ge=1)
    stars_earned: int = Field(1, ge=0)


# --- Progress Note ---
class ProgressNoteRequest(BaseModel):
    note: str = Field(..., min_length=1, max_length=1000)
    skill_area: str = "General Development"
