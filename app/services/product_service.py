from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.inventory import Inventory
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


def create_product(
    db: Session,
    product_data: ProductCreate,
) -> Product:
    category = db.get(Category, product_data.category_id)

    if category is None:
        raise ValueError("Category not found")

    product = Product(
        sku=product_data.sku.strip(),
        name=product_data.name.strip(),
        description=product_data.description,
        price=product_data.price,
        cost_price=product_data.cost_price,
        category_id=product_data.category_id,
        minimum_stock=product_data.minimum_stock,
        is_active=product_data.is_active,
    )

    db.add(product)
    db.flush()

    inventory = Inventory(
        product_id=product.id,
        quantity=0,
    )

    db.add(inventory)
    db.commit()

    db.refresh(product)

    return product


def get_products(
    db: Session,
    search: str | None = None,
    category_id: int | None = None,
    active: bool | None = None,
    page: int = 1,
    limit: int = 20,
):
    query = db.query(Product)

    if search:
        search_term = f"%{search}%"

        query = query.filter(
            Product.name.ilike(search_term)
            | Product.sku.ilike(search_term)
        )

    if category_id is not None:
        query = query.filter(
            Product.category_id == category_id
        )

    if active is not None:
        query = query.filter(
            Product.is_active == active
        )

    total = query.count()

    offset = (page - 1) * limit

    items = (
        query
        .order_by(Product.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    pages = (total + limit - 1) // limit

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }

def update_product(
    db: Session,
    product_id: int,
    product_data: ProductUpdate,
) -> Product:

    product = db.get(Product, product_id)

    if product is None:
        raise ValueError("Product not found")

    update_data = product_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product