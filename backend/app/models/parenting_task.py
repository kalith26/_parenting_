from datetime import date
from sqlalchemy import Boolean, Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TimestampMixin


class ParentingTask(Base, TimestampMixin):
    __tablename__ = "parenting_tasks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    instructions: Mapped[str] = mapped_column(Text, nullable=False)
    age_min: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    age_max: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    is_compulsory: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    category: Mapped[str] = mapped_column(String(64), default="Daily Care", nullable=False)


class TaskAssignment(Base, TimestampMixin):
    __tablename__ = "task_assignments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    child_id: Mapped[int] = mapped_column(ForeignKey("children.id", ondelete="CASCADE"), index=True, nullable=False)
    task_id: Mapped[int] = mapped_column(ForeignKey("parenting_tasks.id", ondelete="CASCADE"), index=True, nullable=False)
    assigned_date: Mapped[date] = mapped_column(Date, default=date.today, nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="pending", nullable=False)  # pending, completed, skipped

    child = relationship("Child", back_populates="task_assignments")
    task = relationship("ParentingTask")


class TaskCompletionHistory(Base, TimestampMixin):
    __tablename__ = "task_completion_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    child_id: Mapped[int] = mapped_column(ForeignKey("children.id", ondelete="CASCADE"), index=True, nullable=False)
    task_id: Mapped[int] = mapped_column(ForeignKey("parenting_tasks.id", ondelete="CASCADE"), index=True, nullable=False)
    action: Mapped[str] = mapped_column(String(24), nullable=False)  # completed, skipped
    completed_date: Mapped[date] = mapped_column(Date, default=date.today, nullable=False)
