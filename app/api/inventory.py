from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.inventory import InventoryResponse
from app.services.inventory_service import get_product_inventory


router = APIRouter(
    prefix="/products",
    tags=["Inventory"],
)


@router.get(
    "/{product_id}/inventory",
    response_model=InventoryResponse,
)
def get_inventory(
    product_id: int,
    db: Session = Depends(get_db),
):
    inventory = get_product_inventory(
        db,
        product_id,
    )

    if inventory is None:
        raise HTTPException(
            status_code=404,
            detail="Inventory not found",
        )

    return {
        "id": inventory.id,
        "product_id": inventory.product_id,
        "quantity": inventory.quantity,
        "minimum_stock": inventory.product.minimum_stock,
        "low_stock": inventory.quantity <= inventory.product.minimum_stock,
    }