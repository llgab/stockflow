from math import ceil

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.product import Product
from app.models.stock_movement import StockMovement
from app.schemas.stock_movement import (
    StockMovementCreate,
    StockMovementListItem,
    StockMovementListResponse,
    StockMovementResponse,
)
from app.services.stock_movement_service import (
    create_stock_movement,
)


router = APIRouter(
    prefix="/products",
    tags=["Stock Movements"],
)


@router.post(
    "/{product_id}/stock-movements",
    response_model=StockMovementResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_movement(
    product_id: int,
    movement_data: StockMovementCreate,
    db: Session = Depends(get_db),
):
    try:
        return create_stock_movement(
            db,
            product_id,
            movement_data,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.get(
    "/stock-movements",
    response_model=StockMovementListResponse,
)
def get_all_stock_movements(
    page: int = Query(
        default=1,
        ge=1,
    ),
    limit: int = Query(
        default=20,
        ge=1,
        le=100,
    ),
    db: Session = Depends(get_db),
):
    query = (
        db.query(StockMovement)
        .join(Product)
        .order_by(
            StockMovement.created_at.desc()
        )
    )

    total = query.count()

    offset = (page - 1) * limit

    movements = (
        query
        .offset(offset)
        .limit(limit)
        .all()
    )

    items = [
        StockMovementListItem(
            id=movement.id,
            product_id=movement.product_id,
            product_name=movement.product.name,
            product_sku=movement.product.sku,
            movement_type=movement.movement_type,
            quantity=movement.quantity,
            reason=movement.reason,
            created_at=movement.created_at,
        )
        for movement in movements
    ]

    pages = ceil(total / limit) if total else 1

    return StockMovementListResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        pages=pages,
    )


@router.get(
    "/{product_id}/stock-movements",
    response_model=list[StockMovementResponse],
)
def get_stock_movements(
    product_id: int,
    db: Session = Depends(get_db),
):
    product = db.get(
        Product,
        product_id,
    )

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )

    movements = (
        db.query(StockMovement)
        .filter(
            StockMovement.product_id
            == product_id
        )
        .order_by(
            StockMovement.created_at.desc()
        )
        .all()
    )

    return movements