import React, { useState } from 'react';
import {
  Plus,
  ArrowLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  RotateCcw,
  Palette,
} from 'lucide-react';
import { useSites, getRedirectUrl } from '../context/SitesContext';
import { DEMOS } from '../data/demos';
import { HKLogoMark } from './BrandLogos';

const SAMPLE_PHOTOS = DEMOS.map((d) => ({
  id: d.id,
  label: d.name,
  src: d.previewImg,
}));

const FONT_OPTIONS = [
  { label: 'Modern Geometric (Plus Jakarta Sans)', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Editorial Serif (Playfair Display)', value: "'Playfair Display', Georgia, serif" },
  { label: 'Classic Literary (Newsreader)', value: "'Newsreader', Georgia, serif" },
  { label: 'Clean Minimal (Inter)', value: "'Inter', sans-serif" },
  { label: 'Bold Studio (Montserrat)', value: "'Montserrat', sans-serif" },
];

const RADIUS_OPTIONS = [
  { label: 'Sharp Editorial (3px / 7px)', btn: '3px', card: '7px' },
  { label: 'Balanced Modern (7px / 10px)', btn: '7px', card: '10px' },
  { label: 'Soft Rounded (12px / 16px)', btn: '12px', card: '16px' },
];

const EMPTY_PRESET_FORM = {
  label: '',
  bg: '#0f1d2e',
  surface: '#192d44',
  text: '#ffffff',
  muted: '#cbd5e1',
  accent: '#48b5b0',
  accentText: '#0f1d2e',
  headingFont: FONT_OPTIONS[0].value,
  btnRadius: '7px',
  cardRadius: '10px',
};

const BASE_CATEGORIES = [
  'RESTAURANT',
  'CLOTHING STORE',
  'SUPERMARKET',
  'BEAUTY SALON',
  'REAL ESTATE',
  'ELECTRONICS STORE',
  'CAFE',
  'GYM & FITNESS',
  'CLINIC',
  'PORTFOLIO',
  'AGENCY',
];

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
  useCustomTheme: false,
  customPresetName: '',
  saveNewPreset: true,
  customBg: '#0f1d2e',
  customSurface: '#192d44',
  customText: '#ffffff',
  customAccent: '#48b5b0',
  customAccentText: '#0f1d2e',
  customFont: FONT_OPTIONS[0].value,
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
    presets,
    addSite,
    updateSite,
    removeSite,
    restoreSite,
    resetDefaults,
    addEnquiry,
    removeEnquiry,
    addPreset,
    updatePreset,
    removePreset,
    resetPresets,
  } = useSites();

  const [activeTab, setActiveTab] = useState('websites');
  const [editingId, setEditingId] = useState(null);
  const [editingPresetId, setEditingPresetId] = useState(null);
  const [lastRemoved, setLastRemoved] = useState(null);
  const [formError, setFormError] = useState('');
  const [presetError, setPresetError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [presetForm, setPresetForm] = useState(EMPTY_PRESET_FORM);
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
    setFormError('');
    const defaultPreset = presets[0];
    setForm({
      ...EMPTY_FORM,
      presetId: defaultPreset?.id || 'espresso',
      customBg: defaultPreset?.theme?.bg || EMPTY_FORM.customBg,
      customSurface: defaultPreset?.theme?.surface || EMPTY_FORM.customSurface,
      customText: defaultPreset?.theme?.text || EMPTY_FORM.customText,
      customAccent: defaultPreset?.theme?.accent || EMPTY_FORM.customAccent,
      customAccentText: defaultPreset?.theme?.accentText || EMPTY_FORM.customAccentText,
      customFont: defaultPreset?.theme?.headingFont || EMPTY_FORM.customFont,
    });
    setActiveTab('add');
  };

  const startEdit = (site) => {
    const matchedPreset = presets.find(
      (p) => p.previewBg === site.previewBg && p.theme?.accent === site.theme?.accent
    );
    const items = site.collection?.items || [];
    setEditingId(site.id);
    setFormError('');
    setForm({
      name: site.name,
      categoryShort: site.categoryShort || 'BUSINESS',
      liveUrl: site.liveUrl || '',
      domain: site.domain,
      headlineLine1: site.previewLines?.[0] || '',
      headlineLine2: site.previewLines?.[1] || '',
      cardDescription: site.cardDescription,
      heroDescription: site.hero?.description || site.cardDescription,
      presetId: matchedPreset?.id || '__custom__',
      useCustomTheme: !matchedPreset,
      customPresetName: '',
      saveNewPreset: false,
      customBg: site.theme?.bg || '#0f1d2e',
      customSurface: site.theme?.surface || site.previewBg || '#192d44',
      customText: site.theme?.text || site.previewText || '#ffffff',
      customAccent: site.theme?.accent || '#48b5b0',
      customAccentText: site.theme?.accentText || '#0f1d2e',
      customFont: site.theme?.headingFont || FONT_OPTIONS[0].value,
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

    const customThemePayload = form.useCustomTheme
      ? {
          bg: form.customBg,
          surface: form.customSurface,
          text: form.customText,
          muted: form.customText,
          accent: form.customAccent,
          accentText: form.customAccentText,
          headingFont: form.customFont,
        }
      : undefined;

    let finalPresetId = form.presetId;
    let finalCustomTheme = customThemePayload;

    if (form.useCustomTheme && form.saveNewPreset && form.customPresetName.trim()) {
      const createdPreset = addPreset({
        label: form.customPresetName.trim(),
        ...customThemePayload,
      });
      finalPresetId = createdPreset.id;
      finalCustomTheme = undefined;
    }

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
        presetId: finalPresetId === '__custom__' ? presets[0]?.id : finalPresetId,
        customTheme: finalCustomTheme,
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
        presetId: finalPresetId === '__custom__' ? presets[0]?.id : finalPresetId,
        customTheme: finalCustomTheme,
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

  const startEditPreset = (preset) => {
    setEditingPresetId(preset.id);
    setPresetError('');
    setPresetForm({
      label: preset.label,
      bg: preset.theme?.bg || '#0f1d2e',
      surface: preset.theme?.surface || preset.previewBg || '#192d44',
      text: preset.theme?.text || preset.previewText || '#ffffff',
      muted: preset.theme?.muted || preset.previewText || '#cbd5e1',
      accent: preset.theme?.accent || '#48b5b0',
      accentText: preset.theme?.accentText || '#0f1d2e',
      headingFont: preset.theme?.headingFont || FONT_OPTIONS[0].value,
      btnRadius: preset.theme?.btnRadius || '7px',
      cardRadius: preset.theme?.cardRadius || '10px',
    });
  };

  const handleSavePreset = (e) => {
    e.preventDefault();
    if (!presetForm.label.trim()) {
      setPresetError('Please enter a Preset Name.');
      return;
    }
    setPresetError('');
    setLastRemoved(null);

    if (editingPresetId) {
      updatePreset(editingPresetId, presetForm);
      notify(`Updated theme preset "${presetForm.label.trim()}"`);
    } else {
      addPreset(presetForm);
      notify(`Added new theme preset "${presetForm.label.trim()}"`);
    }
    setEditingPresetId(null);
    setPresetForm(EMPTY_PRESET_FORM);
  };

  const baseSelectedPreset =
    presets.find((p) => p.id === form.presetId) || presets[0];

  const livePreviewBg = form.useCustomTheme
    ? form.customSurface
    : baseSelectedPreset?.previewBg || '#34261e';
  const livePreviewText = form.useCustomTheme
    ? form.customText
    : baseSelectedPreset?.previewText || '#fae4c4';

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
            <button
              type="button"
              className={`admin-stat-card admin-stat-card--btn ${
                activeTab === 'websites' ? 'is-active' : ''
              }`}
              onClick={() => setActiveTab('websites')}
            >
              <span className="admin-stat-label mono">PUBLISHED WEBSITES</span>
              <span className="admin-stat-val">{String(sites.length).padStart(2, '0')}</span>
            </button>
            <button
              type="button"
              className={`admin-stat-card admin-stat-card--btn ${
                activeTab === 'enquiries' ? 'is-active' : ''
              }`}
              onClick={() => setActiveTab('enquiries')}
            >
              <span className="admin-stat-label mono">CLIENT ENQUIRIES</span>
              <span className="admin-stat-val">{String(enquiries.length).padStart(2, '0')}</span>
            </button>
            <button
              type="button"
              className={`admin-stat-card admin-stat-card--btn ${
                activeTab === 'presets' ? 'is-active' : ''
              }`}
              onClick={() => setActiveTab('presets')}
            >
              <span className="admin-stat-label mono">THEME PRESETS · CUSTOMIZE</span>
              <span className="admin-stat-val">{String(presets.length).padStart(2, '0')}</span>
            </button>
          </div>

          {toast && (
            <div
              className="admin-toast"
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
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
                className={`pro-filter-btn ${activeTab === 'presets' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('presets')}
              >
                Theme Presets ({presets.length})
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

            {activeTab === 'presets' && (
              <button
                type="button"
                className="pro-btn-secondary"
                onClick={() => {
                  resetPresets();
                  setEditingPresetId(null);
                  setPresetForm(EMPTY_PRESET_FORM);
                  setLastRemoved(null);
                  notify('Restored default 6 theme presets');
                }}
              >
                <RotateCcw size={14} />
                <span>Restore Default Themes</span>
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
                      list="admin-category-suggestions"
                      className="pro-input"
                      placeholder="e.g. COFFEE ROASTERY or select/type new"
                      value={form.categoryShort}
                      onChange={(e) => setForm({ ...form, categoryShort: e.target.value })}
                      required
                    />
                    <datalist id="admin-category-suggestions">
                      {Array.from(
                        new Set([
                          ...BASE_CATEGORIES,
                          ...sites.map((s) => (s.categoryShort || '').toUpperCase()).filter(Boolean),
                        ])
                      ).map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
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
                        value={form.useCustomTheme ? '__custom__' : form.presetId}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '__custom__') {
                            setForm({
                              ...form,
                              presetId: '__custom__',
                              useCustomTheme: true,
                              saveNewPreset: true,
                            });
                          } else {
                            const picked = presets.find((p) => p.id === val);
                            setForm({
                              ...form,
                              presetId: val,
                              useCustomTheme: false,
                              customBg: picked?.theme?.bg || form.customBg,
                              customSurface: picked?.theme?.surface || form.customSurface,
                              customText: picked?.theme?.text || form.customText,
                              customAccent: picked?.theme?.accent || form.customAccent,
                              customAccentText: picked?.theme?.accentText || form.customAccentText,
                              customFont: picked?.theme?.headingFont || form.customFont,
                            });
                          }
                        }}
                      >
                        {presets.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                        <option value="__custom__">
                          + Customize / Add New Category Theme...
                        </option>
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
                  <div className="pro-field">
                    <div className="admin-theme-head">
                      <span className="pro-label">Theme Palette</span>
                      <button
                        type="button"
                        className="admin-inline-link mono"
                        onClick={() => setActiveTab('presets')}
                      >
                        Manage All Presets
                      </button>
                    </div>
                    <select
                      className="pro-input"
                      value={form.useCustomTheme ? '__custom__' : form.presetId}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__custom__') {
                          setForm({
                            ...form,
                            presetId: '__custom__',
                            useCustomTheme: true,
                            saveNewPreset: true,
                          });
                        } else {
                          const picked = presets.find((p) => p.id === val);
                          setForm({
                            ...form,
                            presetId: val,
                            useCustomTheme: false,
                            customBg: picked?.theme?.bg || form.customBg,
                            customSurface: picked?.theme?.surface || form.customSurface,
                            customText: picked?.theme?.text || form.customText,
                            customAccent: picked?.theme?.accent || form.customAccent,
                            customAccentText: picked?.theme?.accentText || form.customAccentText,
                            customFont: picked?.theme?.headingFont || form.customFont,
                          });
                        }
                      }}
                    >
                      {presets.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                      <option value="__custom__">
                        + Customize / Add New Category Theme...
                      </option>
                    </select>
                  </div>
                )}

                <div className="admin-custom-theme-box">
                  <label className="admin-toggle-row">
                    <input
                      type="checkbox"
                      checked={form.useCustomTheme}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          useCustomTheme: e.target.checked,
                          presetId: e.target.checked ? '__custom__' : (presets[0]?.id || 'espresso'),
                        })
                      }
                    />
                    <Palette size={15} />
                    <span>Customize colors &amp; add new category theme</span>
                  </label>

                  {form.useCustomTheme && (
                    <>
                      <div className="pro-form-row">
                        <label className="pro-field">
                          <span className="pro-label">New Theme / Category Name</span>
                          <input
                            type="text"
                            className="pro-input"
                            placeholder="e.g. Emerald Pulse (Gym)"
                            value={form.customPresetName}
                            onChange={(e) =>
                              setForm({ ...form, customPresetName: e.target.value })
                            }
                          />
                        </label>
                        <label className="admin-toggle-row" style={{ alignSelf: 'end', paddingBottom: '10px' }}>
                          <input
                            type="checkbox"
                            checked={form.saveNewPreset}
                            onChange={(e) =>
                              setForm({ ...form, saveNewPreset: e.target.checked })
                            }
                          />
                          <span>Save to Theme Palette dropdown</span>
                        </label>
                      </div>

                      <div className="admin-color-grid">
                      <label className="admin-color-field">
                        <span>Page Background</span>
                        <div>
                          <input
                            type="color"
                            value={form.customBg}
                            onChange={(e) =>
                              setForm({ ...form, customBg: e.target.value })
                            }
                          />
                          <code className="mono">{form.customBg}</code>
                        </div>
                      </label>

                      <label className="admin-color-field">
                        <span>Card Surface</span>
                        <div>
                          <input
                            type="color"
                            value={form.customSurface}
                            onChange={(e) =>
                              setForm({ ...form, customSurface: e.target.value })
                            }
                          />
                          <code className="mono">{form.customSurface}</code>
                        </div>
                      </label>

                      <label className="admin-color-field">
                        <span>Text Color</span>
                        <div>
                          <input
                            type="color"
                            value={form.customText}
                            onChange={(e) =>
                              setForm({ ...form, customText: e.target.value })
                            }
                          />
                          <code className="mono">{form.customText}</code>
                        </div>
                      </label>

                      <label className="admin-color-field">
                        <span>Button Accent</span>
                        <div>
                          <input
                            type="color"
                            value={form.customAccent}
                            onChange={(e) =>
                              setForm({ ...form, customAccent: e.target.value })
                            }
                          />
                          <code className="mono">{form.customAccent}</code>
                        </div>
                      </label>

                      <label className="admin-color-field">
                        <span>Button Text</span>
                        <div>
                          <input
                            type="color"
                            value={form.customAccentText}
                            onChange={(e) =>
                              setForm({ ...form, customAccentText: e.target.value })
                            }
                          />
                          <code className="mono">{form.customAccentText}</code>
                        </div>
                      </label>

                      <label className="pro-field">
                        <span className="pro-label">Heading Font</span>
                        <select
                          className="pro-input"
                          value={form.customFont}
                          onChange={(e) =>
                            setForm({ ...form, customFont: e.target.value })
                          }
                        >
                          {FONT_OPTIONS.map((f) => (
                            <option key={f.value} value={f.value}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    </>
                  )}
                </div>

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
                    style={{ backgroundColor: livePreviewBg }}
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
                        style={{ color: livePreviewText }}
                      >
                        <span className="pro-preview-brand">{form.name || 'Your Website'}</span>
                        <p
                          className="pro-preview-headline"
                          style={{
                            fontFamily: form.useCustomTheme
                              ? form.customFont
                              : baseSelectedPreset?.theme?.headingFont,
                          }}
                        >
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

          {activeTab === 'presets' && (
            <section className="admin-presets-layout">
              <div className="admin-presets-list-wrap">
                <div className="admin-presets-grid">
                  {presets.map((preset) => (
                    <article key={preset.id} className="admin-preset-card">
                      <div
                        className="admin-preset-banner"
                        style={{
                          backgroundColor: preset.theme?.bg || preset.previewBg,
                          color: preset.theme?.text || preset.previewText,
                        }}
                      >
                        <div className="admin-preset-swatches">
                          <span style={{ backgroundColor: preset.theme?.bg }} title="Background" />
                          <span style={{ backgroundColor: preset.theme?.surface }} title="Surface" />
                          <span style={{ backgroundColor: preset.theme?.accent }} title="Accent" />
                        </div>
                        <p
                          className="admin-preset-sample"
                          style={{ fontFamily: preset.theme?.headingFont }}
                        >
                          Design Studio
                        </p>
                        <span
                          className="admin-preset-sample-btn"
                          style={{
                            backgroundColor: preset.theme?.accent,
                            color: preset.theme?.accentText,
                            borderRadius: preset.theme?.btnRadius || '6px',
                          }}
                        >
                          Explore ↗
                        </span>
                      </div>

                      <div className="admin-preset-body">
                        <strong>{preset.label}</strong>
                        <span className="mono admin-preset-meta">
                          {preset.theme?.bg} · {preset.theme?.accent}
                        </span>
                        <div className="admin-card-actions">
                          <button
                            type="button"
                            className="pro-btn-secondary admin-btn-sm"
                            onClick={() => startEditPreset(preset)}
                          >
                            <Pencil size={13} />
                            <span>Customize</span>
                          </button>
                          {presets.length > 1 && (
                            <button
                              type="button"
                              className="admin-danger-soft admin-btn-sm"
                              onClick={() => {
                                removePreset(preset.id);
                                if (editingPresetId === preset.id) {
                                  setEditingPresetId(null);
                                  setPresetForm(EMPTY_PRESET_FORM);
                                }
                                notify(`Removed theme preset "${preset.label}"`);
                              }}
                            >
                              <Trash2 size={13} />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <form className="pro-form-card" onSubmit={handleSavePreset} noValidate>
                <h2 className="admin-form-heading">
                  {editingPresetId ? 'Customize Theme Preset' : 'Create New Theme Preset'}
                </h2>
                {presetError && (
                  <div className="admin-danger-soft" style={{ padding: '10px 14px' }}>
                    {presetError}
                  </div>
                )}

                <div
                  className="admin-preset-banner admin-preset-banner--preview"
                  style={{
                    backgroundColor: presetForm.bg,
                    color: presetForm.text,
                    borderRadius: presetForm.cardRadius,
                  }}
                >
                  <div
                    className="admin-preset-surface-pill"
                    style={{
                      backgroundColor: presetForm.surface,
                      color: presetForm.muted,
                    }}
                  >
                    LIVE THEME PREVIEW
                  </div>
                  <p
                    className="admin-preset-sample"
                    style={{ fontFamily: presetForm.headingFont, fontSize: '24px' }}
                  >
                    {presetForm.label || 'Your Custom Brand'}
                  </p>
                  <span
                    className="admin-preset-sample-btn"
                    style={{
                      backgroundColor: presetForm.accent,
                      color: presetForm.accentText,
                      borderRadius: presetForm.btnRadius,
                    }}
                  >
                    Primary Button ↗
                  </span>
                </div>

                <label className="pro-field">
                  <span className="pro-label">Preset Name *</span>
                  <input
                    type="text"
                    className="pro-input"
                    placeholder="e.g. Midnight Emerald (Luxury)"
                    value={presetForm.label}
                    onChange={(e) =>
                      setPresetForm({ ...presetForm, label: e.target.value })
                    }
                  />
                </label>

                <div className="admin-color-grid">
                  <label className="admin-color-field">
                    <span>Background</span>
                    <div>
                      <input
                        type="color"
                        value={presetForm.bg}
                        onChange={(e) =>
                          setPresetForm({ ...presetForm, bg: e.target.value })
                        }
                      />
                      <code className="mono">{presetForm.bg}</code>
                    </div>
                  </label>

                  <label className="admin-color-field">
                    <span>Card Surface</span>
                    <div>
                      <input
                        type="color"
                        value={presetForm.surface}
                        onChange={(e) =>
                          setPresetForm({ ...presetForm, surface: e.target.value })
                        }
                      />
                      <code className="mono">{presetForm.surface}</code>
                    </div>
                  </label>

                  <label className="admin-color-field">
                    <span>Heading Text</span>
                    <div>
                      <input
                        type="color"
                        value={presetForm.text}
                        onChange={(e) =>
                          setPresetForm({ ...presetForm, text: e.target.value })
                        }
                      />
                      <code className="mono">{presetForm.text}</code>
                    </div>
                  </label>

                  <label className="admin-color-field">
                    <span>Body Muted</span>
                    <div>
                      <input
                        type="color"
                        value={presetForm.muted}
                        onChange={(e) =>
                          setPresetForm({ ...presetForm, muted: e.target.value })
                        }
                      />
                      <code className="mono">{presetForm.muted}</code>
                    </div>
                  </label>

                  <label className="admin-color-field">
                    <span>Button Accent</span>
                    <div>
                      <input
                        type="color"
                        value={presetForm.accent}
                        onChange={(e) =>
                          setPresetForm({ ...presetForm, accent: e.target.value })
                        }
                      />
                      <code className="mono">{presetForm.accent}</code>
                    </div>
                  </label>

                  <label className="admin-color-field">
                    <span>Button Text</span>
                    <div>
                      <input
                        type="color"
                        value={presetForm.accentText}
                        onChange={(e) =>
                          setPresetForm({ ...presetForm, accentText: e.target.value })
                        }
                      />
                      <code className="mono">{presetForm.accentText}</code>
                    </div>
                  </label>
                </div>

                <div className="pro-form-row">
                  <label className="pro-field">
                    <span className="pro-label">Heading Font</span>
                    <select
                      className="pro-input"
                      value={presetForm.headingFont}
                      onChange={(e) =>
                        setPresetForm({ ...presetForm, headingFont: e.target.value })
                      }
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="pro-field">
                    <span className="pro-label">Corner Style</span>
                    <select
                      className="pro-input"
                      value={`${presetForm.btnRadius}|${presetForm.cardRadius}`}
                      onChange={(e) => {
                        const [btnRadius, cardRadius] = e.target.value.split('|');
                        setPresetForm({ ...presetForm, btnRadius, cardRadius });
                      }}
                    >
                      {RADIUS_OPTIONS.map((r) => (
                        <option key={r.label} value={`${r.btn}|${r.card}`}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="admin-header-actions">
                  <button type="submit" className="pro-btn-primary">
                    {editingPresetId ? 'Save Preset Changes' : '+ Add Theme Preset'}
                  </button>
                  {editingPresetId && (
                    <button
                      type="button"
                      className="pro-btn-secondary"
                      onClick={() => {
                        setEditingPresetId(null);
                        setPresetForm(EMPTY_PRESET_FORM);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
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
