from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class StockMovementCreate(BaseModel):
    movement_type: Literal[
        "IN",
        "OUT",
        "DAMAGE",
        "ADJUSTMENT",
    ]

    quantity: int = Field(
        gt=0,
    )

    reason: str | None = Field(
        default=None,
        max_length=255,
    )


class StockMovementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    movement_type: str
    quantity: int
    reason: str | None
    created_at: datetime


class StockMovementListItem(BaseModel):
    id: int
    product_id: int
    product_name: str
    product_sku: str
    movement_type: str
    quantity: int
    reason: str | None
    created_at: datetime


class StockMovementListResponse(BaseModel):
    items: list[StockMovementListItem]
    total: int
    page: int
    limit: int
    pages: int