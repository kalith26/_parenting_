from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin


class StoryCategory(Base, TimestampMixin):
    __tablename__ = "story_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)

    stories = relationship("Story", back_populates="category")


class Story(Base, TimestampMixin):
    __tablename__ = "stories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("story_categories.id", ondelete="SET NULL"), nullable=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    age_min: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
    age_max: Mapped[int] = mapped_column(Integer, default=8, nullable=False)
    reading_time_minutes: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    cover_emoji: Mapped[str] = mapped_column(String(16), default="🌙", nullable=False)
    preview_text: Mapped[str] = mapped_column(Text, nullable=False)
    moral_lesson: Mapped[str] = mapped_column(Text, nullable=False)
    reflection_question: Mapped[str] = mapped_column(Text, nullable=False)
    parent_conversation_prompt: Mapped[str] = mapped_column(Text, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_ai_generated: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    category = relationship("StoryCategory", back_populates="stories")
    pages = relationship("StoryPage", back_populates="story", order_by="StoryPage.page_number", cascade="all, delete-orphan")
    bookmarks = relationship("StoryBookmark", back_populates="story", cascade="all, delete-orphan")


class StoryPage(Base, TimestampMixin):
    __tablename__ = "story_pages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    story_id: Mapped[int] = mapped_column(ForeignKey("stories.id", ondelete="CASCADE"), index=True, nullable=False)
    page_number: Mapped[int] = mapped_column(Integer, nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    illustration_prompt: Mapped[str] = mapped_column(String(255), default="", nullable=False)

    story = relationship("Story", back_populates="pages")


class StoryBookmark(Base, TimestampMixin):
    __tablename__ = "story_bookmarks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    story_id: Mapped[int] = mapped_column(ForeignKey("stories.id", ondelete="CASCADE"), index=True, nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)

    story = relationship("Story", back_populates="bookmarks")


class StoryReadingProgress(Base, TimestampMixin):
    __tablename__ = "story_reading_progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    story_id: Mapped[int] = mapped_column(ForeignKey("stories.id", ondelete="CASCADE"), index=True, nullable=False)
    child_id: Mapped[int] = mapped_column(ForeignKey("children.id", ondelete="CASCADE"), index=True, nullable=False)
    last_page: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    child = relationship("Child", back_populates="story_progress")
