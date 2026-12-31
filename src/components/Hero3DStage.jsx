import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Lock,
} from 'lucide-react';
import { getRedirectUrl } from '../context/SitesContext';

const ROTATION_INTERVAL_MS = 4000;
const EMBED_WIDTH = 1280;
const EMBED_HEIGHT = 800;

const SHOWCASE_ORDER = [
  { id: 'ember-and-salt', subtitle: 'Restaurant Website' },
  { id: 'forma-supply', subtitle: 'Clothing Store' },
  { id: 'daily-basket', subtitle: 'Supermarket' },
  { id: 'soft-hour', subtitle: 'Beauty Salon' },
  { id: 'stillwell-homes', subtitle: 'Real Estate' },
  { id: 'circuit-house', subtitle: 'Electronics Store' },
];

export default function Hero3DStage({ sites, onOpenDemo }) {
  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const iframeRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState('next');
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [manualTick, setManualTick] = useState(0);
  const [resumeTick, setResumeTick] = useState(0);

  const [scale, setScale] = useState(0.5);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeBlocked, setIframeBlocked] = useState(false);

  // Maintain canonical order (1–6) and automatically include any custom websites added via Admin
  const orderedSites = useMemo(() => {
    const byId = new Map(sites.map((s) => [s.id, s]));
    const knownIds = new Set(SHOWCASE_ORDER.map((e) => e.id));

    const mappedDefaults = SHOWCASE_ORDER.map((entry) => {
      const site = byId.get(entry.id);
      return site ? { ...site, showcaseSubtitle: entry.subtitle } : null;
    }).filter(Boolean);

    const customSites = sites
      .filter((site) => !knownIds.has(site.id))
      .map((site) => ({
        ...site,
        showcaseSubtitle: site.categoryShort || 'Website',
      }));

    return [...mappedDefaults, ...customSites];
  }, [sites]);

  const total = orderedSites.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const activeSite = orderedSites[safeIndex];

  const isAutoPaused = isUserPaused || isHoveredOrFocused;

  // Measure container width so the 1280x800 live demo scales crisply at any breakpoint
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / EMBED_WIDTH);
      }
    };

    updateScale();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateScale);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Reset per-slide load state on preview change & detect if iframe embedding is blocked
  useEffect(() => {
    if (!activeSite) return;
    if (getRedirectUrl(activeSite)) {
      setIframeLoaded(false);
      setIframeBlocked(false);
      return;
    }
    setIframeLoaded(false);
    setIframeBlocked(false);

    const guardTimer = setTimeout(() => {
      try {
        const frame = iframeRef.current;
        const doc = frame?.contentDocument;
        if (!doc || !doc.body || doc.body.children.length === 0) {
          setIframeBlocked(true);
        }
      } catch {
        setIframeBlocked(true);
      }
    }, 3200);

    return () => clearTimeout(guardTimer);
  }, [activeSite?.id]);

  // Automatic 4-second rotation (loops smoothly from #6 back to #1)
  useEffect(() => {
    if (total <= 1 || isAutoPaused) return;
    const timer = setInterval(() => {
      setDirection('next');
      setActiveIndex((prev) => (prev + 1) % total);
    }, ROTATION_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [total, isAutoPaused, manualTick]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setDirection('prev');
    setActiveIndex((prev) => (prev - 1 + total) % total);
    setManualTick((t) => t + 1);
  }, [total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setDirection('next');
    setActiveIndex((prev) => (prev + 1) % total);
    setManualTick((t) => t + 1);
  }, [total]);

  const goToIndex = useCallback(
    (idx) => {
      if (idx === safeIndex || total <= 1) return;
      setDirection(idx > safeIndex ? 'next' : 'prev');
      setActiveIndex(idx);
      setManualTick((t) => t + 1);
    },
    [safeIndex, total]
  );

  const handleIframeLoad = () => {
    try {
      const doc = iframeRef.current?.contentDocument;
      if (doc) {
        if (doc.documentElement) {
          doc.documentElement.style.overflow = 'hidden';
        }
        if (doc.body) {
          doc.body.style.overflow = 'hidden';
        }
        requestAnimationFrame(() => setIframeLoaded(true));
        return;
      }
    } catch {
      setIframeBlocked(true);
      return;
    }
    requestAnimationFrame(() => setIframeLoaded(true));
  };

  if (!activeSite) return null;

  const basePath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const externalUrl = getRedirectUrl(activeSite);
  const demoHref = `${basePath}#/demo/${activeSite.id}`;
  const showImagePreview = Boolean(externalUrl) || iframeBlocked;

  return (
    <div
      ref={stageRef}
      className="rotator-shell"
      onMouseEnter={() => setIsHoveredOrFocused(true)}
      onMouseLeave={() => {
        setIsHoveredOrFocused(false);
        setResumeTick((t) => t + 1);
      }}
      onFocusCapture={() => setIsHoveredOrFocused(true)}
      onBlurCapture={(e) => {
        if (stageRef.current && !stageRef.current.contains(e.relatedTarget)) {
          setIsHoveredOrFocused(false);
          setResumeTick((t) => t + 1);
        }
      }}
      aria-roledescription="carousel"
      aria-label="Live website demo showcase"
    >
      {/* Large Browser Frame */}
      <div className="rotator-window">
        {/* Browser Chrome */}
        <div className="rotator-chrome">
          <div className="rotator-chrome-left">
            <div className="rotator-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="rotator-project-meta">
              <span className="rotator-counter mono">
                {String(safeIndex + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
              <strong className="rotator-project-name">{activeSite.name}</strong>
              {activeSite.showcaseSubtitle && (
                <span className="rotator-project-type">
                  {activeSite.showcaseSubtitle}
                </span>
              )}
            </div>
          </div>

          <div className="rotator-address mono" aria-hidden="true">
            <Lock size={11} />
            <span>{activeSite.domain}</span>
          </div>

          <button
            type="button"
            className="rotator-open-btn"
            onClick={() => onOpenDemo(activeSite.id)}
          >
            <span>Open Demo</span>
            <ArrowUpRight size={14} />
          </button>
        </div>

        {/* Single Active Website Preview Viewport */}
        <div
          ref={viewportRef}
          className="rotator-viewport"
          style={{ backgroundColor: activeSite.theme?.bg || activeSite.previewBg }}
          onClick={() => onOpenDemo(activeSite.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenDemo(activeSite.id);
            }
          }}
          aria-label={`Open ${activeSite.name} full interactive website`}
        >
          <div
            key={activeSite.id}
            className={`rotator-slide ${
              direction === 'prev' ? 'rotator-slide--prev' : 'rotator-slide--next'
            }`}
          >
            {!showImagePreview ? (
              <iframe
                ref={iframeRef}
                title={`${activeSite.name} live website preview`}
                src={demoHref}
                className={`rotator-iframe ${iframeLoaded ? 'is-ready' : ''}`}
                style={{
                  width: `${EMBED_WIDTH}px`,
                  height: `${EMBED_HEIGHT}px`,
                  transform: `scale(${scale})`,
                }}
                tabIndex={-1}
                loading="eager"
                onLoad={handleIframeLoad}
                onError={() => setIframeBlocked(true)}
              />
            ) : (
              <img
                src={activeSite.hero?.image || activeSite.previewImg}
                alt={`${activeSite.name} website preview`}
                className="rotator-fallback-img"
              />
            )}
          </div>
        </div>

        {/* Subtle Progress Track synced cleanly to 4s rotation */}
        <div className="rotator-progress-track" aria-hidden="true">
          <div
            key={`${activeSite.id}-${manualTick}-${resumeTick}`}
            className={`rotator-progress-bar ${isAutoPaused ? 'is-paused' : ''}`}
          />
        </div>

        {/* Minimal Navigation Controls Footer */}
        <div className="rotator-controls">
          <div className="rotator-arrows">
            <button
              type="button"
              className="rotator-icon-btn"
              onClick={goPrev}
              aria-label="Previous website preview"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="rotator-icon-btn"
              onClick={goNext}
              aria-label="Next website preview"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              className={`rotator-icon-btn ${isUserPaused ? 'is-active' : ''}`}
              onClick={() => setIsUserPaused((p) => !p)}
              aria-label={isUserPaused ? 'Play automatic rotation' : 'Pause automatic rotation'}
              aria-pressed={isUserPaused}
            >
              {isUserPaused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </div>

          <div
            className="rotator-indicators"
            role="tablist"
            aria-label="Select website preview"
          >
            {orderedSites.map((site, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={site.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${site.name}`}
                  title={site.name}
                  className={`rotator-dot-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => goToIndex(idx)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
