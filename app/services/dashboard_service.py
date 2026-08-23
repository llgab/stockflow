from sqlalchemy.orm import Session

from app.models.inventory import Inventory
from app.models.product import Product
from app.models.stock_movement import StockMovement


def get_dashboard(
    db: Session,
):
    total_products = (
        db.query(Product)
        .count()
    )

    active_products = (
        db.query(Product)
        .filter(Product.is_active.is_(True))
        .count()
    )

    low_stock_products = (
        db.query(Product)
        .join(Inventory)
        .filter(
            Inventory.quantity <= Product.minimum_stock,
            Product.is_active.is_(True),
        )
        .count()
    )

    low_stock_items = (
        db.query(Product)
        .join(Inventory)
        .filter(
            Inventory.quantity <= Product.minimum_stock,
            Product.is_active.is_(True),
        )
        .order_by(Inventory.quantity.asc())
        .all()
    )

    total_inventory_units = (
        db.query(Inventory.quantity)
        .join(Product)
        .filter(Product.is_active.is_(True))
        .all()
    )

    total_inventory_units = sum(
        quantity
        for (quantity,) in total_inventory_units
    )

    recent_movements = (
        db.query(StockMovement)
        .join(Product)
        .order_by(StockMovement.created_at.desc())
        .limit(5)
        .all()
    )

    return {
        "total_products": total_products,
        "active_products": active_products,
        "low_stock_products": low_stock_products,
        "total_inventory_units": total_inventory_units,
        "low_stock_items": [
            {
                "id": product.id,
                "sku": product.sku,
                "name": product.name,
                "stock": product.inventory.quantity,
                "minimum_stock": product.minimum_stock,
            }
            for product in low_stock_items
        ],
        "recent_movements": [
            {
                "id": movement.id,
                "product_id": movement.product_id,
                "product_name": movement.product.name,
                "movement_type": movement.movement_type,
                "quantity": movement.quantity,
                "reason": movement.reason,
                "created_at": movement.created_at,
            }
            for movement in recent_movements
        ],
    }