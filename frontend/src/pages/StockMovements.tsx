import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import {
  getAllStockMovements,
  getProducts,
} from "../services/api"

import type {
  Product,
  StockMovementListItem,
} from "../services/api"

import StockMovementForm from "../components/StockMovementForm"

import { useLanguage } from "../context/LanguageContext"

function StockMovements() {
  const {
    language,
    setLanguage,
    t,
  } = useLanguage()

  const [products, setProducts] =
    useState<Product[]>([])

  const [movements, setMovements] =
    useState<StockMovementListItem[]>([])

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState<string | null>(null)

  const [showForm, setShowForm] =
    useState(false)

  const [search, setSearch] =
    useState("")

  const [movementType, setMovementType] =
    useState("")

  const [page, setPage] =
    useState(1)

  const [total, setTotal] =
    useState(0)

  const [pages, setPages] =
    useState(1)

  const limit = 10

  useEffect(() => {
    loadMovements()
  }, [page])

  async function loadMovements() {
    try {
      setLoading(true)
      setError(null)

      const [
        productData,
        movementData,
      ] = await Promise.all([
        getProducts(
          undefined,
          undefined,
          undefined,
          1,
          100,
        ),
        getAllStockMovements(
          page,
          limit,
        ),
      ])

      setProducts(productData.items)

      setMovements(movementData.items)
      setTotal(movementData.total)
      setPages(movementData.pages)
    } catch {
      setError(
        language === "pt"
          ? "Não foi possível carregar as movimentações de estoque."
          : "Unable to load stock movements.",
      )
    } finally {
      setLoading(false)
    }
  }

  function formatDate(
    date: string,
  ) {
    return new Date(
      date,
    ).toLocaleString(
      language === "pt"
        ? "pt-BR"
        : "en-US",
      {
        dateStyle: "short",
        timeStyle: "short",
      },
    )
  }

  function getMovementLabel(
    type: string,
  ) {
    switch (type) {
      case "IN":
        return t.stockMovements.stockIn

      case "OUT":
        return t.stockMovements.stockOut

      case "DAMAGE":
        return t.stockMovements.damage

      case "ADJUSTMENT":
        return t.stockMovements.adjustment

      default:
        return type
    }
  }

  function getQuantityPrefix(
    type: string,
  ) {
    switch (type) {
      case "IN":
        return "+"

      case "OUT":
      case "DAMAGE":
        return "−"

      default:
        return "↕"
    }
  }

  const filteredMovements =
    movements.filter(
      (movement) => {
        const normalizedSearch =
          search
            .trim()
            .toLowerCase()

        const matchesSearch =
          normalizedSearch === "" ||
          movement.product_name
            .toLowerCase()
            .includes(
              normalizedSearch,
            ) ||
          movement.product_sku
            .toLowerCase()
            .includes(
              normalizedSearch,
            )

        const matchesType =
          movementType === "" ||
          movement.movement_type ===
            movementType

        return (
          matchesSearch &&
          matchesType
        )
      },
    )

  function handlePreviousPage() {
    if (page > 1) {
      setPage(
        (currentPage) =>
          currentPage - 1,
      )
    }
  }

  function handleNextPage() {
    if (page < pages) {
      setPage(
        (currentPage) =>
          currentPage + 1,
      )
    }
  }

  async function handleCreated() {
    setPage(1)
    await loadMovements()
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
            className="nav-item"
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
            className="nav-item active"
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
              {t.stockMovements.title}
            </h1>
          </div>

          <div className="topbar-actions">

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
                {t.stockMovements.title}
              </h2>

              <p>
                {t.stockMovements.subtitle}
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() =>
                setShowForm(true)
              }
            >
              +{" "}
              {
                t.stockMovements
                  .recordMovement
              }
            </button>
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
            <>
              <div className="products-toolbar">
                <input
                  type="text"
                  className="search-input"
                  placeholder={
                    t.stockMovements
                      .searchPlaceholder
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
                  value={movementType}
                  onChange={(event) =>
                    setMovementType(
                      event.target.value,
                    )
                  }
                >
                  <option value="">
                    {
                      t.stockMovements
                        .allMovements
                    }
                  </option>

                  <option value="IN">
                    {
                      t.stockMovements
                        .stockIn
                    }
                  </option>

                  <option value="OUT">
                    {
                      t.stockMovements
                        .stockOut
                    }
                  </option>

                  <option value="DAMAGE">
                    {
                      t.stockMovements
                        .damage
                    }
                  </option>

                  <option value="ADJUSTMENT">
                    {
                      t.stockMovements
                        .adjustment
                    }
                  </option>
                </select>
              </div>

              <section className="panel products-panel">
                <div className="panel-header">
                  <div>
                    <h3>
                      {
                        t.stockMovements
                          .movementHistory
                      }
                    </h3>

                    <p>
                      {total}{" "}
                      {total !== 1
                        ? t.stockMovements
                            .movements
                        : t.stockMovements
                            .movement}
                    </p>
                  </div>
                </div>

                {filteredMovements.length ===
                0 ? (
                  <div className="products-state">
                    {total === 0
                      ? t.stockMovements
                          .noMovements
                      : t.stockMovements
                          .noMatchingMovements}
                  </div>
                ) : (
                  <div className="products-table-wrapper">
                    <table className="products-table">
                      <thead>
                        <tr>
                          <th>
                            {
                              t.stockMovements
                                .product
                            }
                          </th>

                          <th>
                            {
                              t.stockMovements
                                .type
                            }
                          </th>

                          <th>
                            {
                              t.stockMovements
                                .quantity
                            }
                          </th>

                          <th>
                            {
                              t.stockMovements
                                .reason
                            }
                          </th>

                          <th>
                            {
                              t.stockMovements
                                .date
                            }
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredMovements.map(
                          (
                            movement,
                          ) => (
                            <tr
                              key={
                                movement.id
                              }
                            >
                              <td>
                                <div className="product-name">
                                  <strong>
                                    {
                                      movement.product_name
                                    }
                                  </strong>

                                  <span>
                                    {
                                      movement.product_sku
                                    }
                                  </span>
                                </div>
                              </td>

                              <td>
                                <span
                                  className={`movement-badge movement-${movement.movement_type.toLowerCase()}`}
                                >
                                  {getMovementLabel(
                                    movement.movement_type,
                                  )}
                                </span>
                              </td>

                              <td>
                                <strong>
                                  {getQuantityPrefix(
                                    movement.movement_type,
                                  )}{" "}
                                  {
                                    movement.quantity
                                  }
                                </strong>
                              </td>

                              <td>
                                {movement.reason ||
                                  "—"}
                              </td>

                              <td>
                                {formatDate(
                                  movement.created_at,
                                )}
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {pages > 1 && (
                  <div className="pagination">
                    <button
                      type="button"
                      className="pagination-button"
                      onClick={
                        handlePreviousPage
                      }
                      disabled={
                        page === 1
                      }
                    >
                      ←{" "}
                      {t.common.previous}
                    </button>

                    <div className="pagination-pages">
                      {Array.from(
                        {
                          length: pages,
                        },
                        (_, index) =>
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
                              setPage(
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
                      onClick={
                        handleNextPage
                      }
                      disabled={
                        page === pages
                      }
                    >
                      {t.common.next} →
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
        </section>
      </main>

      {showForm && (
        <StockMovementForm
          products={products}
          onClose={() =>
            setShowForm(false)
          }
          onCreated={
            handleCreated
          }
        />
      )}
    </div>
  )
}

export default StockMovements