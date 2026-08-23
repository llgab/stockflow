import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import { getDashboard } from "../services/api"

import ProductForm from "../components/ProductForm"

import {
  useLanguage,
} from "../context/LanguageContext"

import type {
  DashboardData,
  RecentMovement,
} from "../services/api"

function Dashboard() {
  const {
    language,
    setLanguage,
    t,
  } = useLanguage()

  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null)

  const [error, setError] =
    useState<string | null>(null)

  const [loading, setLoading] =
    useState(true)

  const [showForm, setShowForm] =
    useState(false)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    try {
      setError(null)
      setLoading(true)

      const data =
        await getDashboard()

      setDashboard(data)
    } catch {
      setError(
        language === "pt"
          ? "Não foi possível carregar os dados do painel."
          : "Unable to load dashboard data.",
      )
    } finally {
      setLoading(false)
    }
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

  function getMovementIcon(
    type: string,
  ) {
    switch (type) {
      case "IN":
        return "+"

      case "OUT":
      case "DAMAGE":
        return "−"

      case "ADJUSTMENT":
        return "↕"

      default:
        return "•"
    }
  }

  function getMovementClass(
    movement: RecentMovement,
  ) {
    switch (
      movement.movement_type
    ) {
      case "IN":
        return "movement-in"

      case "OUT":
        return "movement-out"

      case "DAMAGE":
        return "movement-damage"

      case "ADJUSTMENT":
        return "movement-adjustment"

      default:
        return ""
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
            className="nav-item active"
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
              {t.dashboard.title}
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
                {t.dashboard.welcome}
              </h2>

              <p>
                {t.dashboard.subtitle}
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() =>
                setShowForm(true)
              }
            >
              +{" "}
              {t.dashboard.addProduct}
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">
                {
                  t.dashboard
                    .totalProducts
                }
              </span>

              <strong>
                {dashboard?.total_products ??
                  0}
              </strong>

              <span className="stat-note">
                {
                  t.dashboard
                    .allProducts
                }
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-label">
                {
                  t.dashboard
                    .inventoryUnits
                }
              </span>

              <strong>
                {dashboard?.total_inventory_units ??
                  0}
              </strong>

              <span className="stat-note">
                {
                  t.dashboard
                    .currentlyInStock
                }
              </span>
            </div>

            <div className="stat-card warning">
              <span className="stat-label">
                {
                  t.dashboard
                    .lowStock
                }
              </span>

              <strong>
                {dashboard?.low_stock_products ??
                  0}
              </strong>

              <span className="stat-note">
                {
                  t.dashboard
                    .needAttention
                }
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-label">
                {
                  t.dashboard
                    .activeProducts
                }
              </span>

              <strong>
                {dashboard?.active_products ??
                  0}
              </strong>

              <span className="stat-note">
                {
                  t.dashboard
                    .currentlyActive
                }
              </span>
            </div>
          </div>

          {loading ? (
            <div className="products-state">
              {t.common.loading}
            </div>
          ) : (
            <div className="content-grid">
              <section className="panel">
                <div className="panel-header">
                  <div>
                    <h3>
                      {
                        t.dashboard
                          .lowStock
                      }
                    </h3>

                    <p>
                      {
                        t.dashboard
                          .lowStockDescription
                      }
                    </p>
                  </div>

                  <Link
                    to="/products"
                    className="text-button"
                  >
                    {
                      t.dashboard
                        .viewAll
                    }{" "}
                    →
                  </Link>
                </div>

                {dashboard?.low_stock_items &&
                dashboard.low_stock_items.length >
                  0 ? (
                  <>
                    <div className="low-stock-list">
                      {dashboard.low_stock_items
                        .slice(0, 7)
                        .map(
                          (item) => (
                            <Link
                              key={
                                item.id
                              }
                              to={`/products?search=${encodeURIComponent(
                                item.sku,
                              )}`}
                              className="low-stock-item"
                              style={{
                                textDecoration:
                                  "none",
                                color:
                                  "inherit",
                              }}
                            >
                              <div>
                                <strong>
                                  {
                                    item.name
                                  }
                                </strong>

                                <span>
                                  {
                                    item.sku
                                  }
                                </span>
                              </div>

                              <div className="low-stock-amount">
                                <strong>
                                  {
                                    item.stock
                                  }
                                </strong>

                                <span>
                                  {" "}
                                  /{" "}
                                  {
                                    item.minimum_stock
                                  }
                                </span>
                              </div>
                            </Link>
                          ),
                        )}
                    </div>

                    {dashboard.low_stock_items.length >
                      7 && (
                      <div
                        style={{
                          padding:
                            "14px 24px",
                          borderTop:
                            "1px solid #f0f0f0",
                          textAlign:
                            "center",
                        }}
                      >
                        <Link
                          to="/products"
                          className="text-button"
                        >
                          {
                            t.dashboard
                              .viewAll
                          }{" "}
                          {
                            dashboard
                              .low_stock_items
                              .length
                          }{" "}
                          {language ===
                          "pt"
                            ? "produtos com estoque baixo"
                            : "low-stock products"}{" "}
                          →
                        </Link>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="empty-table">
                    <strong>
                      {
                        t.dashboard
                          .stockLevelsGood
                      }
                    </strong>

                    <span>
                      {
                        t.dashboard
                          .noProductsNeedAttention
                      }
                    </span>
                  </div>
                )}
              </section>

              <section className="panel">
                <div className="panel-header">
                  <div>
                    <h3>
                      {
                        t.dashboard
                          .recentActivity
                      }
                    </h3>

                    <p>
                      {
                        t.dashboard
                          .latestStockMovements
                      }
                    </p>
                  </div>

                  <Link
                    to="/stock-movements"
                    className="text-button"
                  >
                    {
                      t.dashboard
                        .viewAll
                    }{" "}
                    →
                  </Link>
                </div>

                {dashboard?.recent_movements &&
                dashboard.recent_movements.length >
                  0 ? (
                  <div className="activity-list">
                    {dashboard.recent_movements.map(
                      (
                        movement,
                      ) => (
                        <div
                          className="activity-item"
                          key={
                            movement.id
                          }
                        >
                          <div
                            className={`activity-icon ${getMovementClass(
                              movement,
                            )}`}
                          >
                            {getMovementIcon(
                              movement.movement_type,
                            )}
                          </div>

                          <div className="activity-info">
                            <strong>
                              {
                                movement.product_name
                              }
                            </strong>

                            <span>
                              <span
                                className={`movement-badge ${getMovementClass(
                                  movement,
                                )}`}
                              >
                                {getMovementLabel(
                                  movement.movement_type,
                                )}
                              </span>

                              {" · "}

                              {
                                movement.quantity
                              }{" "}
                              {movement.quantity !==
                              1
                                ? t.dashboard
                                    .units
                                : t.dashboard
                                    .unit}
                            </span>

                            {movement.reason && (
                              <small>
                                {
                                  movement.reason
                                }
                              </small>
                            )}

                            <small>
                              {formatDate(
                                movement.created_at,
                              )}
                            </small>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <div className="empty-table">
                    <strong>
                      {
                        t.dashboard
                          .noActivityYet
                      }
                    </strong>

                    <span>
                      {
                        t.dashboard
                          .movementsAppearHere
                      }
                    </span>
                  </div>
                )}
              </section>
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <ProductForm
          onClose={() =>
            setShowForm(false)
          }
          onCreated={
            loadDashboard
          }
        />
      )}
    </div>
  )
}

export default Dashboard