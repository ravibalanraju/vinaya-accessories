function AdminCategoriesTab({
  categories,
  categoryForm,
  editingCategoryId,
  emptyCategoryForm,
  handleCategoryChange,
  handleCategorySubmit,
  handleDeleteCategory,
  savingContext,
  setCategoryForm,
  setEditingCategoryId,
  openEditCategory,
}) {
  return (
    <div className="admin-grid admin-grid--compact">
      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <p className="eyebrow">{editingCategoryId ? 'Edit category' : 'Add category'}</p>
            <h2>Organize your collections</h2>
          </div>

          {editingCategoryId ? (
            <button
              type="button"
              className="button button--ghost"
              onClick={() => {
                setEditingCategoryId('')
                setCategoryForm(emptyCategoryForm)
              }}
            >
              New category
            </button>
          ) : null}
        </div>

        <form className="admin-form" onSubmit={handleCategorySubmit}>
          <label>
            <span>Name</span>
            <input
              name="name"
              value={categoryForm.name}
              onChange={handleCategoryChange}
              required
            />
          </label>

          <label>
            <span>Slug</span>
            <input
              name="slug"
              value={categoryForm.slug}
              onChange={handleCategoryChange}
              placeholder="auto-generated if left blank"
            />
          </label>

          <label>
            <span>Description</span>
            <textarea
              name="description"
              value={categoryForm.description}
              onChange={handleCategoryChange}
              rows="5"
            />
          </label>

          <button className="button" type="submit" disabled={savingContext === 'category'}>
            {savingContext === 'category'
              ? 'Saving...'
              : editingCategoryId
                ? 'Update category'
                : 'Add category'}
          </button>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <p className="eyebrow">Category list</p>
            <h2>Current collections</h2>
          </div>
        </div>

        <div className="admin-category-list">
          {categories.map((category) => (
            <article key={category._id || category.slug} className="admin-category-card">
              <div>
                <span className="cart-card__tag">{category.productCount} products</span>
                <h3>{category.name}</h3>
                <p>{category.description || 'No description yet.'}</p>
              </div>

              <div className="admin-category-card__meta">
                <span>{category.slug}</span>
                <div className="admin-product-card__actions">
                  <button
                    type="button"
                    className="button button--ghost"
                    onClick={() => openEditCategory(category)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="button admin-delete"
                    disabled={savingContext === `category-${category._id || category.slug}`}
                    onClick={() => handleDeleteCategory(category)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default AdminCategoriesTab
