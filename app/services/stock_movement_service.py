import math

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.inventory import Inventory
from app.models.product import Product
from app.models.stock_movement import StockMovement
from app.schemas.stock_movement import StockMovementCreate


def create_stock_movement(
    db: Session,
    product_id: int,
    movement_data: StockMovementCreate,
) -> StockMovement:

    product = db.get(Product, product_id)

    if product is None:
        raise ValueError("Product not found")

    inventory = (
        db.query(Inventory)
        .filter(Inventory.product_id == product_id)
        .with_for_update()
        .first()
    )

    if inventory is None:
        raise ValueError("Inventory record not found")

    movement_type = movement_data.movement_type
    quantity = movement_data.quantity

    if movement_type not in {
        "IN",
        "OUT",
        "DAMAGE",
        "ADJUSTMENT",
    }:
        raise ValueError("Invalid movement type")

    if quantity <= 0:
        raise ValueError(
            "Quantity must be greater than zero"
        )

    if movement_type == "IN":
        inventory.quantity += quantity

    elif movement_type in {"OUT", "DAMAGE"}:
        if inventory.quantity < quantity:
            raise ValueError("Insufficient stock")

        inventory.quantity -= quantity

    elif movement_type == "ADJUSTMENT":
        inventory.quantity = quantity

    movement = StockMovement(
        product_id=product_id,
        movement_type=movement_type,
        quantity=quantity,
        reason=movement_data.reason,
    )

    db.add(movement)
    db.commit()
    db.refresh(movement)

    return movement


def get_stock_movements_paginated(
    db: Session,
    page: int = 1,
    limit: int = 20,
) -> tuple[list[dict], int, int]:

    if page < 1:
        page = 1

    if limit < 1:
        limit = 20

    if limit > 100:
        limit = 100

    total = db.scalar(
        select(func.count(StockMovement.id))
    ) or 0

    pages = (
        math.ceil(total / limit)
        if total > 0
        else 0
    )

    offset = (page - 1) * limit

    statement = (
        select(
            StockMovement,
            Product.name,
            Product.sku,
        )
        .join(
            Product,
            StockMovement.product_id
            == Product.id,
        )
        .order_by(
            StockMovement.created_at.desc(),
            StockMovement.id.desc(),
        )
        .offset(offset)
        .limit(limit)
    )

    results = db.execute(statement).all()

    items = []

    for movement, product_name, product_sku in results:
        items.append(
            {
                "id": movement.id,
                "product_id": movement.product_id,
                "product_name": product_name,
                "product_sku": product_sku,
                "movement_type": movement.movement_type,
                "quantity": movement.quantity,
                "reason": movement.reason,
                "created_at": movement.created_at,
            }
        )

    return items, total, pages