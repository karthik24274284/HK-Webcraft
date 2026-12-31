import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ShoppingBag,
  Calendar,
  Images,
  MessageSquare,
} from 'lucide-react';
import DemoModal from './DemoModal';
import { DemoLogoMark } from './BrandLogos';

export default function DemoPage({ demo, onBack }) {
  const [modalState, setModalState] = useState(null);
  const [bagItem, setBagItem] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setModalState(null);
    setBagItem(null);
  }, [demo.id]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalState(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAction = (action) => {
    switch (action) {
      case 'scroll-collection':
        scrollToId('demo-collection');
        break;
      case 'scroll-gallery':
        scrollToId('demo-gallery');
        break;
      case 'open-booking':
        setModalState({ type: 'booking-slots', item: null });
        break;
      case 'open-featured-service':
        setModalState({ type: 'booking-slots', item: demo.collection.items[0] });
        break;
      case 'open-featured':
        if (demo.collection.type === 'realestate') {
          setModalState({ type: 'listing-detail', item: demo.collection.items[0] });
        } else {
          setModalState({ type: 'product-detail', item: demo.collection.items[0] });
        }
        break;
      case 'open-bag':
        if (bagItem) {
          setModalState({ type: 'bag-filled', item: bagItem });
        } else {
          setModalState({ type: 'bag-empty' });
        }
        break;
      case 'open-enquire':
        setModalState({ type: 'realestate-enquire' });
        break;
      default:
        break;
    }
  };

  const handleItemClick = (item) => {
    if (demo.collection.type === 'commerce') {
      setModalState({ type: 'product-detail', item });
    } else if (demo.collection.type === 'salon') {
      setModalState({ type: 'booking-slots', item });
    } else if (demo.collection.type === 'realestate') {
      setModalState({ type: 'listing-detail', item });
    }
  };

  const getUtilityIcon = () => {
    if (demo.nav.utilityAction === 'open-bag') return <ShoppingBag size={14} />;
    if (demo.nav.utilityAction === 'scroll-gallery') return <Images size={14} />;
    if (demo.nav.utilityAction === 'open-enquire') return <MessageSquare size={14} />;
    return <Calendar size={14} />;
  };

  const stripTrailingArrow = (str) => str.replace(/\s*↗\s*$/, '');

  const cssVars = {
    '--demo-bg': demo.theme.bg,
    '--demo-surface': demo.theme.surface,
    '--demo-text': demo.theme.text,
    '--demo-muted': demo.theme.muted,
    '--demo-accent': demo.theme.accent,
    '--demo-accent-text': demo.theme.accentText,
    '--demo-heading-font': demo.theme.headingFont,
    '--demo-heading-tracking': demo.theme.headingTracking,
    '--demo-brand-tracking': demo.theme.brandTracking,
    '--demo-brand-size': demo.theme.brandSize,
    '--demo-hero-title-size': demo.theme.heroTitleSize,
    '--demo-btn-radius': demo.theme.btnRadius,
    '--demo-card-radius': demo.theme.cardRadius,
    '--demo-hero-img-radius': demo.theme.heroImageRadius,
    '--demo-hero-img-height': demo.theme.heroImageHeight,
    '--demo-hero-copy-width': demo.theme.heroCopyWidth,
    '--demo-hero-gap': demo.theme.heroGap,
  };

  return (
    <div className="demo-page" style={cssVars}>
      {/* Navigation */}
      <header>
        <div className="demo-utility-bar">
          <div className="demo-utility-inner">
            <button type="button" className="demo-back-link btn-icon" onClick={onBack}>
              <ArrowLeft size={14} />
              <span>HK Webcraft portfolio</span>
            </button>
            <span className="demo-tag mono">{demo.demoLabel}</span>
          </div>
        </div>

        <nav className="demo-nav-inner" aria-label={`${demo.name} navigation`}>
          <span className="demo-brand demo-brand--logo">
            <DemoLogoMark id={demo.id} color={demo.theme.text} size={22} />
            <span>{demo.name}</span>
          </span>
          <div className="demo-nav-actions">
            <button
              type="button"
              className="demo-btn-surface"
              onClick={() => handleAction('scroll-collection')}
            >
              {demo.nav.collectionLabel}
            </button>
            <button
              type="button"
              className="demo-btn-accent btn-icon"
              onClick={() => handleAction(demo.nav.utilityAction)}
            >
              {getUtilityIcon()}
              <span>
                {demo.nav.utilityLabel}
                {bagItem && demo.nav.utilityAction === 'open-bag' ? ' (1)' : ''}
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section>
        <div className="demo-hero-inner">
          <div className="demo-hero-copy hero-entrance">
            <p className="demo-hero-eyebrow mono">{demo.hero.eyebrow}</p>
            <h1 className="demo-hero-title">
              {demo.hero.titleLines[0]}
              <br />
              {demo.hero.titleLines[1]}
            </h1>
            <p className="demo-hero-desc">{demo.hero.description}</p>
            <div className="demo-hero-actions">
              <button
                type="button"
                className="demo-btn-accent btn-icon"
                onClick={() => handleAction(demo.hero.primaryAction)}
              >
                <span>{demo.hero.primaryCta}</span>
                <ArrowUpRight size={14} className="icon-shift-tr" />
              </button>
              <button
                type="button"
                className="demo-btn-surface"
                onClick={() => handleAction(demo.hero.secondaryAction)}
              >
                {demo.hero.secondaryCta}
              </button>
            </div>
          </div>

          <div className="demo-hero-image-wrap demo-hero-image-wrap--3d">
            <img
              src={demo.hero.image}
              alt={demo.hero.imageAlt}
              className="demo-hero-image"
            />
          </div>
        </div>
      </section>

      {/* Collection & Optional Gallery */}
      <section id="demo-collection">
        <div className="demo-collection-inner">
          <div className="demo-collection-head">
            <h2 className="demo-collection-title">{demo.collection.heading}</h2>
            <p className="demo-collection-sub mono">{demo.collection.subheading}</p>
          </div>

          <div className="demo-cards-grid">
            {demo.collection.items.map((item) => (
              <article key={item.id} className="demo-item-card demo-item-card--elevate">
                <p className="demo-item-eyebrow mono">{item.eyebrow}</p>
                <h3 className="demo-item-title">{item.title}</h3>
                <p className="demo-item-desc">{item.description}</p>
                {demo.collection.type === 'menu' ? (
                  <p className="demo-item-price">{item.price}</p>
                ) : (
                  <button
                    type="button"
                    className="demo-btn-accent btn-icon"
                    onClick={() => handleItemClick(item)}
                  >
                    <span>{stripTrailingArrow(demo.collection.actionLabel)}</span>
                    <ArrowUpRight size={14} className="icon-shift-tr" />
                  </button>
                )}
              </article>
            ))}
          </div>

          {demo.gallery && (
            <div className="demo-gallery-section" id="demo-gallery">
              <h3 className="demo-gallery-title">{demo.gallery.title}</h3>
              <div className="demo-gallery-grid">
                {demo.gallery.photos.map((photo) => (
                  <img
                    key={photo.alt}
                    src={photo.src}
                    alt={photo.alt}
                    className="demo-gallery-photo"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="demo-footer">
        <div className="demo-footer-inner">
          <span className="demo-footer-label mono">{demo.footerLabel}</span>
          <button type="button" className="demo-footer-back btn-icon" onClick={onBack}>
            <ArrowLeft size={14} />
            <span>Return to portfolio</span>
          </button>
        </div>
      </footer>

      <DemoModal
        demo={demo}
        modalState={modalState}
        onClose={() => setModalState(null)}
        onSelectSlot={(slot, item) =>
          setModalState({ type: 'booking-confirm', slot, item })
        }
        onAddToBag={(item) => {
          setBagItem(item);
          setModalState({ type: 'bag-filled', item });
        }}
        onBackToItem={(item) => setModalState({ type: 'product-detail', item })}
        onPlaceOrder={() => {
          setBagItem(null);
          setModalState({ type: 'order-complete' });
        }}
        onRequestViewing={(item) => setModalState({ type: 'listing-confirm', item })}
        onBrowseListings={() => {
          setModalState(null);
          scrollToId('demo-collection');
        }}
      />
    </div>
  );
}
