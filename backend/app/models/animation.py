from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin


class AnimationLesson(Base, TimestampMixin):
    __tablename__ = "animation_lessons"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    skill_tag: Mapped[str] = mapped_column(String(80), index=True, nullable=False)
    age_min: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    age_max: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    thumbnail_emoji: Mapped[str] = mapped_column(String(16), default="🎬", nullable=False)
    video_url: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    learning_objective: Mapped[str] = mapped_column(Text, nullable=False)
    step_by_step: Mapped[str] = mapped_column(Text, nullable=False)
    parent_instructions: Mapped[str] = mapped_column(Text, nullable=False)
    what_to_do: Mapped[str] = mapped_column(Text, nullable=False)
    what_not_to_do: Mapped[str] = mapped_column(Text, nullable=False)
    example_conversation: Mapped[str] = mapped_column(Text, nullable=False)
    practice_activity: Mapped[str] = mapped_column(Text, nullable=False)

    completions = relationship("AnimationCompletion", back_populates="lesson", cascade="all, delete-orphan")


class AnimationCompletion(Base, TimestampMixin):
    __tablename__ = "animation_completions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    lesson_id: Mapped[int] = mapped_column(ForeignKey("animation_lessons.id", ondelete="CASCADE"), index=True, nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    child_id: Mapped[int] = mapped_column(ForeignKey("children.id", ondelete="CASCADE"), index=True, nullable=False)

    lesson = relationship("AnimationLesson", back_populates="completions")
