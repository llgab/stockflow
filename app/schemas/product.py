from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ProductCreate(BaseModel):
    sku: str = Field(
        min_length=1,
        max_length=50,
    )

    name: str = Field(
        min_length=1,
        max_length=150,
    )

    description: str | None = None

    price: Decimal = Field(
        gt=0,
        decimal_places=2,
    )

    cost_price: Decimal = Field(
        gt=0,
        decimal_places=2,
    )

    category_id: int

    minimum_stock: int = Field(
        default=0,
        ge=0,
    )
    
    is_active: bool = True


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sku: str
    name: str
    description: str | None
    price: Decimal
    cost_price: Decimal

    category_id: int
    category_name: str

    stock: int
    minimum_stock: int
    low_stock: bool

    is_active: bool
    created_at: datetime
    updated_at: datetime


class ProductListResponse(BaseModel):
    items: list[ProductResponse]
    total: int
    page: int
    limit: int
    pages: int 
   
    
class ProductUpdate(BaseModel):
    sku: str | None = None
    name: str | None = None
    description: str | None = None
    price: Decimal | None = None
    cost_price: Decimal | None = None
    category_id: int | None = None
    minimum_stock: int | None = None
    is_active: bool | None = None