from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin


class ToyCategory(Base, TimestampMixin):
    __tablename__ = "toy_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)

    toys = relationship("Toy", back_populates="category")


class Toy(Base, TimestampMixin):
    __tablename__ = "toys"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("toy_categories.id", ondelete="SET NULL"), nullable=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    age_min: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    age_max: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    skill_supported: Mapped[str] = mapped_column(String(120), nullable=False)
    environment: Mapped[str] = mapped_column(String(32), default="Indoor", nullable=False)
    price_range: Mapped[str] = mapped_column(String(32), default="$15 - $30", nullable=False)
    why_useful: Mapped[str] = mapped_column(Text, nullable=False)
    safety_info: Mapped[str] = mapped_column(Text, nullable=False)
    parent_instructions: Mapped[str] = mapped_column(Text, nullable=False)
    emoji_icon: Mapped[str] = mapped_column(String(16), default="🧸", nullable=False)
    is_sensory: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    category = relationship("ToyCategory", back_populates="toys")
