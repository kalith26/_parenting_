from datetime import date
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.permissions import get_current_user
from app.database.session import get_db
from app.models.child import Child
from app.models.user import User
from app.schemas.common import ChildCreate, ChildOut, ChildUpdate

router = APIRouter(prefix="/children", tags=["Children"])


def compute_age_fields(dob: date) -> tuple[int, int, str]:
    today = date.today()
    years = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
    months = (today.year - dob.year) * 12 + (today.month - dob.month)
    if today.day < dob.day:
        months -= 1
    rem_months = max(0, months % 12)
    years = max(0, years)
    clamped_years = min(10, max(1, years if years > 0 else 1))
    display = f"{years} year{'s' if years != 1 else ''}, {rem_months} month{'s' if rem_months != 1 else ''}"
    return clamped_years, rem_months, display


def serialize_child(child: Child) -> ChildOut:
    age_years, age_months, age_display = compute_age_fields(child.date_of_birth)
    return ChildOut(
        id=child.id,
        parent_id=child.parent_id,
        name=child.name,
        date_of_birth=child.date_of_birth,
        age_years=age_years,
        age_months=age_months,
        age_display=age_display,
        gender_optional=child.gender_optional,
        parent_relationship=child.parent_relationship,
        is_first_child=child.is_first_child,
        primary_concerns=child.primary_concerns,
        preferred_language=child.preferred_language,
        experience_level=child.experience_level,
        notification_preference=child.notification_preference,
    )


@router.post("", response_model=ChildOut, status_code=status.HTTP_201_CREATED)
def create_child(
    payload: ChildCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    child = Child(parent_id=current_user.id, **payload.model_dump())
    db.add(child)
    db.commit()
    db.refresh(child)
    return serialize_child(child)


@router.get("", response_model=List[ChildOut])
def list_children(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    children = db.query(Child).filter(Child.parent_id == current_user.id).all()
    return [serialize_child(c) for c in children]


@router.get("/{child_id}", response_model=ChildOut)
def get_child(
    child_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    child = db.query(Child).filter(Child.id == child_id, Child.parent_id == current_user.id).first()
    if not child:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Child profile not found")
    return serialize_child(child)


@router.put("/{child_id}", response_model=ChildOut)
def update_child(
    child_id: int,
    payload: ChildUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    child = db.query(Child).filter(Child.id == child_id, Child.parent_id == current_user.id).first()
    if not child:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Child profile not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(child, field, value)
    db.commit()
    db.refresh(child)
    return serialize_child(child)


@router.delete("/{child_id}")
def delete_child(
    child_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    child = db.query(Child).filter(Child.id == child_id, Child.parent_id == current_user.id).first()
    if not child:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Child profile not found")
    db.delete(child)
    db.commit()
    return {"message": "Child profile deleted"}
