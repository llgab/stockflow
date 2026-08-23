from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.category import Category
from app.schemas.category import CategoryCreate


def create_category(
    db: Session,
    category_data: CategoryCreate,
) -> Category:
    name = category_data.name.strip()

    existing_category = db.scalar(
        select(Category).where(
            Category.name.ilike(name)
        )
    )

    if existing_category is not None:
        raise ValueError(
            "A category with this name already exists."
        )

    category = Category(
        name=name,
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    return category


def get_categories(db: Session) -> list[Category]:
    statement = select(Category).order_by(Category.name)

    return list(db.scalars(statement).all())


def delete_category(
    db: Session,
    category_id: int,
) -> str | None:
    category = db.get(Category, category_id)

    if category is None:
        return None

    if category.products:
        return "has_products"

    db.delete(category)
    db.commit()

    return "deleted"