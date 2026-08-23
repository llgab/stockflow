const API_URL = "http://127.0.0.1:8000"

export interface Product {
  id: number
  sku: string
  name: string
  description: string | null
  price: string
  cost_price: string
  category_id: number
  category_name: string
  stock: number
  minimum_stock: number
  low_stock: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ProductListResponse {
  items: Product[]
  total: number
  page: number
  limit: number
  pages: number
}

export interface LowStockItem {
  id: number
  sku: string
  name: string
  stock: number
  minimum_stock: number
}

export interface RecentMovement {
  id: number
  product_id: number
  product_name: string
  movement_type: string
  quantity: number
  reason: string | null
  created_at: string
}

export interface DashboardData {
  total_products: number
  active_products: number
  low_stock_products: number
  total_inventory_units: number
  low_stock_items: LowStockItem[]
  recent_movements: RecentMovement[]
}

export async function getDashboard(): Promise<DashboardData> {
  const response = await fetch(
    `${API_URL}/dashboard/`,
  )

  if (!response.ok) {
    throw new Error(
      "Failed to fetch dashboard data",
    )
  }

  return response.json()
}

export async function getProducts(
  search?: string,
  categoryId?: number,
  active?: boolean,
  page: number = 1,
  limit: number = 20,
): Promise<ProductListResponse> {
  const params = new URLSearchParams()

  if (search) {
    params.append("search", search)
  }

  if (categoryId !== undefined) {
    params.append(
      "category_id",
      String(categoryId),
    )
  }

  if (active !== undefined) {
    params.append(
      "active",
      String(active),
    )
  }

  params.append("page", String(page))
  params.append("limit", String(limit))

  const response = await fetch(
    `${API_URL}/products/?${params.toString()}`,
  )

  if (!response.ok) {
    throw new Error(
      "Failed to fetch products",
    )
  }

  return response.json()
}

export interface ProductCreate {
  sku: string
  name: string
  description: string | null
  price: string
  cost_price: string
  category_id: number
  minimum_stock: number
}

export async function createProduct(
  productData: ProductCreate,
): Promise<Product> {
  const response = await fetch(
    `${API_URL}/products/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    },
  )

  if (!response.ok) {
    const errorData =
      await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ||
        "Failed to create product",
    )
  }

  return response.json()
}

export async function updateProduct(
  productId: number,
  productData: ProductCreate,
): Promise<Product> {
  const response = await fetch(
    `${API_URL}/products/${productId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    },
  )

  if (!response.ok) {
    const errorData =
      await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ||
        "Failed to update product",
    )
  }

  return response.json()
}

export interface Category {
  id: number
  name: string
}

export async function getCategories(): Promise<Category[]> {
  const response = await fetch(
    `${API_URL}/categories/`,
  )

  if (!response.ok) {
    throw new Error(
      "Failed to fetch categories",
    )
  }

  return response.json()
}

export interface CategoryCreate {
  name: string
}

export async function createCategory(
  categoryData: CategoryCreate,
): Promise<Category> {
  const response = await fetch(
    `${API_URL}/categories/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(categoryData),
    },
  )

  if (!response.ok) {
    const errorData =
      await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ||
        "Failed to create category",
    )
  }

  return response.json()
}

export async function deleteCategory(
  categoryId: number,
): Promise<void> {
  const response = await fetch(
    `${API_URL}/categories/${categoryId}`,
    {
      method: "DELETE",
    },
  )

  if (!response.ok) {
    const errorData =
      await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ||
        "Failed to delete category",
    )
  }
}

export type MovementType =
  | "IN"
  | "OUT"
  | "DAMAGE"
  | "ADJUSTMENT"

export interface StockMovement {
  id: number
  product_id: number
  movement_type: string
  quantity: number
  reason: string | null
  created_at: string
}

export interface StockMovementListItem
  extends StockMovement {
  product_name: string
  product_sku: string
}

export interface StockMovementListResponse {
  items: StockMovementListItem[]
  total: number
  page: number
  limit: number
  pages: number
}

export interface StockMovementCreate {
  movement_type: MovementType
  quantity: number
  reason: string | null
}

export async function getAllStockMovements(
  page: number = 1,
  limit: number = 20,
): Promise<StockMovementListResponse> {
  const params = new URLSearchParams()

  params.append("page", String(page))
  params.append("limit", String(limit))

  const response = await fetch(
    `${API_URL}/products/stock-movements?${params.toString()}`,
  )

  if (!response.ok) {
    throw new Error(
      "Failed to fetch stock movements",
    )
  }

  return response.json()
}

export async function getStockMovements(
  productId: number,
): Promise<StockMovement[]> {
  const response = await fetch(
    `${API_URL}/products/${productId}/stock-movements`,
  )

  if (!response.ok) {
    throw new Error(
      "Failed to fetch stock movements",
    )
  }

  return response.json()
}

export async function createStockMovement(
  productId: number,
  movementData: StockMovementCreate,
): Promise<StockMovement> {
  const response = await fetch(
    `${API_URL}/products/${productId}/stock-movements`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(movementData),
    },
  )

  if (!response.ok) {
    const errorData =
      await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ||
        "Failed to create stock movement",
    )
  }

  return response.json()
}