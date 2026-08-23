from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.database import engine
from app.api.categories import router as categories_router
from app.api.products import router as products_router
from app.api.stock_movements import router as stock_movements_router
from app.api.inventory import router as inventory_router
from app.api.dashboard import router as dashboard_router


app = FastAPI(
    title="StockFlow API",
    description="Inventory management system for technology retailers",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(categories_router)
app.include_router(stock_movements_router)
app.include_router(products_router)
app.include_router(inventory_router)
app.include_router(dashboard_router)


@app.get("/")
def root():
    return {"message": "Welcome to StockFlow API"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/health/database")
def database_health_check():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1"))

        return {"database": result.scalar()}