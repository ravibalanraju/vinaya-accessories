import { formatCurrency } from '../../utils/formatCurrency.js'

function AdminProductsTab({
  categories,
  editingProductId,
  filteredProducts,
  handleDeleteProduct,
  handleProductChange,
  handleProductSubmit,
  loading,
  productForm,
  savingContext,
  search,
  setEditingProductId,
  setProductForm,
  setSearch,
  openEditProduct,
  emptyProductForm,
}) {
  return (
    <div className="admin-grid">
      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <p className="eyebrow">{editingProductId ? 'Edit product' : 'Add product'}</p>
            <h2>{editingProductId ? 'Update this piece' : 'Create a new catalog item'}</h2>
          </div>

          {editingProductId ? (
            <button
              type="button"
              className="button button--ghost"
              onClick={() => {
                setEditingProductId('')
                setProductForm({
                  ...emptyProductForm,
                  categorySlug: categories[0]?.slug || emptyProductForm.categorySlug,
                  collection: categories[0]?.name || emptyProductForm.collection,
                })
              }}
            >
              New draft
            </button>
          ) : null}
        </div>

        <form className="admin-form" onSubmit={handleProductSubmit}>
          <label>
            <span>Name</span>
            <input name="name" value={productForm.name} onChange={handleProductChange} required />
          </label>

          <div className="admin-form__split">
            <label>
              <span>Slug</span>
              <input
                name="slug"
                value={productForm.slug}
                onChange={handleProductChange}
                placeholder="auto-generated if left blank"
              />
            </label>

            <label>
              <span>Category</span>
              <select
                name="categorySlug"
                value={productForm.categorySlug}
                onChange={handleProductChange}
              >
                {categories.map((category) => (
                  <option key={category._id || category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            <span>Collection label</span>
            <input
              name="collection"
              value={productForm.collection}
              onChange={handleProductChange}
              required
            />
          </label>

          <label>
            <span>Short description</span>
            <textarea
              name="shortDescription"
              value={productForm.shortDescription}
              onChange={handleProductChange}
              rows="3"
              required
            />
          </label>

          <label>
            <span>Full description</span>
            <textarea
              name="description"
              value={productForm.description}
              onChange={handleProductChange}
              rows="5"
              required
            />
          </label>

          <label>
            <span>Material</span>
            <input
              name="material"
              value={productForm.material}
              onChange={handleProductChange}
              required
            />
          </label>

          <div className="admin-form__grid">
            <label>
              <span>Price</span>
              <input
                name="price"
                type="number"
                value={productForm.price}
                onChange={handleProductChange}
                required
              />
            </label>
            <label>
              <span>Old price</span>
              <input
                name="oldPrice"
                type="number"
                value={productForm.oldPrice}
                onChange={handleProductChange}
              />
            </label>
            <label>
              <span>Inventory</span>
              <input
                name="inventory"
                type="number"
                value={productForm.inventory}
                onChange={handleProductChange}
                required
              />
            </label>
            <label>
              <span>Rating</span>
              <input
                name="rating"
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={productForm.rating}
                onChange={handleProductChange}
              />
            </label>
            <label>
              <span>Reviews</span>
              <input
                name="reviewsCount"
                type="number"
                value={productForm.reviewsCount}
                onChange={handleProductChange}
              />
            </label>
          </div>

          <label>
            <span>Image URLs</span>
            <textarea
              name="images"
              value={productForm.images}
              onChange={handleProductChange}
              rows="3"
              placeholder="/products/aurora-cascade.jpg, https://..."
            />
          </label>

          <div className="admin-form__split">
            <label>
              <span>Features</span>
              <textarea
                name="features"
                value={productForm.features}
                onChange={handleProductChange}
                rows="5"
              />
            </label>
            <label>
              <span>Details</span>
              <textarea
                name="details"
                value={productForm.details}
                onChange={handleProductChange}
                rows="5"
              />
            </label>
          </div>

          <label className="admin-checkbox">
            <input
              name="featured"
              type="checkbox"
              checked={productForm.featured}
              onChange={handleProductChange}
            />
            <span>Show as featured product</span>
          </label>

          <button className="button" type="submit" disabled={savingContext === 'product'}>
            {savingContext === 'product'
              ? 'Saving...'
              : editingProductId
                ? 'Update product'
                : 'Add product'}
          </button>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <p className="eyebrow">Catalog list</p>
            <h2>Current products</h2>
          </div>

          <label className="admin-search">
            <span>Search</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or collection"
            />
          </label>
        </div>

        {loading ? (
          <div className="empty-panel empty-panel--compact">Loading admin products...</div>
        ) : (
          <div className="admin-product-list">
            {filteredProducts.map((product) => (
              <article key={product._id || product.slug} className="admin-product-card">
                <img src={product.images?.[0]} alt={product.name} />

                <div className="admin-product-card__content">
                  <div>
                    <span className="cart-card__tag">{product.collection}</span>
                    <h3>{product.name}</h3>
                    <p>{product.shortDescription}</p>
                  </div>

                  <div className="admin-product-card__meta">
                    <strong>{formatCurrency(product.price)}</strong>
                    <span>{product.inventory} in stock</span>
                  </div>

                  <div className="admin-product-card__actions">
                    <button
                      type="button"
                      className="button button--ghost"
                      onClick={() => openEditProduct(product)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="button admin-delete"
                      disabled={savingContext === `product-${product._id || product.slug}`}
                      onClick={() => handleDeleteProduct(product)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminProductsTab
