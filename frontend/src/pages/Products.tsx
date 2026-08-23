import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import {
  getCategories,
  getProducts,
} from "../services/api"

import type {
  Category,
  Product,
} from "../services/api"

import ProductForm from "../components/ProductForm"

import {
  useLanguage,
} from "../context/LanguageContext"

function Products() {
  const {
    language,
    setLanguage,
    t,
  } = useLanguage()

  const [products, setProducts] =
    useState<Product[]>([])

  const [categories, setCategories] =
    useState<Category[]>([])

  const [search, setSearch] =
    useState("")

  const [active, setActive] =
    useState("")

  const [categoryId, setCategoryId] =
    useState("")

  const [page, setPage] =
    useState(1)

  const [totalPages, setTotalPages] =
    useState(1)

  const [totalProducts, setTotalProducts] =
    useState(0)

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState<string | null>(null)

  const [showForm, setShowForm] =
    useState(false)

  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null)

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    loadProducts()
  }, [
    search,
    active,
    categoryId,
    page,
  ])

  useEffect(() => {
    setPage(1)
  }, [
    search,
    active,
    categoryId,
  ])

  async function loadCategories() {
    try {
      const data =
        await getCategories()

      setCategories(data)
    } catch {
      setError(
        t.products.categoryLoadError,
      )
    }
  }

  async function loadProducts() {
    try {
      setLoading(true)
      setError(null)

      const activeFilter =
        active === ""
          ? undefined
          : active === "true"

      const categoryFilter =
        categoryId === ""
          ? undefined
          : Number(categoryId)

      const data =
        await getProducts(
          search || undefined,
          categoryFilter,
          activeFilter,
          page,
          10,
        )

      setProducts(data.items)
      setTotalPages(data.pages)
      setTotalProducts(data.total)
    } catch {
      setError(
        t.products.loadError,
      )
    } finally {
      setLoading(false)
    }
  }

  function openAddForm() {
    setEditingProduct(null)
    setShowForm(true)
  }

  function openEditForm(
    product: Product,
  ) {
    setEditingProduct(product)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingProduct(null)
  }

  function goToPage(
    newPage: number,
  ) {
    if (
      newPage < 1 ||
      newPage > totalPages ||
      newPage === page
    ) {
      return
    }

    setPage(newPage)
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-mark">
            S
          </span>

          <span>
            StockFlow
          </span>
        </div>

        <nav className="sidebar-nav">
          <Link
            to="/"
            className="nav-item"
          >
            <span>▦</span>
            {t.common.dashboard}
          </Link>

          <Link
            to="/products"
            className="nav-item active"
          >
            <span>▤</span>
            {t.common.products}
          </Link>

          <Link
            to="/categories"
            className="nav-item"
          >
            <span>◫</span>
            {t.common.categories}
          </Link>

          <Link
            to="/stock-movements"
            className="nav-item"
          >
            <span>↕</span>
            {t.common.stockMovements}
          </Link>
        </nav>

      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">
              {t.dashboard.eyebrow}
            </p>

            <h1>
              {t.products.title}
            </h1>
          </div>

          <div className="topbar-actions">
            <button className="icon-button">
              ⌕
            </button>

            <button className="icon-button">
              🔔
            </button>

            <div className="language-switcher">
              <button
                type="button"
                className={
                  language === "en"
                    ? "language-button active"
                    : "language-button"
                }
                onClick={() =>
                  setLanguage("en")
                }
              >
                EN
              </button>

              <button
                type="button"
                className={
                  language === "pt"
                    ? "language-button active"
                    : "language-button"
                }
                onClick={() =>
                  setLanguage("pt")
                }
              >
                PT
              </button>
            </div>

            <div className="user">
              <div className="avatar">
                L
              </div>

              <div>
                <strong>
                  Admin
                </strong>

                <span>
                  {t.common.administrator}
                </span>
              </div>
            </div>
          </div>
        </header>

        <section className="dashboard">
          <div className="welcome">
            <div>
              <h2>
                {t.products.title}
              </h2>

              <p>
                {t.products.subtitle}
              </p>
            </div>

            <button
              className="primary-button"
              onClick={openAddForm}
            >
              + {t.products.addProduct}
            </button>
          </div>

          <div className="products-toolbar">
            <input
              type="text"
              className="search-input"
              placeholder={
                t.products.searchPlaceholder
              }
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
            />

            <select
              className="filter-select"
              value={categoryId}
              onChange={(event) =>
                setCategoryId(
                  event.target.value,
                )
              }
            >
              <option value="">
                {t.products.allCategories}
              </option>

              {categories.map(
                (category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ),
              )}
            </select>

            <select
              className="filter-select"
              value={active}
              onChange={(event) =>
                setActive(
                  event.target.value,
                )
              }
            >
              <option value="">
                {t.products.allProducts}
              </option>

              <option value="true">
                {t.products.active}
              </option>

              <option value="false">
                {t.products.inactive}
              </option>
            </select>
          </div>

          {loading && (
            <div className="products-state">
              {t.common.loading}
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {!loading && !error && (
            <section className="panel products-panel">
              <div className="panel-header">
                <div>
                  <h3>
                    {t.products.title}
                  </h3>

                  <p>
                    {totalProducts}{" "}
                    {totalProducts !== 1
                      ? t.products.productsCount
                      : t.products.productCount}
                  </p>
                </div>
              </div>

              <div className="products-table-wrapper">
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>
                        {t.products.product}
                      </th>

                      <th>
                        {t.products.sku}
                      </th>

                      <th>
                        {t.products.category}
                      </th>

                      <th>
                        {t.products.price}
                      </th>

                      <th>
                        {t.products.stock}
                      </th>

                      <th>
                        {t.products.status}
                      </th>

                      <th>
                        {t.products.actions}
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map(
                      (product) => (
                        <tr
                          key={
                            product.id
                          }
                        >
                          <td>
                            <div className="product-name">
                              <strong>
                                {
                                  product.name
                                }
                              </strong>

                              <span>
                                {
                                  product.description ||
                                  t.products
                                    .noProducts
                                }
                              </span>
                            </div>
                          </td>

                          <td>
                            {product.sku}
                          </td>

                          <td>
                            {
                              product.category_name
                            }
                          </td>

                          <td>
                            R${" "}
                            {Number(
                              product.price,
                            ).toLocaleString(
                              "pt-BR",
                              {
                                minimumFractionDigits:
                                  2,
                              },
                            )}
                          </td>

                          <td>
                            <div className="stock-cell">
                              <strong>
                                {
                                  product.stock
                                }
                              </strong>

                              {product.low_stock && (
                                <span className="low-stock-badge">
                                  {
                                    t.products
                                      .lowStock
                                  }
                                </span>
                              )}
                            </div>
                          </td>

                          <td>
                            <span
                              className={
                                product.is_active
                                  ? "status-badge active"
                                  : "status-badge inactive"
                              }
                            >
                              {product.is_active
                                ? t.products.active
                                : t.products.inactive}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() =>
                                openEditForm(
                                  product,
                                )
                              }
                            >
                              {
                                t.products
                                  .editProduct
                              }
                            </button>
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>

                {products.length ===
                  0 && (
                  <div className="products-state">
                    {
                      t.products
                        .noProducts
                    }
                  </div>
                )}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    type="button"
                    className="pagination-button"
                    onClick={() =>
                      goToPage(
                        page - 1,
                      )
                    }
                    disabled={
                      page === 1
                    }
                  >
                    ←{" "}
                    {
                      t.common
                        .previous
                    }
                  </button>

                  <div className="pagination-pages">
                    {Array.from(
                      {
                        length:
                          totalPages,
                      },
                      (
                        _,
                        index,
                      ) =>
                        index + 1,
                    ).map(
                      (
                        pageNumber,
                      ) => (
                        <button
                          key={
                            pageNumber
                          }
                          type="button"
                          className={
                            pageNumber ===
                            page
                              ? "pagination-button active"
                              : "pagination-button"
                          }
                          onClick={() =>
                            goToPage(
                              pageNumber,
                            )
                          }
                        >
                          {
                            pageNumber
                          }
                        </button>
                      ),
                    )}
                  </div>

                  <button
                    type="button"
                    className="pagination-button"
                    onClick={() =>
                      goToPage(
                        page + 1,
                      )
                    }
                    disabled={
                      page ===
                      totalPages
                    }
                  >
                    {t.common.next} →
                  </button>
                </div>
              )}
            </section>
          )}
        </section>
      </main>

      {showForm && (
        <ProductForm
          product={
            editingProduct
          }
          onClose={closeForm}
          onCreated={
            loadProducts
          }
        />
      )}
    </div>
  )
}

export default Products