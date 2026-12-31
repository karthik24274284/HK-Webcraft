import React, { useState } from 'react';
import { Plus, ArrowLeft, ArrowUpRight, Pencil, Trash2, RotateCcw } from 'lucide-react';
import { useSites, THEME_PRESETS, getRedirectUrl } from '../context/SitesContext';
import { DEMOS } from '../data/demos';
import { HKLogoMark } from './BrandLogos';

const SAMPLE_PHOTOS = DEMOS.map((d) => ({
  id: d.id,
  label: d.name,
  src: d.previewImg,
}));

const EMPTY_FORM = {
  name: '',
  categoryShort: 'CAFE',
  liveUrl: '',
  domain: '',
  headlineLine1: '',
  headlineLine2: '',
  cardDescription: '',
  heroDescription: '',
  presetId: 'espresso',
  demoType: 'commerce',
  image: SAMPLE_PHOTOS[0].src,
  item1Title: 'Signature Offering',
  item1Price: '₹1,490',
  item1Desc: 'Crafted with thoughtful details for customers.',
  item2Title: 'Seasonal Highlight',
  item2Price: '₹2,190',
  item2Desc: 'Popular selection ready for instant preview.',
  item3Title: 'Starter Package',
  item3Price: '₹890',
  item3Desc: 'Simple, fast and mobile-ready experience.',
};

export default function AdminPanel({ onBackToPortfolio, onOpenDemo }) {
  const {
    sites,
    enquiries,
    addSite,
    updateSite,
    removeSite,
    restoreSite,
    resetDefaults,
    removeEnquiry,
  } = useSites();

  const [activeTab, setActiveTab] = useState('websites');
  const [editingId, setEditingId] = useState(null);
  const [lastRemoved, setLastRemoved] = useState(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast('');
    }, 5000);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = reader.result;
      if (typeof rawUrl !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setForm((prev) => ({ ...prev, image: compressed }));
        } else {
          setForm((prev) => ({ ...prev, image: rawUrl }));
        }
      };
      img.onerror = () => setForm((prev) => ({ ...prev, image: rawUrl }));
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const startAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setActiveTab('add');
  };

  const startEdit = (site) => {
    const matchedPreset =
      THEME_PRESETS.find((p) => p.previewBg === site.previewBg)?.id || 'espresso';
    const items = site.collection?.items || [];
    setEditingId(site.id);
    setForm({
      name: site.name,
      categoryShort: site.categoryShort || 'BUSINESS',
      liveUrl: site.liveUrl || '',
      domain: site.domain,
      headlineLine1: site.previewLines?.[0] || '',
      headlineLine2: site.previewLines?.[1] || '',
      cardDescription: site.cardDescription,
      heroDescription: site.hero?.description || site.cardDescription,
      presetId: matchedPreset,
      demoType: site.collection?.type || 'commerce',
      image: site.previewImg,
      item1Title: items[0]?.title || EMPTY_FORM.item1Title,
      item1Price: items[0]?.price || EMPTY_FORM.item1Price,
      item1Desc: items[0]?.description || EMPTY_FORM.item1Desc,
      item2Title: items[1]?.title || EMPTY_FORM.item2Title,
      item2Price: items[1]?.price || EMPTY_FORM.item2Price,
      item2Desc: items[1]?.description || EMPTY_FORM.item2Desc,
      item3Title: items[2]?.title || EMPTY_FORM.item3Title,
      item3Price: items[2]?.price || EMPTY_FORM.item3Price,
      item3Desc: items[2]?.description || EMPTY_FORM.item3Desc,
    });
    setActiveTab('add');
  };

  const handleSaveSite = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Please enter a Website Name before saving.');
      return;
    }
    setFormError('');

    const itemPayload = [
      { title: form.item1Title, price: form.item1Price, description: form.item1Desc },
      { title: form.item2Title, price: form.item2Price, description: form.item2Desc },
      { title: form.item3Title, price: form.item3Price, description: form.item3Desc },
    ];

    const resolvedDescription =
      form.cardDescription.trim() ||
      form.heroDescription.trim() ||
      `Custom ${(form.categoryShort.trim() || 'business').toLowerCase()} website experience.`;

    if (editingId) {
      updateSite(editingId, {
        name: form.name.trim(),
        categoryShort: form.categoryShort.trim() || 'BUSINESS',
        liveUrl: form.liveUrl.trim(),
        domain: form.domain.trim() || undefined,
        headlineLine1: form.headlineLine1.trim() || form.name.trim(),
        headlineLine2: form.headlineLine2.trim() || 'Built to grow.',
        cardDescription: resolvedDescription,
        heroDescription: form.heroDescription.trim() || resolvedDescription,
        presetId: form.presetId,
        image: form.image,
        items: itemPayload,
      });
      notify(`Updated "${form.name.trim()}" — live on Portfolio now`);
      setLastRemoved(null);
    } else {
      addSite({
        name: form.name.trim(),
        categoryShort: form.categoryShort.trim() || 'BUSINESS',
        liveUrl: form.liveUrl.trim(),
        domain: form.domain.trim(),
        headlineLine1: form.headlineLine1.trim() || form.name.trim(),
        headlineLine2: form.headlineLine2.trim() || 'Built to grow.',
        cardDescription: resolvedDescription,
        heroDescription: form.heroDescription.trim() || resolvedDescription,
        presetId: form.presetId,
        demoType: form.demoType,
        image: form.image,
        items: itemPayload,
      });
      notify(`Added "${form.name.trim()}" — live on Portfolio now`);
      setLastRemoved(null);
    }

    setEditingId(null);
    setForm(EMPTY_FORM);
    setActiveTab('websites');
  };

  const selectedPreset =
    THEME_PRESETS.find((p) => p.id === form.presetId) || THEME_PRESETS[0];

  return (
    <div className="admin-shell">
      <header className="pro-header">
        <div className="pro-container">
          <div className="pro-nav">
            <div className="pro-brand">
              <span className="pro-brand-mark" aria-hidden="true">
                <HKLogoMark size={18} />
              </span>
              <span className="pro-brand-name">HK Webcraft</span>
              <span className="admin-pill mono">ADMIN</span>
            </div>

            <div className="admin-header-actions">
              <button type="button" className="pro-btn-primary" onClick={startAdd}>
                <Plus size={15} />
                <span>Add Website</span>
              </button>
              <button type="button" className="pro-btn-secondary" onClick={onBackToPortfolio}>
                <ArrowLeft size={15} />
                <span>View Portfolio</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="pro-container">
          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <span className="admin-stat-label mono">PUBLISHED WEBSITES</span>
              <span className="admin-stat-val">{String(sites.length).padStart(2, '0')}</span>
            </div>
            <div className="admin-stat-card">
              <span className="admin-stat-label mono">CLIENT ENQUIRIES</span>
              <span className="admin-stat-val">{String(enquiries.length).padStart(2, '0')}</span>
            </div>
            <div className="admin-stat-card">
              <span className="admin-stat-label mono">THEME PRESETS</span>
              <span className="admin-stat-val">{String(THEME_PRESETS.length).padStart(2, '0')}</span>
            </div>
          </div>

          {toast && (
            <div className="admin-toast" role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
              <span>{toast}</span>
              <div className="admin-header-actions">
                {lastRemoved && (
                  <button
                    type="button"
                    className="ed-btn-teal admin-btn-sm"
                    onClick={() => {
                      restoreSite(lastRemoved);
                      setLastRemoved(null);
                      setToast(`Restored "${lastRemoved.name}"`);
                    }}
                  >
                    Undo Remove
                  </button>
                )}
                <button
                  type="button"
                  className="pro-btn-secondary admin-btn-sm"
                  onClick={onBackToPortfolio}
                >
                  Open Main Page ↗
                </button>
              </div>
            </div>
          )}

          <div className="admin-toolbar">
            <div className="admin-tabs">
              <button
                type="button"
                className={`pro-filter-btn ${activeTab === 'websites' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('websites')}
              >
                Manage Websites ({sites.length})
              </button>
              <button
                type="button"
                className={`pro-filter-btn ${activeTab === 'add' ? 'is-active' : ''}`}
                onClick={startAdd}
              >
                {editingId ? 'Edit Website' : '+ Add Website'}
              </button>
              <button
                type="button"
                className={`pro-filter-btn ${activeTab === 'enquiries' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('enquiries')}
              >
                Enquiries ({enquiries.length})
              </button>
            </div>

            {activeTab === 'websites' && (
              <button
                type="button"
                className="pro-btn-secondary"
                onClick={() => {
                  resetDefaults();
                  setLastRemoved(null);
                  notify('Restored original 6 websites');
                }}
              >
                <RotateCcw size={14} />
                <span>Restore Defaults</span>
              </button>
            )}
          </div>

          {activeTab === 'websites' && (
            <section>
              {sites.length === 0 ? (
                <div className="admin-empty">
                  <h3>No websites in portfolio</h3>
                  <p>Add a new website or restore the default 6 demos.</p>
                  <div className="admin-header-actions">
                    <button type="button" className="pro-btn-primary" onClick={startAdd}>
                      <Plus size={15} />
                      <span>Add Website</span>
                    </button>
                    <button type="button" className="pro-btn-secondary" onClick={resetDefaults}>
                      Restore Defaults
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pro-projects-grid">
                  {sites.map((site) => (
                    <article key={site.id} className="pro-project-card">
                      <div
                        className="pro-preview-box"
                        style={{ backgroundColor: site.previewBg }}
                        onClick={() => onOpenDemo(site.id)}
                      >
                        <div className="pro-preview-bar mono">
                          <span className="pro-preview-dots" aria-hidden="true">
                            <i />
                            <i />
                            <i />
                          </span>
                          <span className="pro-preview-domain">{site.domain}</span>
                        </div>
                        <div className="pro-preview-inner">
                          <div
                            className="pro-preview-copy"
                            style={{ color: site.previewText }}
                          >
                            <span className="pro-preview-brand">{site.name}</span>
                            <p className="pro-preview-headline">
                              {site.previewLines?.[0]}
                              <br />
                              {site.previewLines?.[1]}
                            </p>
                          </div>
                          <div className="pro-preview-media">
                            <img
                              src={site.previewImg}
                              alt={site.name}
                              className="pro-preview-img"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pro-card-body">
                        <span className="pro-card-cat mono">{site.category}</span>
                        <h3 className="pro-card-title">{site.name}</h3>
                        <p className="pro-card-desc">{site.cardDescription}</p>
                        {getRedirectUrl(site) && (
                          <p className="admin-enquiry-email mono" style={{ wordBreak: 'break-all' }}>
                            ↗ {getRedirectUrl(site)}
                          </p>
                        )}

                        <div className="admin-card-actions">
                          <button
                            type="button"
                            className="pro-btn-primary admin-btn-sm"
                            onClick={() => onOpenDemo(site.id, { newTab: true })}
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight size={13} />
                          </button>
                          <button
                            type="button"
                            className="pro-btn-secondary admin-btn-sm"
                            onClick={() => startEdit(site)}
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="admin-danger-soft admin-btn-sm"
                            onClick={() => {
                              setLastRemoved(site);
                              removeSite(site.id);
                              notify(`Removed "${site.name}" from portfolio`);
                            }}
                          >
                            <Trash2 size={13} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'add' && (
            <section className="admin-add-layout">
              <form className="pro-form-card" onSubmit={handleSaveSite} noValidate>
                <h2 className="admin-form-heading">
                  {editingId ? `Edit "${form.name}"` : 'Add a New Website'}
                </h2>
                {formError && (
                  <div className="admin-danger-soft" style={{ padding: '10px 14px' }}>
                    {formError}
                  </div>
                )}

                <div className="pro-form-row">
                  <label className="pro-field">
                    <span className="pro-label">Website Name *</span>
                    <input
                      type="text"
                      className="pro-input"
                      placeholder="e.g. Bloom Roasters"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </label>

                  <label className="pro-field">
                    <span className="pro-label">Category *</span>
                    <input
                      type="text"
                      className="pro-input"
                      placeholder="e.g. COFFEE ROASTERY"
                      value={form.categoryShort}
                      onChange={(e) => setForm({ ...form, categoryShort: e.target.value })}
                      required
                    />
                  </label>
                </div>

                <label className="pro-field">
                  <span className="pro-label">Live Website URL (Redirect Link)</span>
                  <input
                    type="text"
                    className="pro-input"
                    placeholder="https://yourwebsite.com (redirects here when Live Demo is clicked)"
                    value={form.liveUrl}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                  />
                </label>

                <div className="pro-form-row">
                  <label className="pro-field">
                    <span className="pro-label">Preview Domain Label</span>
                    <input
                      type="text"
                      className="pro-input"
                      placeholder="bloom-roasters.demo"
                      value={form.domain}
                      onChange={(e) => setForm({ ...form, domain: e.target.value })}
                    />
                  </label>

                  {!editingId ? (
                    <label className="pro-field">
                      <span className="pro-label">Interactive Demo Type</span>
                      <select
                        className="pro-input"
                        value={form.demoType}
                        onChange={(e) => setForm({ ...form, demoType: e.target.value })}
                      >
                        <option value="commerce">E-Commerce Store (Product + Bag)</option>
                        <option value="salon">Appointment Booking (Services + Slots)</option>
                        <option value="menu">Restaurant / Menu (Table Booking)</option>
                        <option value="realestate">Listings / Enquiry (Property Tour)</option>
                      </select>
                    </label>
                  ) : (
                    <label className="pro-field">
                      <span className="pro-label">Theme Palette</span>
                      <select
                        className="pro-input"
                        value={form.presetId}
                        onChange={(e) => setForm({ ...form, presetId: e.target.value })}
                      >
                        {THEME_PRESETS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                <div className="pro-form-row">
                  <label className="pro-field">
                    <span className="pro-label">Headline Line 1</span>
                    <input
                      type="text"
                      className="pro-input"
                      placeholder="e.g. Fresh roast."
                      value={form.headlineLine1}
                      onChange={(e) => setForm({ ...form, headlineLine1: e.target.value })}
                    />
                  </label>

                  <label className="pro-field">
                    <span className="pro-label">Headline Line 2</span>
                    <input
                      type="text"
                      className="pro-input"
                      placeholder="e.g. Morning ritual."
                      value={form.headlineLine2}
                      onChange={(e) => setForm({ ...form, headlineLine2: e.target.value })}
                    />
                  </label>
                </div>

                <label className="pro-field">
                  <span className="pro-label">Card Description</span>
                  <input
                    type="text"
                    className="pro-input"
                    placeholder="Short 1-sentence summary shown on the portfolio card."
                    value={form.cardDescription}
                    onChange={(e) => setForm({ ...form, cardDescription: e.target.value })}
                  />
                </label>

                <label className="pro-field">
                  <span className="pro-label">Demo Hero Description</span>
                  <input
                    type="text"
                    className="pro-input"
                    placeholder="Longer intro shown inside the demo page hero."
                    value={form.heroDescription}
                    onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
                  />
                </label>

                {!editingId && (
                  <label className="pro-field">
                    <span className="pro-label">Theme Palette</span>
                    <select
                      className="pro-input"
                      value={form.presetId}
                      onChange={(e) => setForm({ ...form, presetId: e.target.value })}
                    >
                      {THEME_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <div className="pro-field">
                  <span className="pro-label">Preview Image (Preset, URL, or Upload)</span>
                  <div className="admin-photo-picker">
                    {SAMPLE_PHOTOS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`admin-photo-thumb ${form.image === p.src ? 'is-selected' : ''}`}
                        onClick={() => setForm({ ...form, image: p.src })}
                        title={p.label}
                      >
                        <img src={p.src} alt={p.label} />
                      </button>
                    ))}
                  </div>
                  <div className="pro-form-row" style={{ marginTop: '8px' }}>
                    <input
                      type="text"
                      className="pro-input"
                      placeholder="Or paste image URL (https://...)"
                      value={/^https?:\/\//i.test(form.image || '') ? form.image : ''}
                      onChange={(e) =>
                        setForm({ ...form, image: e.target.value || SAMPLE_PHOTOS[0].src })
                      }
                    />
                    <label className="pro-btn-secondary" style={{ justifyContent: 'center' }}>
                      Upload Image File
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        hidden
                      />
                    </label>
                  </div>
                </div>

                <div className="admin-items-box">
                  <span className="pro-label">Demo Offerings (3 cards inside the Live Demo)</span>
                  <div className="admin-item-row">
                    <input
                      type="text"
                      className="pro-input"
                      value={form.item1Title}
                      onChange={(e) => setForm({ ...form, item1Title: e.target.value })}
                      placeholder="Item 1 Title"
                    />
                    <input
                      type="text"
                      className="pro-input"
                      value={form.item1Price}
                      onChange={(e) => setForm({ ...form, item1Price: e.target.value })}
                      placeholder="₹1,490"
                    />
                  </div>
                  <div className="admin-item-row">
                    <input
                      type="text"
                      className="pro-input"
                      value={form.item2Title}
                      onChange={(e) => setForm({ ...form, item2Title: e.target.value })}
                      placeholder="Item 2 Title"
                    />
                    <input
                      type="text"
                      className="pro-input"
                      value={form.item2Price}
                      onChange={(e) => setForm({ ...form, item2Price: e.target.value })}
                      placeholder="₹2,190"
                    />
                  </div>
                  <div className="admin-item-row">
                    <input
                      type="text"
                      className="pro-input"
                      value={form.item3Title}
                      onChange={(e) => setForm({ ...form, item3Title: e.target.value })}
                      placeholder="Item 3 Title"
                    />
                    <input
                      type="text"
                      className="pro-input"
                      value={form.item3Price}
                      onChange={(e) => setForm({ ...form, item3Price: e.target.value })}
                      placeholder="₹890"
                    />
                  </div>
                </div>

                <div className="admin-header-actions">
                  <button type="submit" className="pro-btn-primary">
                    {editingId ? 'Save Changes' : 'Publish Website'}
                  </button>
                  <button
                    type="button"
                    className="pro-btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      setActiveTab('websites');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <aside className="admin-preview-aside">
                <p className="pro-section-kicker mono">LIVE CARD PREVIEW</p>
                <div className="pro-project-card">
                  <div
                    className="pro-preview-box"
                    style={{ backgroundColor: selectedPreset.previewBg }}
                  >
                    <div className="pro-preview-bar mono">
                      <span className="pro-preview-dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="pro-preview-domain">
                        {form.liveUrl.trim() ||
                          form.domain.trim() ||
                          `${(form.name || 'new-site').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.demo`}
                      </span>
                    </div>
                    <div className="pro-preview-inner">
                      <div
                        className="pro-preview-copy"
                        style={{ color: selectedPreset.previewText }}
                      >
                        <span className="pro-preview-brand">{form.name || 'Your Website'}</span>
                        <p className="pro-preview-headline">
                          {form.headlineLine1 || form.name || 'Clean design.'}
                          <br />
                          {form.headlineLine2 || 'Built to grow.'}
                        </p>
                      </div>
                      <div className="pro-preview-media">
                        <img src={form.image} alt="Preview" className="pro-preview-img" />
                      </div>
                    </div>
                  </div>
                  <div className="pro-card-body">
                    <span className="pro-card-cat mono">
                      {String(sites.length + (editingId ? 0 : 1)).padStart(2, '0')} /{' '}
                      {(form.categoryShort || 'BUSINESS').toUpperCase()}
                    </span>
                    <h3 className="pro-card-title">{form.name || 'Website Title'}</h3>
                    <p className="pro-card-desc">
                      {form.cardDescription || 'Website summary appears here.'}
                    </p>
                  </div>
                </div>
              </aside>
            </section>
          )}

          {activeTab === 'enquiries' && (
            <section>
              {enquiries.length === 0 ? (
                <div className="admin-empty">
                  <h3>No enquiries yet</h3>
                  <p>Enquiries submitted from the Contact form will appear here.</p>
                </div>
              ) : (
                <div className="admin-enquiries-list">
                  {enquiries.map((enq) => (
                    <div key={enq.id} className="admin-enquiry-item">
                      <div className="admin-enquiry-top">
                        <strong>{enq.name}</strong>
                        <div className="admin-header-actions">
                          <span className="mono">{enq.createdAt}</span>
                          <button
                            type="button"
                            className="admin-danger-soft admin-btn-sm"
                            onClick={() => removeEnquiry(enq.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className="admin-enquiry-email mono">{enq.email}</p>
                      <p className="admin-enquiry-msg">{enq.business}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
