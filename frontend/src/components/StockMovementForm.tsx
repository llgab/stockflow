import { useState } from "react"

import {
  createStockMovement,
} from "../services/api"

import type {
  MovementType,
  Product,
} from "../services/api"

import {
  useLanguage,
} from "../context/LanguageContext"

interface StockMovementFormProps {
  products: Product[]
  onClose: () => void
  onCreated: () => void
}

function StockMovementForm({
  products,
  onClose,
  onCreated,
}: StockMovementFormProps) {
  const { t } = useLanguage()

  const [productId, setProductId] =
    useState("")

  const [productSearch, setProductSearch] =
    useState("")

  const [showProductList, setShowProductList] =
    useState(false)

  const [movementType, setMovementType] =
    useState<MovementType>("IN")

  const [quantity, setQuantity] =
    useState("")

  const [reason, setReason] =
    useState("")

  const [saving, setSaving] =
    useState(false)

  const [error, setError] =
    useState<string | null>(null)

  const selectedProduct =
    products.find(
      (product) =>
        product.id === Number(productId),
    )

  const filteredProducts =
    products.filter((product) => {
      const search =
        productSearch
          .trim()
          .toLowerCase()

      if (!search) {
        return true
      }

      return (
        product.name
          .toLowerCase()
          .includes(search) ||
        product.sku
          .toLowerCase()
          .includes(search)
      )
    })

  function handleProductSelect(
    product: Product,
  ) {
    setProductId(
      String(product.id),
    )

    setProductSearch("")
    setShowProductList(false)
    setError(null)
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setError(null)

    if (!productId) {
      setError(
        t.stockMovementForm.selectProduct,
      )

      return
    }

    if (
      !quantity ||
      Number(quantity) <= 0
    ) {
      setError(
        t.stockMovementForm.invalidQuantity,
      )

      return
    }

    try {
      setSaving(true)

      await createStockMovement(
        Number(productId),
        {
          movement_type: movementType,
          quantity: Number(quantity),
          reason:
            reason.trim() || null,
        },
      )

      onCreated()
      onClose()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : t.stockMovementForm.error,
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
              {t.stockMovementForm.title}
            </h2>

            <p>
              {t.stockMovementForm.subtitle}
            </p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form
          className="product-form"
          onSubmit={handleSubmit}
        >
          <div className="form-grid">
            <label className="form-full">
              {t.stockMovementForm.product}

              <div className="product-selector">
                <input
                  type="text"
                  value={
                    showProductList
                      ? productSearch
                      : selectedProduct
                        ? `${selectedProduct.name} (${selectedProduct.sku})`
                        : ""
                  }
                  onChange={(event) => {
                    setProductSearch(
                      event.target.value,
                    )

                    setProductId("")
                    setShowProductList(true)
                    setError(null)
                  }}
                  onFocus={() =>
                    setShowProductList(true)
                  }
                  placeholder={
                    t.stockMovementForm
                      .productPlaceholder
                  }
                  disabled={saving}
                  autoComplete="off"
                />

                {showProductList && (
                  <div className="product-selector-list">
                    {filteredProducts.length >
                    0 ? (
                      filteredProducts.map(
                        (product) => (
                          <button
                            key={product.id}
                            type="button"
                            className="product-selector-option"
                            onClick={() =>
                              handleProductSelect(
                                product,
                              )
                            }
                          >
                            <span>
                              <strong>
                                {product.name}
                              </strong>

                              <small>
                                {product.sku}
                              </small>
                            </span>

                            <span className="product-selector-stock">
                              {product.stock}{" "}
                              {
                                t
                                  .stockMovementForm
                                  .inStock
                              }
                            </span>
                          </button>
                        ),
                      )
                    ) : (
                      <div className="product-selector-empty">
                        {
                          t
                            .stockMovementForm
                            .noProducts
                        }
                      </div>
                    )}
                  </div>
                )}
              </div>
            </label>

            <label>
              {
                t.stockMovementForm
                  .movementType
              }

              <select
                value={movementType}
                onChange={(event) =>
                  setMovementType(
                    event.target
                      .value as MovementType,
                  )
                }
                disabled={saving}
              >
                <option value="IN">
                  {t.stockMovements.stockIn}
                </option>

                <option value="OUT">
                  {t.stockMovements.stockOut}
                </option>

                <option value="DAMAGE">
                  {t.stockMovements.damage}
                </option>

                <option value="ADJUSTMENT">
                  {t.stockMovements.adjustment}
                </option>
              </select>
            </label>

            <label>
              {
                t.stockMovementForm
                  .quantity
              }

              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(event) =>
                  setQuantity(
                    event.target.value,
                  )
                }
                required
                disabled={saving}
              />
            </label>

            <label className="form-full">
              {
                t.stockMovementForm
                  .reason
              }

              <textarea
                value={reason}
                onChange={(event) =>
                  setReason(
                    event.target.value,
                  )
                }
                rows={3}
                maxLength={255}
                placeholder={
                  t.stockMovementForm
                    .reasonPlaceholder
                }
                disabled={saving}
              />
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
                ? t.stockMovementForm
                    .recording
                : t.stockMovementForm.record}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default StockMovementForm