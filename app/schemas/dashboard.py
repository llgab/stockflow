from datetime import datetime

from pydantic import BaseModel


class RecentMovement(BaseModel):
    id: int
    product_id: int
    product_name: str
    movement_type: str
    quantity: int
    reason: str | None
    created_at: datetime

class LowStockProduct(BaseModel):
    id: int
    sku: str
    name: str
    stock: int
    minimum_stock: int
    
class DashboardResponse(BaseModel):
    total_products: int
    active_products: int
    low_stock_products: int
    total_inventory_units: int
    low_stock_items: list[LowStockProduct]
    recent_movements: list[RecentMovement]