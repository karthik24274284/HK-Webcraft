import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { DEMOS } from '../data/demos';
import seedStore from '../data/seedStore.json';

const SitesContext = createContext(null);

const SITES_STORAGE_KEY = 'fw_sites_v1';
const ENQUIRIES_STORAGE_KEY = 'fw_enquiries_v1';
const PRESETS_STORAGE_KEY = 'fw_presets_v1';
const SYNC_CHANNEL_NAME = 'hk_webcraft_sync_v1';
const STORE_API_URL = '/api/store';

export const THEME_PRESETS = [
  {
    id: 'espresso',
    label: 'Warm Espresso (Restaurant)',
    previewBg: '#34261e',
    previewText: '#fae4c4',
    theme: {
      bg: '#231813',
      surface: '#36251c',
      text: '#fff3dd',
      muted: '#d4bb9d',
      accent: '#f1b57f',
      accentText: '#26180f',
      headingFont: "'Playfair Display', Georgia, serif",
      headingTracking: '-2.5px',
      brandTracking: '-0.5px',
      brandSize: '27px',
      heroTitleSize: '68px',
      btnRadius: '3px',
      cardRadius: '7px',
      heroImageRadius: '6px',
      heroImageHeight: '442px',
      heroCopyWidth: '492px',
      heroGap: '43px',
    },
  },
  {
    id: 'stone',
    label: 'Warm Stone (Clothing)',
    previewBg: '#e1d7c8',
    previewText: '#292821',
    theme: {
      bg: '#f1ede4',
      surface: '#e4dbcd',
      text: '#27251f',
      muted: '#5d574c',
      accent: '#343b2e',
      accentText: '#ffffff',
      headingFont: "'Inter', sans-serif",
      headingTracking: '-3.7px',
      brandTracking: '-0.5px',
      brandSize: '24px',
      heroTitleSize: '68px',
      btnRadius: '7px',
      cardRadius: '7px',
      heroImageRadius: '6px',
      heroImageHeight: '442px',
      heroCopyWidth: '470px',
      heroGap: '43px',
    },
  },
  {
    id: 'mint',
    label: 'Fresh Mint (Grocery)',
    previewBg: '#dcf0dc',
    previewText: '#163d2d',
    theme: {
      bg: '#f1f8ef',
      surface: '#e1f0dc',
      text: '#153c2c',
      muted: '#3d5e4d',
      accent: '#186443',
      accentText: '#ffffff',
      headingFont: "'Inter', sans-serif",
      headingTracking: '-3.7px',
      brandTracking: '-0.5px',
      brandSize: '24px',
      heroTitleSize: '68px',
      btnRadius: '7px',
      cardRadius: '14px',
      heroImageRadius: '25px',
      heroImageHeight: '372px',
      heroCopyWidth: '492px',
      heroGap: '28px',
    },
  },
  {
    id: 'blush',
    label: 'Soft Blush (Beauty Salon)',
    previewBg: '#f2dde2',
    previewText: '#4b2638',
    theme: {
      bg: '#fcf0ef',
      surface: '#f3dfe4',
      text: '#492637',
      muted: '#71505f',
      accent: '#783b56',
      accentText: '#ffffff',
      headingFont: "'Playfair Display', Georgia, serif",
      headingTracking: '-2.5px',
      brandTracking: '-0.5px',
      brandSize: '27px',
      heroTitleSize: '68px',
      btnRadius: '3px',
      cardRadius: '7px',
      heroImageRadius: '100px',
      heroImageHeight: '442px',
      heroCopyWidth: '492px',
      heroGap: '43px',
    },
  },
  {
    id: 'sage',
    label: 'Sage Villa (Real Estate)',
    previewBg: '#dedacf',
    previewText: '#253933',
    theme: {
      bg: '#f4f2ea',
      surface: '#e5e6da',
      text: '#28382f',
      muted: '#525f54',
      accent: '#2e4a3a',
      accentText: '#ffffff',
      headingFont: "'Playfair Display', Georgia, serif",
      headingTracking: '-2.5px',
      brandTracking: '-0.5px',
      brandSize: '27px',
      heroTitleSize: '64px',
      btnRadius: '3px',
      cardRadius: '7px',
      heroImageRadius: '6px',
      heroImageHeight: '442px',
      heroCopyWidth: '470px',
      heroGap: '43px',
    },
  },
  {
    id: 'cobalt',
    label: 'Cobalt Tech (Electronics)',
    previewBg: '#132555',
    previewText: '#eaf0ff',
    theme: {
      bg: '#eef2fc',
      surface: '#dae4fa',
      text: '#17254b',
      muted: '#485778',
      accent: '#204fdc',
      accentText: '#ffffff',
      headingFont: "'Inter', sans-serif",
      headingTracking: '-3.7px',
      brandTracking: '-0.5px',
      brandSize: '24px',
      heroTitleSize: '68px',
      btnRadius: '7px',
      cardRadius: '7px',
      heroImageRadius: '16px',
      heroImageHeight: '442px',
      heroCopyWidth: '492px',
      heroGap: '43px',
    },
  },
];

export function normalizeExternalUrl(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, '')}`;
}

export function getRedirectUrl(site) {
  if (!site) return null;
  if (site.liveUrl && site.liveUrl.trim()) {
    return normalizeExternalUrl(site.liveUrl);
  }
  const dom = (site.domain || '').trim();
  if (!dom) return null;
  if (/^https?:\/\//i.test(dom) || /^www\./i.test(dom)) {
    return normalizeExternalUrl(dom);
  }
  if (
    !dom.endsWith('.demo') &&
    /^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(dom)
  ) {
    return normalizeExternalUrl(dom);
  }
  return null;
}

export function extractDomainLabel(rawUrl, fallbackSlug) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return `${fallbackSlug}.demo`;
  try {
    const parsed = new URL(normalizeExternalUrl(trimmed));
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return trimmed.replace(/^https?:\/\//i, '').split('/')[0] || `${fallbackSlug}.demo`;
  }
}

function hydrateSite(site) {
  const baseDemo = DEMOS.find((d) => d.id === site.id);
  const demoType = site.collection?.type || 'commerce';
  const hydrated = { ...site };

  if (site.bookingModal) {
    hydrated.bookingModal = {
      ...site.bookingModal,
      confirmMessage:
        typeof site.bookingModal.confirmMessage === 'function'
          ? site.bookingModal.confirmMessage
          : baseDemo?.bookingModal?.confirmMessage ||
            ((slot, item) =>
              `${item ? item.title : site.name} · ${slot}. This is a demo: no booking was sent.`),
    };
  } else if (demoType === 'menu' || demoType === 'salon') {
    hydrated.bookingModal = baseDemo?.bookingModal;
  }

  if (site.realEstateModal) {
    hydrated.realEstateModal = {
      ...site.realEstateModal,
      previewMessage:
        typeof site.realEstateModal.previewMessage === 'function'
          ? site.realEstateModal.previewMessage
          : baseDemo?.realEstateModal?.previewMessage ||
            ((item) =>
              `You selected ${item.title}. This is a demo, so no enquiry was sent.`),
    };
  } else if (demoType === 'realestate') {
    hydrated.realEstateModal = baseDemo?.realEstateModal;
  }

  return hydrated;
}

function renumberSites(list) {
  return list.map((site, idx) => {
    const hydrated = hydrateSite(site);
    const num = String(idx + 1).padStart(2, '0');
    const catName =
      hydrated.categoryShort ||
      hydrated.category?.split('/').slice(1).join('/').trim() ||
      'BUSINESS';
    return {
      ...hydrated,
      num,
      category: `${num} / ${catName.toUpperCase()}`,
      demoLabel: `${num} / ${catName.toUpperCase()} DEMO`,
      categoryShort: catName.toUpperCase(),
    };
  });
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function loadInitialSites() {
  const parsed = loadJSON(SITES_STORAGE_KEY, null);
  if (Array.isArray(parsed)) return renumberSites(parsed);
  if (Array.isArray(seedStore?.sites) && seedStore.sites.length > 0) {
    return renumberSites(seedStore.sites);
  }
  return renumberSites(DEMOS);
}

function loadInitialPresets() {
  const parsed = loadJSON(PRESETS_STORAGE_KEY, null);
  if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  return THEME_PRESETS;
}

export function buildThemePresetObject(input, basePreset = THEME_PRESETS[0]) {
  const bg = input.bg || basePreset.theme.bg;
  const surface = input.surface || bg;
  const text = input.text || basePreset.theme.text;
  const muted = input.muted || text;
  const accent = input.accent || basePreset.theme.accent;
  const accentText = input.accentText || basePreset.theme.accentText;
  const headingFont = input.headingFont || basePreset.theme.headingFont;
  const isSerif = headingFont.toLowerCase().includes('serif');

  return {
    id: input.id,
    label: input.label?.trim() || 'Custom Theme',
    isCustom: input.isCustom !== false,
    previewBg: surface,
    previewText: text,
    theme: {
      ...basePreset.theme,
      bg,
      surface,
      text,
      muted,
      accent,
      accentText,
      headingFont,
      headingTracking: isSerif ? '-2.2px' : '-3px',
      btnRadius: input.btnRadius || basePreset.theme.btnRadius,
      cardRadius: input.cardRadius || basePreset.theme.cardRadius,
    },
  };
}

export function SitesProvider({ children }) {
  const [sites, setSites] = useState(loadInitialSites);
  const [enquiries, setEnquiries] = useState(() => loadJSON(ENQUIRIES_STORAGE_KEY, []));
  const [presets, setPresets] = useState(loadInitialPresets);
  const mutatingRef = useRef(false);
  const lastUpdatedAtRef = useRef(0);
  const hasApiServerRef = useRef(true);

  const persistAll = (nextSites, nextEnquiries, nextPresets) => {
    if (nextSites !== undefined) {
      try {
        localStorage.setItem(SITES_STORAGE_KEY, JSON.stringify(nextSites));
      } catch {
        // Ignore quota errors
      }
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
          channel.postMessage({ type: 'sites', payload: nextSites });
          channel.close();
        }
      } catch {
        // ignore
      }
    }

    if (nextEnquiries !== undefined) {
      try {
        localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(nextEnquiries));
      } catch {
        // Ignore quota errors
      }
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
          channel.postMessage({ type: 'enquiries', payload: nextEnquiries });
          channel.close();
        }
      } catch {
        // ignore
      }
    }

    if (nextPresets !== undefined) {
      try {
        localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(nextPresets));
      } catch {
        // Ignore quota errors
      }
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
          channel.postMessage({ type: 'presets', payload: nextPresets });
          channel.close();
        }
      } catch {
        // ignore
      }
    }

    const body = {};
    if (nextSites !== undefined) body.sites = nextSites;
    if (nextEnquiries !== undefined) body.enquiries = nextEnquiries;
    if (nextPresets !== undefined) body.presets = nextPresets;

    if (!hasApiServerRef.current) return;

    fetch(STORE_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        return res.ok && ct.includes('application/json') ? res.json() : null;
      })
      .then((data) => {
        if (data?.updatedAt) {
          lastUpdatedAtRef.current = data.updatedAt;
        }
      })
      .catch(() => {
        // Safe fallback to localStorage if static host without API
      });
  };

  useEffect(() => {
    const syncFromServerAndStorage = async () => {
      if (mutatingRef.current || !hasApiServerRef.current) return;
      try {
        const res = await fetch(STORE_API_URL, { cache: 'no-store' });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          hasApiServerRef.current = false;
        } else {
          const data = await res.json();
          if (mutatingRef.current) return;

          // If server store has never been written yet, migrate any existing local edits up to the server
          if (data.sites === null) {
            const localSaved = loadJSON(SITES_STORAGE_KEY, null);
            if (Array.isArray(localSaved) && localSaved.length > 0) {
              const hydratedLocal = renumberSites(localSaved);
              persistAll(hydratedLocal, undefined);
            }
          }

          if (data.updatedAt && data.updatedAt === lastUpdatedAtRef.current) {
            return;
          }
          if (data.updatedAt) {
            lastUpdatedAtRef.current = data.updatedAt;
          }

          if (Array.isArray(data.sites)) {
            const hydrated = renumberSites(data.sites);
            setSites(hydrated);
            try {
              localStorage.setItem(SITES_STORAGE_KEY, JSON.stringify(hydrated));
            } catch {
              // ignore
            }
          }
          if (Array.isArray(data.enquiries)) {
            setEnquiries(data.enquiries);
            try {
              localStorage.setItem(
                ENQUIRIES_STORAGE_KEY,
                JSON.stringify(data.enquiries)
              );
            } catch {
              // ignore
            }
          }
          if (Array.isArray(data.presets) && data.presets.length > 0) {
            setPresets(data.presets);
            try {
              localStorage.setItem(
                PRESETS_STORAGE_KEY,
                JSON.stringify(data.presets)
              );
            } catch {
              // ignore
            }
          }
          return;
        }
      } catch {
        // fallback to localStorage
      }

      const parsedSites = loadJSON(SITES_STORAGE_KEY, null);
      if (Array.isArray(parsedSites)) setSites(renumberSites(parsedSites));
      const parsedEnquiries = loadJSON(ENQUIRIES_STORAGE_KEY, null);
      if (Array.isArray(parsedEnquiries)) setEnquiries(parsedEnquiries);
      const parsedPresets = loadJSON(PRESETS_STORAGE_KEY, null);
      if (Array.isArray(parsedPresets) && parsedPresets.length > 0) {
        setPresets(parsedPresets);
      }
    };

    syncFromServerAndStorage();

    const onStorage = (e) => {
      if (e.key === SITES_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setSites(renumberSites(parsed));
        } catch {
          // ignore
        }
      }
      if (e.key === ENQUIRIES_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setEnquiries(parsed);
        } catch {
          // ignore
        }
      }
      if (e.key === PRESETS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed) && parsed.length > 0) setPresets(parsed);
        } catch {
          // ignore
        }
      }
    };

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        channel.onmessage = (event) => {
          const msg = event.data;
          if (!msg) return;
          if (msg.type === 'sites' && Array.isArray(msg.payload)) {
            setSites(renumberSites(msg.payload));
          }
          if (msg.type === 'enquiries' && Array.isArray(msg.payload)) {
            setEnquiries(msg.payload);
          }
          if (msg.type === 'presets' && Array.isArray(msg.payload) && msg.payload.length > 0) {
            setPresets(msg.payload);
          }
        };
      }
    } catch {
      // ignore
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncFromServerAndStorage();
      }
    };

    const pollInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncFromServerAndStorage();
      }
    }, 1500);

    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', syncFromServerAndStorage);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(pollInterval);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', syncFromServerAndStorage);
      document.removeEventListener('visibilitychange', onVisibility);
      if (channel) channel.close();
    };
  }, []);

  const buildItems = (uniqueId, categoryShort, demoType, rawItems, fallbackImg) =>
    (rawItems && rawItems.length > 0
      ? rawItems
      : [
          { title: 'Signature Offering', price: '₹1,490', description: 'Crafted for everyday customers.' },
          { title: 'Featured Selection', price: '₹2,290', description: 'Popular choice with clear details.' },
          { title: 'Essential Package', price: '₹990', description: 'Simple, transparent and ready to book.' },
        ]
    ).map((item, idx) => ({
      id: `${uniqueId}-item-${idx + 1}`,
      eyebrow: demoType === 'menu' ? `${String(idx + 1).padStart(2, '0')}  /  MENU` : item.price,
      title: item.title,
      description: item.description,
      price: item.price,
      meta: `${categoryShort}  /  Featured`,
      qtyMeta: `Qty 1 · ${item.title}`,
      duration: '45 min',
      subtitle: `${item.title} / ${item.price} · 45 min`,
      location: 'Hyderabad',
      fullDescription: item.description,
      image: item.image || fallbackImg,
      addLabel: 'Add to bag ↗',
    }));

  const addSite = (input) => {
    mutatingRef.current = true;
    const basePreset =
      presets.find((p) => p.id === input.presetId) || presets[0] || THEME_PRESETS[0];
    const resolvedPreset = input.customTheme
      ? buildThemePresetObject(input.customTheme, basePreset)
      : basePreset;
    const slugBase =
      input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `site-${Date.now()}`;
    const uniqueId = sites.some((s) => s.id === slugBase) ? `${slugBase}-${Date.now()}` : slugBase;
    const brandUpper = input.name.toUpperCase();
    const fallbackImg = input.image || DEMOS[0].previewImg;
    const demoType = input.demoType || 'commerce';
    const items = buildItems(uniqueId, input.categoryShort, demoType, input.items, fallbackImg);
    const liveUrl = normalizeExternalUrl(input.liveUrl);
    const displayDomain =
      input.domain?.trim() || extractDomainLabel(liveUrl, slugBase);

    const fallbackDesc =
      input.cardDescription?.trim() ||
      input.heroDescription?.trim() ||
      'Custom website built by HK Webcraft.';

    const newSite = {
      id: uniqueId,
      categoryShort: (input.categoryShort || 'BUSINESS').toUpperCase(),
      category: `00 / ${(input.categoryShort || 'BUSINESS').toUpperCase()}`,
      demoLabel: `00 / ${(input.categoryShort || 'BUSINESS').toUpperCase()} DEMO`,
      name: input.name.trim(),
      domain: displayDomain,
      liveUrl,
      cardDescription: fallbackDesc,
      previewLines: [
        input.headlineLine1?.trim() || input.name.trim(),
        input.headlineLine2?.trim() || 'Built to grow.',
      ],
      previewBg: resolvedPreset.previewBg,
      previewText: resolvedPreset.previewText,
      previewImg: fallbackImg,
      theme: resolvedPreset.theme,
      nav: {
        collectionLabel:
          demoType === 'salon'
            ? 'Services'
            : demoType === 'realestate'
              ? 'Properties'
              : demoType === 'menu'
                ? 'Menu'
                : 'Collection',
        utilityLabel:
          demoType === 'salon'
            ? 'Book now'
            : demoType === 'realestate'
              ? 'Enquire'
              : demoType === 'menu'
                ? 'Book table'
                : 'Shopping bag',
        utilityAction:
          demoType === 'salon'
            ? 'open-featured-service'
            : demoType === 'realestate'
              ? 'open-enquire'
              : demoType === 'menu'
                ? 'open-booking'
                : 'open-bag',
      },
      hero: {
        eyebrow: input.heroEyebrow?.trim() || `${input.categoryShort.toUpperCase()}  /  FEATURED`,
        titleLines: [
          input.headlineLine1?.trim() || input.name.trim(),
          input.headlineLine2?.trim() || 'Built to grow.',
        ],
        description: input.heroDescription?.trim() || fallbackDesc,
        primaryCta:
          demoType === 'menu' || demoType === 'salon'
            ? 'Book now'
            : demoType === 'realestate'
              ? 'Browse listings'
              : 'Explore collection',
        primaryAction:
          demoType === 'menu'
            ? 'open-booking'
            : demoType === 'salon'
              ? 'open-featured-service'
              : 'scroll-collection',
        secondaryCta:
          demoType === 'menu' || demoType === 'salon' ? 'Explore options' : 'View featured',
        secondaryAction:
          demoType === 'menu' || demoType === 'salon' ? 'scroll-collection' : 'open-featured',
        image: fallbackImg,
        imageAlt: `${input.name} website preview`,
      },
      collection: {
        heading: input.collectionHeading?.trim() || 'Featured offerings',
        subheading: `${input.categoryShort} · Interactive demo`,
        type: demoType,
        actionLabel: demoType === 'salon' ? 'Choose service ↗' : 'View details ↗',
        items,
      },
      bookingModal:
        demoType === 'menu' || demoType === 'salon'
          ? {
              eyebrow: `${brandUpper} / BOOKING`,
              confirmEyebrow: `${brandUpper} / DEMO PREVIEW`,
              title: demoType === 'salon' ? 'Pick a time' : 'Book a slot',
              subtitle: `${input.name} / Reservation`,
              prompt: 'Choose a sample time to preview confirmation.',
              slots: ['Fri · 5:00 PM', 'Sat · 11:30 AM'],
              confirmTitle: demoType === 'salon' ? 'Appointment preview' : 'Reservation preview',
              confirmMessage: (slot, item) =>
                `${item ? item.title : input.name} · ${slot}. This is a demo: no booking was sent.`,
            }
          : undefined,
      commerceModal:
        demoType === 'commerce'
          ? {
              brandUpper,
              detailsEyebrow: `${brandUpper} / DETAILS`,
              bagEyebrow: `${brandUpper} / DEMO CHECKOUT`,
              orderEyebrow: `${brandUpper} / ORDER PREVIEW`,
              bagTitle: 'Shopping bag',
              emptyTitle: 'Your bag is empty',
              emptySubtitle: 'Open an item and add it to try a single-item checkout.',
              continueLabel: 'Continue browsing',
            }
          : undefined,
      realEstateModal:
        demoType === 'realestate'
          ? {
              enquireEyebrow: `${brandUpper} / ENQUIRY`,
              enquireTitle: 'Ask about a listing',
              enquireBody: 'Explore a listing to send a sample enquiry.',
              enquireButton: 'Browse listings',
              detailsEyebrow: `${brandUpper} / LISTING DETAILS`,
              previewEyebrow: `${brandUpper} / DEMO PREVIEW`,
              previewTitle: 'Enquiry preview',
              previewMessage: (item) =>
                `You selected ${item.title}. This is a demo, so no enquiry was sent.`,
            }
          : undefined,
      footerLabel: `${input.name.trim()}  /  CONCEPT WEBSITE`,
    };

    const next = renumberSites([...sites, newSite]);
    setSites(next);
    persistAll(next, undefined);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
    return newSite;
  };

  const updateSite = (siteId, patch) => {
    mutatingRef.current = true;
    const next = renumberSites(
      sites.map((site) => {
        if (site.id !== siteId) return site;
        const basePreset = patch.presetId
          ? presets.find((p) => p.id === patch.presetId) || null
          : null;
        const preset = patch.customTheme
          ? buildThemePresetObject(patch.customTheme, basePreset || presets[0] || THEME_PRESETS[0])
          : basePreset;
        const nextCat = patch.categoryShort
          ? patch.categoryShort.toUpperCase()
          : site.categoryShort;
        const nextImg = patch.image ?? site.previewImg;
        const nextLiveUrl =
          patch.liveUrl !== undefined ? normalizeExternalUrl(patch.liveUrl) : site.liveUrl || '';
        const nextDomain =
          patch.domain !== undefined
            ? patch.domain || extractDomainLabel(nextLiveUrl, site.id)
            : nextLiveUrl
              ? extractDomainLabel(nextLiveUrl, site.id)
              : site.domain;

        const updatedItems = patch.items
          ? site.collection.items.map((existing, idx) => {
              const edited = patch.items[idx];
              if (!edited) return existing;
              return {
                ...existing,
                title: edited.title ?? existing.title,
                price: edited.price ?? existing.price,
                description: edited.description ?? existing.description,
                fullDescription: edited.description ?? existing.fullDescription,
                eyebrow:
                  site.collection.type === 'menu'
                    ? `${String(idx + 1).padStart(2, '0')}  /  MENU`
                    : site.collection.type === 'commerce' ||
                        site.collection.type === 'salon' ||
                        site.collection.type === 'realestate'
                      ? edited.price ?? existing.eyebrow
                      : existing.eyebrow,
                qtyMeta: `Qty 1 · ${edited.title ?? existing.title}`,
                subtitle: `${edited.title ?? existing.title} / ${edited.price ?? existing.price} · ${existing.duration || '45 min'}`,
              };
            })
          : site.collection.items;

        return {
          ...site,
          name: patch.name ?? site.name,
          domain: nextDomain,
          liveUrl: nextLiveUrl,
          categoryShort: nextCat,
          cardDescription: patch.cardDescription ?? site.cardDescription,
          previewLines:
            patch.headlineLine1 || patch.headlineLine2
              ? [
                  patch.headlineLine1 ?? site.previewLines[0],
                  patch.headlineLine2 ?? site.previewLines[1],
                ]
              : site.previewLines,
          previewImg: nextImg,
          previewBg: preset ? preset.previewBg : site.previewBg,
          previewText: preset ? preset.previewText : site.previewText,
          theme: preset ? preset.theme : site.theme,
          hero: {
            ...site.hero,
            titleLines:
              patch.headlineLine1 || patch.headlineLine2
                ? [
                    patch.headlineLine1 ?? site.hero.titleLines[0],
                    patch.headlineLine2 ?? site.hero.titleLines[1],
                  ]
                : site.hero.titleLines,
            description: patch.heroDescription ?? patch.cardDescription ?? site.hero.description,
            image: nextImg,
          },
          collection: {
            ...site.collection,
            items: updatedItems,
          },
          footerLabel: patch.name ? `${patch.name}  /  CONCEPT WEBSITE` : site.footerLabel,
        };
      })
    );

    setSites(next);
    persistAll(next, undefined);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
  };

  const removeSite = (siteId) => {
    mutatingRef.current = true;
    const next = renumberSites(sites.filter((site) => site.id !== siteId));
    setSites(next);
    persistAll(next, undefined);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
  };

  const restoreSite = (siteObj) => {
    mutatingRef.current = true;
    if (sites.some((s) => s.id === siteObj.id)) {
      mutatingRef.current = false;
      return;
    }
    const next = renumberSites([...sites, siteObj]);
    setSites(next);
    persistAll(next, undefined);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
  };

  const resetDefaults = () => {
    mutatingRef.current = true;
    const next = renumberSites(DEMOS);
    setSites(next);
    persistAll(next, undefined);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
  };

  const addEnquiry = (payload) => {
    const entry = {
      id: `enq-${Date.now()}`,
      ...payload,
      createdAt: new Date().toLocaleString(),
    };
    const next = [entry, ...enquiries];
    setEnquiries(next);
    persistAll(undefined, next);
    return entry;
  };

  const removeEnquiry = (id) => {
    const next = enquiries.filter((e) => e.id !== id);
    setEnquiries(next);
    persistAll(undefined, next, undefined);
  };

  const addPreset = (input) => {
    mutatingRef.current = true;
    const slugBase =
      (input.label || 'custom-theme')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `preset-${Date.now()}`;
    const id = presets.some((p) => p.id === slugBase)
      ? `${slugBase}-${Date.now()}`
      : slugBase;
    const created = buildThemePresetObject({ ...input, id, isCustom: true });
    const next = [...presets, created];
    setPresets(next);
    persistAll(undefined, undefined, next);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
    return created;
  };

  const updatePreset = (presetId, input) => {
    mutatingRef.current = true;
    const next = presets.map((p) =>
      p.id === presetId
        ? buildThemePresetObject(
            { ...input, id: presetId, isCustom: p.isCustom !== false },
            p
          )
        : p
    );
    setPresets(next);
    persistAll(undefined, undefined, next);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
  };

  const removePreset = (presetId) => {
    if (presets.length <= 1) return;
    mutatingRef.current = true;
    const next = presets.filter((p) => p.id !== presetId);
    setPresets(next);
    persistAll(undefined, undefined, next);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
  };

  const resetPresets = () => {
    mutatingRef.current = true;
    setPresets(THEME_PRESETS);
    persistAll(undefined, undefined, THEME_PRESETS);
    setTimeout(() => {
      mutatingRef.current = false;
    }, 300);
  };

  return (
    <SitesContext.Provider
      value={{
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
      }}
    >
      {children}
    </SitesContext.Provider>
  );
}

export function useSites() {
  const ctx = useContext(SitesContext);
  if (!ctx) throw new Error('useSites must be used inside SitesProvider');
  return ctx;
}
