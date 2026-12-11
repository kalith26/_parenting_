from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin


class ParentingGuide(Base, TimestampMixin):
    __tablename__ = "parenting_guides"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    age_years: Mapped[int] = mapped_column(Integer, unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    stage_name: Mapped[str] = mapped_column(String(120), nullable=False)
    main_focus: Mapped[str] = mapped_column(String(255), nullable=False)
    overview: Mapped[str] = mapped_column(Text, nullable=False)
    what_to_expect: Mapped[str] = mapped_column(Text, nullable=False)
    what_to_do: Mapped[str] = mapped_column(Text, nullable=False)
    what_to_avoid: Mapped[str] = mapped_column(Text, nullable=False)
    daily_care: Mapped[str] = mapped_column(Text, nullable=False)
    feeding_nutrition: Mapped[str] = mapped_column(Text, nullable=False)
    sleep_routine: Mapped[str] = mapped_column(Text, nullable=False)
    emotional_development: Mapped[str] = mapped_column(Text, nullable=False)
    learning_play: Mapped[str] = mapped_column(Text, nullable=False)
    safety_guidance: Mapped[str] = mapped_column(Text, nullable=False)
    communication_tips: Mapped[str] = mapped_column(Text, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    topics = relationship("ParentingGuideTopic", back_populates="guide", cascade="all, delete-orphan")
    dos_donts = relationship("ParentingDoDont", back_populates="guide", cascade="all, delete-orphan")


class ParentingGuideTopic(Base, TimestampMixin):
    __tablename__ = "parenting_guide_topics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    guide_id: Mapped[int] = mapped_column(ForeignKey("parenting_guides.id", ondelete="CASCADE"), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(80), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    practical_steps: Mapped[str] = mapped_column(Text, nullable=False)
    when_to_seek_help: Mapped[str] = mapped_column(Text, nullable=False)

    guide = relationship("ParentingGuide", back_populates="topics")


class ParentingDoDont(Base, TimestampMixin):
    __tablename__ = "parenting_dos_donts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    guide_id: Mapped[int] = mapped_column(ForeignKey("parenting_guides.id", ondelete="CASCADE"), index=True, nullable=False)
    kind: Mapped[str] = mapped_column(String(16), nullable=False)  # "do" or "dont"
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    example_situation: Mapped[str] = mapped_column(Text, nullable=False)
    better_approach: Mapped[str] = mapped_column(Text, nullable=False)
    conversation_example: Mapped[str] = mapped_column(Text, nullable=False)

    guide = relationship("ParentingGuide", back_populates="dos_donts")


class SavedGuide(Base, TimestampMixin):
    __tablename__ = "saved_guides"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    guide_id: Mapped[int] = mapped_column(ForeignKey("parenting_guides.id", ondelete="CASCADE"), index=True, nullable=False)

    user = relationship("User", back_populates="saved_guides")
