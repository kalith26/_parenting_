from datetime import date
from typing import Optional
from sqlalchemy import Boolean, Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin


class Child(Base, TimestampMixin):
    __tablename__ = "children"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    date_of_birth: Mapped[date] = mapped_column(Date, nullable=False)
    gender_optional: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    parent_relationship: Mapped[str] = mapped_column(String(40), default="Mother", nullable=False)
    is_first_child: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    primary_concerns: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    preferred_language: Mapped[str] = mapped_column(String(32), default="English", nullable=False)
    experience_level: Mapped[str] = mapped_column(String(64), default="First-time parent", nullable=False)
    notification_preference: Mapped[str] = mapped_column(String(64), default="Daily gentle reminder", nullable=False)

    parent = relationship("User", back_populates="children")
    learning_progress = relationship("ChildLearningProgress", back_populates="child", cascade="all, delete-orphan")
    task_assignments = relationship("TaskAssignment", back_populates="child", cascade="all, delete-orphan")
    game_results = relationship("GameResult", back_populates="child", cascade="all, delete-orphan")
    story_progress = relationship("StoryReadingProgress", back_populates="child", cascade="all, delete-orphan")


class ChildLearningProgress(Base, TimestampMixin):
    __tablename__ = "child_learning_progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    child_id: Mapped[int] = mapped_column(ForeignKey("children.id", ondelete="CASCADE"), index=True, nullable=False)
    skill_area: Mapped[str] = mapped_column(String(80), nullable=False)
    activities_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    stories_read: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    games_played: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    stars_earned: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    parent_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    child = relationship("Child", back_populates="learning_progress")
