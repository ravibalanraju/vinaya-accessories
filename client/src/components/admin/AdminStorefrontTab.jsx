function AdminStorefrontTab({
  handleSettingsChange,
  handleStorefrontSubmit,
  savingContext,
  settingsForm,
  updateCollectionCard,
  updateLookbookShot,
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel__header">
        <div>
          <p className="eyebrow">Storefront settings</p>
          <h2>Edit your homepage and footer content</h2>
        </div>
      </div>

      <form className="admin-form" onSubmit={handleStorefrontSubmit}>
        <div className="admin-settings-grid">
          <label>
            <span>Brand name</span>
            <input
              name="brandName"
              value={settingsForm.brandName}
              onChange={handleSettingsChange}
              required
            />
          </label>

          <label>
            <span>Brand tagline</span>
            <input
              name="brandTagline"
              value={settingsForm.brandTagline}
              onChange={handleSettingsChange}
              required
            />
          </label>

          <label>
            <span>Hero eyebrow</span>
            <input
              name="heroEyebrow"
              value={settingsForm.heroEyebrow}
              onChange={handleSettingsChange}
              required
            />
          </label>

          <label className="admin-settings-grid__wide">
            <span>Hero title</span>
            <input
              name="heroTitle"
              value={settingsForm.heroTitle}
              onChange={handleSettingsChange}
              required
            />
          </label>

          <label className="admin-settings-grid__wide">
            <span>Hero description</span>
            <textarea
              name="heroLead"
              value={settingsForm.heroLead}
              onChange={handleSettingsChange}
              rows="4"
              required
            />
          </label>

          <label className="admin-settings-grid__wide">
            <span>Announcement text</span>
            <textarea
              name="announcementText"
              value={settingsForm.announcementText}
              onChange={handleSettingsChange}
              rows="3"
            />
          </label>

          <label>
            <span>Support email</span>
            <input
              name="supportEmail"
              value={settingsForm.supportEmail}
              onChange={handleSettingsChange}
            />
          </label>

          <label>
            <span>Support phone</span>
            <input
              name="supportPhone"
              value={settingsForm.supportPhone}
              onChange={handleSettingsChange}
            />
          </label>

          <label>
            <span>Support location</span>
            <input
              name="supportLocation"
              value={settingsForm.supportLocation}
              onChange={handleSettingsChange}
            />
          </label>

          <label className="admin-settings-grid__wide">
            <span>Footer heading</span>
            <input
              name="footerHeading"
              value={settingsForm.footerHeading}
              onChange={handleSettingsChange}
              required
            />
          </label>

          <label className="admin-settings-grid__wide">
            <span>Footer description</span>
            <textarea
              name="footerCopy"
              value={settingsForm.footerCopy}
              onChange={handleSettingsChange}
              rows="4"
              required
            />
          </label>

          <label>
            <span>Featured section title</span>
            <input
              name="featuredSectionTitle"
              value={settingsForm.featuredSectionTitle}
              onChange={handleSettingsChange}
              required
            />
          </label>

          <label className="admin-settings-grid__wide">
            <span>Featured section description</span>
            <textarea
              name="featuredSectionDescription"
              value={settingsForm.featuredSectionDescription}
              onChange={handleSettingsChange}
              rows="4"
              required
            />
          </label>

          <label className="admin-settings-grid__wide">
            <span>Service highlights</span>
            <textarea
              name="serviceCards"
              value={settingsForm.serviceCards}
              onChange={handleSettingsChange}
              rows="5"
            />
          </label>
        </div>

        <div className="admin-nested-grid">
          {settingsForm.collectionCards.map((card, index) => (
            <div key={`collection-card-${index}`} className="admin-nested-panel">
              <p className="eyebrow">Collection card {index + 1}</p>
              <label>
                <span>Title</span>
                <input
                  value={card.title}
                  onChange={(event) =>
                    updateCollectionCard(index, 'title', event.target.value)
                  }
                />
              </label>
              <label>
                <span>Copy</span>
                <textarea
                  value={card.copy}
                  onChange={(event) =>
                    updateCollectionCard(index, 'copy', event.target.value)
                  }
                  rows="4"
                />
              </label>
            </div>
          ))}
        </div>

        <div className="admin-nested-grid">
          {settingsForm.lookbookShots.map((shot, index) => (
            <div key={`lookbook-shot-${index}`} className="admin-nested-panel">
              <p className="eyebrow">Lookbook card {index + 1}</p>
              <label>
                <span>Image URL</span>
                <input
                  value={shot.image}
                  onChange={(event) =>
                    updateLookbookShot(index, 'image', event.target.value)
                  }
                />
              </label>
              <label>
                <span>Title</span>
                <input
                  value={shot.title}
                  onChange={(event) =>
                    updateLookbookShot(index, 'title', event.target.value)
                  }
                />
              </label>
              <label>
                <span>Copy</span>
                <textarea
                  value={shot.copy}
                  onChange={(event) =>
                    updateLookbookShot(index, 'copy', event.target.value)
                  }
                  rows="4"
                />
              </label>
            </div>
          ))}
        </div>

        <button className="button" type="submit" disabled={savingContext === 'storefront'}>
          {savingContext === 'storefront' ? 'Saving...' : 'Save storefront settings'}
        </button>
      </form>
    </section>
  )
}

export default AdminStorefrontTab
