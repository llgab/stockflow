import { useEffect, useState } from "react"

import {
  createProduct,
  getCategories,
  updateProduct,
} from "../services/api"

import type {
  Category,
  Product,
} from "../services/api"

import {
  useLanguage,
} from "../context/LanguageContext"

interface ProductFormProps {
  onClose: () => void
  onCreated: () => void
  product?: Product | null
}

function ProductForm({
  onClose,
  onCreated,
  product,
}: ProductFormProps) {
  const { t } = useLanguage()

  const [categories, setCategories] =
    useState<Category[]>([])

  const [saving, setSaving] =
    useState(false)

  const [error, setError] =
    useState<string | null>(null)

  const [form, setForm] = useState({
    sku: "",
    name: "",
    description: "",
    price: "",
    cost_price: "",
    category_id: "",
    minimum_stock: "0",
    is_active: "true",
  })

  const isEditing =
    Boolean(product)

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    if (product) {
      setForm({
        sku: product.sku,
        name: product.name,
        description:
          product.description ?? "",
        price: product.price,
        cost_price:
          product.cost_price,
        category_id: String(
          product.category_id,
        ),
        minimum_stock: String(
          product.minimum_stock,
        ),
        is_active: String(
          product.is_active,
        ),
      })
    } else {
      setForm({
        sku: "",
        name: "",
        description: "",
        price: "",
        cost_price: "",
        category_id: "",
        minimum_stock: "0",
        is_active: "true",
      })
    }
  }, [product])

  async function loadCategories() {
    try {
      const data =
        await getCategories()

      setCategories(data)
    } catch {
      setError(
        t.productForm
          .loadCategoriesError,
      )
    }
  }

  function updateForm(
    field: keyof typeof form,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setError(null)

    if (!form.category_id) {
      setError(
        t.productForm
          .selectCategoryError,
      )

      return
    }

    try {
      setSaving(true)

      const productData = {
        sku: form.sku,
        name: form.name,
        description:
          form.description.trim() ||
          null,
        price: form.price,
        cost_price:
          form.cost_price,
        category_id: Number(
          form.category_id,
        ),
        minimum_stock: Number(
          form.minimum_stock,
        ),
        is_active:
          form.is_active === "true",
      }

      if (product) {
        await updateProduct(
          product.id,
          productData,
        )
      } else {
        await createProduct(
          productData,
        )
      }

      onCreated()
      onClose()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : isEditing
            ? t.productForm
                .updateError
            : t.productForm
                .createError,
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={onClose}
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
              {isEditing
                ? t.productForm.editTitle
                : t.productForm.addTitle}
            </h2>

            <p>
              {isEditing
                ? t.productForm.editSubtitle
                : t.productForm.addSubtitle}
            </p>
          </div>

          <button
            className="modal-close"
            onClick={onClose}
            disabled={saving}
            type="button"
          >
            ×
          </button>
        </div>

        <form
          className="product-form"
          onSubmit={handleSubmit}
        >
          <div className="form-grid">
            <label>
              {t.productForm.sku}

              <input
                type="text"
                value={form.sku}
                onChange={(event) =>
                  updateForm(
                    "sku",
                    event.target.value,
                  )
                }
                required
                maxLength={50}
                disabled={saving}
              />
            </label>

            <label>
              {
                t.productForm
                  .productName
              }

              <input
                type="text"
                value={form.name}
                onChange={(event) =>
                  updateForm(
                    "name",
                    event.target.value,
                  )
                }
                required
                maxLength={150}
                disabled={saving}
              />
            </label>

            <label className="form-full">
              {
                t.productForm
                  .description
              }

              <textarea
                value={form.description}
                onChange={(event) =>
                  updateForm(
                    "description",
                    event.target.value,
                  )
                }
                rows={3}
                disabled={saving}
              />
            </label>

            <label>
              {t.productForm.price}

              <input
                type="number"
                step="0.01"
                min="0.01"
                value={form.price}
                onChange={(event) =>
                  updateForm(
                    "price",
                    event.target.value,
                  )
                }
                required
                disabled={saving}
              />
            </label>

            <label>
              {
                t.productForm
                  .costPrice
              }

              <input
                type="number"
                step="0.01"
                min="0.01"
                value={
                  form.cost_price
                }
                onChange={(event) =>
                  updateForm(
                    "cost_price",
                    event.target.value,
                  )
                }
                required
                disabled={saving}
              />
            </label>

            <label>
              {
                t.productForm
                  .category
              }

              <select
                value={
                  form.category_id
                }
                onChange={(event) =>
                  updateForm(
                    "category_id",
                    event.target.value,
                  )
                }
                required
                disabled={saving}
              >
                <option value="">
                  {
                    t.productForm
                      .selectCategory
                  }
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
            </label>

            <label>
              {
                t.productForm
                  .minimumStock
              }

              <input
                type="number"
                min="0"
                value={
                  form.minimum_stock
                }
                onChange={(event) =>
                  updateForm(
                    "minimum_stock",
                    event.target.value,
                  )
                }
                disabled={saving}
              />
            </label>

            <label>
              {
                t.productForm
                  .status
              }

              <select
                value={
                  form.is_active
                }
                onChange={(event) =>
                  updateForm(
                    "is_active",
                    event.target.value,
                  )
                }
                disabled={saving}
              >
                <option value="true">
                  {
                    t.productForm
                      .active
                  }
                </option>

                <option value="false">
                  {
                    t.productForm
                      .inactive
                  }
                </option>
              </select>
            </label>
          </div>

          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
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
                ? isEditing
                  ? t.productForm
                      .saving
                  : t.productForm
                      .creating
                : isEditing
                  ? t.productForm
                      .saveChanges
                  : t.productForm
                      .createProduct}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm
