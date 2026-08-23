import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import {
  createCategory,
  deleteCategory,
  getCategories,
} from "../services/api"

import type { Category } from "../services/api"

import { useLanguage } from "../context/LanguageContext"

function Categories() {
  const {
    language,
     setLanguage,
     t,
  } = useLanguage()

  const [categories, setCategories] =
    useState<Category[]>([])

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState<string | null>(null)

  const [showForm, setShowForm] =
    useState(false)

  const [name, setName] =
    useState("")

  const [saving, setSaving] =
    useState(false)

  async function loadCategories() {
    try {
      setLoading(true)
      setError(null)

      const data =
        await getCategories()

      setCategories(data)
    } catch {
      setError(
        t.categories.loadError,
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  function openForm() {
    setName("")
    setError(null)
    setShowForm(true)
  }

  function closeForm() {
    if (saving) {
      return
    }

    setShowForm(false)
    setName("")
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    const trimmedName =
      name.trim()

    if (!trimmedName) {
      setError(
        t.categories.required,
      )

      return
    }

    try {
      setSaving(true)
      setError(null)

      await createCategory({
        name: trimmedName,
      })

      setShowForm(false)
      setName("")

      await loadCategories()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : t.categories.createError,
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(
    category: Category,
  ) {
    const confirmed =
      window.confirm(
        `${t.categories.deleteConfirm} "${category.name}"?`,
      )

    if (!confirmed) {
      return
    }

    try {
      setError(null)

      await deleteCategory(
        category.id,
      )

      await loadCategories()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : t.categories.deleteError,
      )
    }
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
            className="nav-item active"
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
              {t.categories.title}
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
                {t.categories.title}
              </h2>

              <p>
                {t.categories.subtitle}
              </p>
            </div>

            <button
              className="primary-button"
              onClick={openForm}
            >
              +{" "}
              {t.categories.addCategory}
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {loading && (
            <div className="products-state">
              {t.common.loading}
            </div>
          )}

          {!loading && (
            <section className="panel products-panel">
              <div className="panel-header">
                <div>
                  <h3>
                    {t.categories.title}
                  </h3>

                  <p>
                    {categories.length}{" "}
                    {categories.length !==
                    1
                      ? t.categories.plural
                      : t.categories.singular}
                  </p>
                </div>
              </div>

              {categories.length ===
              0 ? (
                <div className="products-state">
                  {
                    t.categories
                      .noCategories
                  }
                </div>
              ) : (
                <div className="products-table-wrapper">
                  <table className="products-table">
                    <thead>
                      <tr>
                        <th className="category-name-column">
                          {
                            t.categories
                              .category
                          }
                        </th>

                        <th className="category-id-column">
                          {
                            t.common
                              .id
                          }
                        </th>

                        <th className="category-actions-column">
                          {
                            t.categories
                              .actions
                          }
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {categories.map(
                        (category) => (
                          <tr
                            key={
                              category.id
                            }
                          >
                            <td className="category-name-column">
                              <div className="product-name">
                                <strong>
                                  {
                                    category.name
                                  }
                                </strong>

                                <span>
                                  {
                                    t.categories
                                      .category
                                  }
                                </span>
                              </div>
                            </td>

                            <td className="category-id-column">
                              #{category.id}
                            </td>

                            <td className="category-actions-column">
                              <button
                                type="button"
                                className="secondary-button"
                                onClick={() =>
                                  handleDelete(
                                    category,
                                  )
                                }
                              >
                                {
                                  t.categories
                                    .deleteCategory
                                }
                              </button>
                            </td>
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </section>
      </main>

      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={closeForm}
        >
          <div
            className="modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="modal-header">
              <div>
                <h2>
                  {
                    t.categories
                      .addCategory
                  }
                </h2>

                <p>
                  {
                    t.categories
                      .createDescription
                  }
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeForm}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form
              className="product-form"
              onSubmit={
                handleSubmit
              }
            >
              <div className="form-grid">
                <label className="form-full">
                  {
                    t.categories
                      .categoryName
                  }

                  <input
                    type="text"
                    value={name}
                    onChange={(event) =>
                      setName(
                        event.target
                          .value,
                      )
                    }
                    maxLength={100}
                    required
                    autoFocus
                  />
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  {t.common.cancel}
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? t.categories
                        .creating
                    : t.categories
                        .createButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Categories