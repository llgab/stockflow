from sqlalchemy.orm import Session, joinedload

from app.models.inventory import Inventory


def get_product_inventory(
    db: Session,
    product_id: int,
) -> Inventory | None:

    return (
        db.query(Inventory)
        .options(joinedload(Inventory.product))
        .filter(Inventory.product_id == product_id)
        .first()
    )