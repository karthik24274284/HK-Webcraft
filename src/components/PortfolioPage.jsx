import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Globe,
  ShoppingBag,
  Utensils,
  Layers,
  Cpu,
  MessageCircle,
  Mail,
  Send,
  X,
  Menu,
  CheckCircle2,
} from 'lucide-react';
import { SERVICES } from '../data/demos';
import { useSites, getRedirectUrl } from '../context/SitesContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { HKLogoMark, DemoLogoMark } from './BrandLogos';
import Hero3DStage from './Hero3DStage';
import ProcessAndFaqSection from './ProcessAndFaqSection';

const SERVICE_ICONS = [Globe, ShoppingBag, Utensils, Layers, Cpu];

const DEFAULT_CATEGORY_SET = new Set([
  'RESTAURANT',
  'CLOTHING STORE',
  'SUPERMARKET',
  'BEAUTY SALON',
  'REAL ESTATE',
  'ELECTRONICS STORE',
]);

function formatCategoryLabel(raw) {
  return raw
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

const SCOPE_OPTIONS = [
  'Business Website',
  'E-Commerce Store',
  'Restaurant / Booking',
  'Portfolio Website',
  'Custom Web App',
];

function getProjectVariant(idx, total, isFiltered) {
  if (isFiltered) {
    if (total === 1) return 'ed-work-card--hero-split';
    if (total === 3 && idx === 0) return 'ed-work-card--hero-split';
    return 'ed-work-card--half';
  }
  const slot = idx % 6;
  if (slot === 0) return 'ed-work-card--hero-split';
  if (slot === 1) return 'ed-work-card--wide';
  if (slot === 2) return 'ed-work-card--narrow';
  if (slot === 3) return 'ed-work-card--narrow';
  if (slot === 4) return 'ed-work-card--wide';
  return 'ed-work-card--hero-split ed-work-card--contrast';
}

export default function PortfolioPage({ onOpenDemo }) {
  const { sites, addEnquiry } = useSites();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [overlay, setOverlay] = useState(null);
  const [selectedScope, setSelectedScope] = useState('Business Website');
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    business: '',
  });

  const projectFilters = useMemo(() => {
    const base = [
      { id: 'all', label: 'All Projects' },
      { id: 'commerce', label: 'E-Commerce' },
      { id: 'booking', label: 'Hospitality & Salon' },
      { id: 'realestate', label: 'Real Estate' },
    ];
    const seen = new Set();
    sites.forEach((site) => {
      const cat = (site.categoryShort || '').trim().toUpperCase();
      if (cat && !DEFAULT_CATEGORY_SET.has(cat) && !seen.has(cat)) {
        seen.add(cat);
        base.push({ id: `cat:${cat}`, label: formatCategoryLabel(cat) });
      }
    });
    return base;
  }, [sites]);

  const filteredSites = useMemo(() => {
    if (activeFilter === 'all') return sites;
    if (activeFilter.startsWith('cat:')) {
      const targetCat = activeFilter.slice(4);
      return sites.filter(
        (site) => (site.categoryShort || '').trim().toUpperCase() === targetCat
      );
    }
    return sites.filter((site) => {
      const type = site.collection?.type;
      if (activeFilter === 'commerce') return type === 'commerce';
      if (activeFilter === 'booking') return type === 'menu' || type === 'salon';
      if (activeFilter === 'realestate') return type === 'realestate';
      return true;
    });
  }, [sites, activeFilter]);

  useScrollReveal([sites.map((s) => s.id).join(','), activeFilter]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOverlay(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDiscussService = (scope) => {
    if (scope) setSelectedScope(scope);
    scrollToSection('contact');
  };

  const handleEnquirySubmit = (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.business.trim()) {
      return;
    }
    addEnquiry({
      name: formState.name.trim(),
      email: formState.email.trim(),
      business: `[${selectedScope}] ${formState.business.trim()}`,
    });
    setFormState({ name: '', email: '', business: '' });
    setSubmittedNotice(true);
    setOverlay('enquiry');
  };

  const overlayContent = {
    whatsapp: {
      title: 'WhatsApp Consultation',
      body: 'A direct WhatsApp business number will be linked here prior to live deployment.',
    },
    email: {
      title: 'Studio Email',
      body: 'A dedicated HK Webcraft studio email address will be connected before launch.',
    },
    enquiry: {
      title: 'Enquiry Saved (Preview)',
      body: `Your ${selectedScope.toLowerCase()} brief has been recorded locally for preview. No external message was transmitted.`,
    },
  };

  const activeModal = overlay ? overlayContent[overlay] : null;
  const isFiltered = activeFilter !== 'all';

  return (
    <div className="pro-page" id="top">
      {/* Studio Navigation Bar (#48B5B0) */}
      <header className={`pro-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="ed-container">
          <nav className="pro-nav" aria-label="Main navigation">
            <a
              href="#top"
              className="pro-brand"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="pro-brand-mark" aria-hidden="true">
                <HKLogoMark size={18} />
              </span>
              <span className="pro-brand-name">HK Webcraft</span>
            </a>

            <div className="pro-nav-links">
              <button
                type="button"
                className="pro-nav-link"
                onClick={() => scrollToSection('our-work')}
              >
                Work
              </button>
              <button
                type="button"
                className="pro-nav-link"
                onClick={() => scrollToSection('services')}
              >
                Services
              </button>
              <button
                type="button"
                className="pro-nav-link"
                onClick={() => scrollToSection('process')}
              >
                Process
              </button>
              <button
                type="button"
                className="pro-nav-link"
                onClick={() => scrollToSection('studio')}
              >
                Studio
              </button>
              <button
                type="button"
                className="pro-nav-link"
                onClick={() => scrollToSection('faq')}
              >
                FAQ
              </button>
            </div>

            <div className="pro-nav-right">
              <button
                type="button"
                className="pro-btn-primary pro-nav-cta"
                onClick={() => scrollToSection('contact')}
              >
                <span>Start a Project</span>
                <ArrowUpRight size={15} />
              </button>

              <button
                type="button"
                className="ed-mobile-toggle"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </nav>

          {mobileMenuOpen && (
            <div className="ed-mobile-drawer">
              <button type="button" onClick={() => scrollToSection('our-work')}>
                Work
              </button>
              <button type="button" onClick={() => scrollToSection('services')}>
                Services
              </button>
              <button type="button" onClick={() => scrollToSection('process')}>
                Process
              </button>
              <button type="button" onClick={() => scrollToSection('studio')}>
                Studio
              </button>
              <button type="button" onClick={() => scrollToSection('faq')}>
                FAQ
              </button>
              <button
                type="button"
                className="ed-mobile-cta"
                onClick={() => scrollToSection('contact')}
              >
                Start a Project <ArrowUpRight size={15} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Editorial Asymmetric Hero */}
      <section className="ed-hero">
        <div className="ed-container">
          <div className="ed-hero-grid">
            <div className="ed-hero-copy hero-entrance">
              <p className="ed-hero-kicker mono">
                HK WEBCRAFT · DIGITAL DESIGN &amp; WEB ENGINEERING STUDIO
              </p>

              <h1 className="ed-hero-title">
                Thoughtful websites crafted for businesses ready to{' '}
                <span className="ed-serif-em">stand apart.</span>
              </h1>

              <p className="ed-hero-subtitle">
                We design and engineer distinctive, responsive websites for
                restaurants, retail labels, salons, grocers, and property firms.
                Test any of our six interactive industry concepts below.
              </p>

              <div className="ed-hero-actions">
                <button
                  type="button"
                  className="pro-btn-primary pro-btn-lg"
                  onClick={() => scrollToSection('our-work')}
                >
                  <span>Explore Selected Work</span>
                  <ArrowDown size={16} />
                </button>
                <button
                  type="button"
                  className="pro-btn-secondary pro-btn-lg"
                  onClick={() => scrollToSection('contact')}
                >
                  <span>Start a Project</span>
                  <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="ed-hero-index" aria-label="Featured industry demos">
                <span className="ed-hero-index-label mono">CONCEPT DEMOS</span>
                <div className="ed-hero-index-items">
                  {sites.map((site) => (
                    <button
                      key={site.id}
                      type="button"
                      className="ed-hero-index-link"
                      onClick={() => onOpenDemo(site.id)}
                    >
                      <span className="mono">{site.num}</span>
                      <span>{site.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="ed-hero-showcase hero-entrance">
              <Hero3DStage sites={sites} onOpenDemo={onOpenDemo} />
            </div>
          </div>
        </div>
      </section>

      {/* 01 / OUR WORK — Editorial Asymmetric Project Grid */}
      <section className="ed-section ed-section--paper" id="our-work">
        <div className="ed-container">
          <div className="ed-section-head reveal-up" data-reveal>
            <div>
              <p className="ed-kicker mono">01 / SELECTED WORK</p>
              <h2 className="ed-title">
                {sites.length === 6 ? 'Six Industries.' : `${sites.length} Websites.`}{' '}
                <span className="ed-serif-em">Distinct digital identities.</span>
              </h2>
            </div>
            <p className="ed-lead">
              Each concept below has its own typography, palette, imagery, and live
              interactive workflows—ready to inspect directly in your browser.
            </p>
          </div>

          <div className="ed-filter-bar" role="tablist" aria-label="Filter projects by industry">
            {projectFilters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.id}
                className={`pro-filter-btn ${activeFilter === filter.id ? 'is-active' : ''}`}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="ed-work-grid">
            {filteredSites.length === 0 ? (
              <div className="ed-work-empty">
                <p>No websites match this filter right now.</p>
              </div>
            ) : (
              filteredSites.map((demo, idx) => {
              const variantClass = getProjectVariant(idx, filteredSites.length, isFiltered);
              const isHeroSplit = variantClass.includes('ed-work-card--hero-split');
              const isContrast = variantClass.includes('ed-work-card--contrast');

              return (
                <article
                  key={demo.id}
                  data-reveal
                  className={`ed-work-card ${variantClass} reveal-up`}
                  style={{ transitionDelay: `${Math.min(idx * 55, 250)}ms` }}
                >
                  {/* Large Website Viewport Preview */}
                  <div
                    className="ed-work-visual"
                    style={{ backgroundColor: demo.previewBg }}
                    onClick={() => onOpenDemo(demo.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenDemo(demo.id);
                      }
                    }}
                    aria-label={`Open ${demo.name} live demo`}
                  >
                    <div className="ed-work-chrome mono">
                      <span className="ed-work-dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="ed-work-domain">
                        {getRedirectUrl(demo) || demo.domain}
                      </span>
                      <span className="ed-work-badge">
                        {getRedirectUrl(demo) ? 'LIVE SITE' : 'LIVE CONCEPT'}
                      </span>
                    </div>

                    <div
                      className="ed-work-screen"
                      style={{
                        backgroundColor: demo.theme?.bg || demo.previewBg,
                        color: demo.theme?.text || demo.previewText,
                      }}
                    >
                      <div className="ed-work-screen-top">
                        <span className="ed-work-screen-brand">
                          <DemoLogoMark
                            id={demo.id}
                            color={demo.theme?.text || demo.previewText}
                            size={14}
                          />
                          <span style={{ fontFamily: demo.theme?.headingFont }}>
                            {demo.name}
                          </span>
                        </span>
                        <span
                          className="ed-work-screen-btn"
                          style={{
                            backgroundColor: demo.theme?.accent,
                            color: demo.theme?.accentText,
                          }}
                        >
                          {demo.nav?.utilityLabel || 'Explore'}
                        </span>
                      </div>

                      <div className="ed-work-screen-body">
                        <div className="ed-work-screen-copy">
                          <span
                            className="ed-work-screen-tag mono"
                            style={{ color: demo.theme?.muted }}
                          >
                            {demo.hero?.eyebrow || demo.category}
                          </span>
                          <p
                            className="ed-work-screen-headline"
                            style={{ fontFamily: demo.theme?.headingFont }}
                          >
                            {demo.previewLines?.[0]}
                            <br />
                            {demo.previewLines?.[1]}
                          </p>
                        </div>

                        <div className="ed-work-screen-photo-wrap">
                          <img
                            src={demo.previewImg}
                            alt={demo.hero?.imageAlt || demo.name}
                            className="ed-work-screen-img"
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Editorial Project Details */}
                  <div className="ed-work-info">
                    <div className="ed-work-info-top">
                      <span className="ed-work-cat mono">{demo.category}</span>
                      <div className="ed-work-swatches" aria-hidden="true">
                        <span style={{ backgroundColor: demo.theme?.bg }} />
                        <span style={{ backgroundColor: demo.theme?.surface }} />
                        <span style={{ backgroundColor: demo.theme?.accent }} />
                      </div>
                    </div>

                    <div className="ed-work-heading">
                      <span
                        className={`ed-work-logo-box ${
                          isContrast ? 'ed-work-logo-box--dark' : ''
                        }`}
                      >
                        <DemoLogoMark
                          id={demo.id}
                          color={isContrast ? '#48B5B0' : '#2E8B87'}
                          size={18}
                        />
                      </span>
                      <h3>{demo.name}</h3>
                    </div>

                    <p className="ed-work-desc">
                      {isHeroSplit
                        ? `${demo.cardDescription} ${demo.hero?.description || ''}`
                        : demo.cardDescription}
                    </p>

                    <div className="ed-work-footer">
                      <span className="ed-work-features mono">
                        {demo.nav?.collectionLabel} · {demo.nav?.utilityLabel}
                      </span>

                      <button
                        type="button"
                        className={`ed-work-cta ${isContrast ? 'ed-work-cta--light' : ''}`}
                        onClick={() => onOpenDemo(demo.id)}
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
            )}
          </div>
        </div>
      </section>

      {/* 02 / SERVICES — Editorial Asymmetric Capabilities */}
      <section className="ed-section ed-section--white" id="services">
        <div className="ed-container">
          <div className="ed-services-layout">
            <aside className="ed-services-aside reveal-up" data-reveal>
              <p className="ed-kicker mono">02 / SERVICES</p>
              <h2 className="ed-title">
                What We <span className="ed-serif-em">Build</span>
              </h2>
              <p className="ed-lead">
                Every website is designed around clarity, distinct visual tone, and
                clean front-end execution across all devices.
              </p>
              <button
                type="button"
                className="pro-btn-primary"
                onClick={() => scrollToSection('contact')}
              >
                <span>Start a Project</span>
                <ArrowUpRight size={15} />
              </button>
            </aside>

            <div className="ed-services-list">
              {SERVICES.map((service, idx) => {
                const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                return (
                  <div
                    key={service.num}
                    className="ed-service-row reveal-up"
                    data-reveal
                    style={{ transitionDelay: `${idx * 45}ms` }}
                  >
                    <div className="ed-service-head">
                      <div className="ed-service-id">
                        <span className="ed-service-icon">
                          <Icon size={18} />
                        </span>
                        <span className="ed-service-num mono">{service.num}</span>
                      </div>

                      <div className="ed-service-body">
                        <h3>{service.name}</h3>
                        <p>{service.summary}</p>
                        <div className="ed-service-bottom">
                          <div className="ed-service-tags">
                            {service.tags.map((tag) => (
                              <span key={tag} className="ed-service-tag mono">
                                {tag}
                              </span>
                            ))}
                          </div>
                          <button
                            type="button"
                            className="ed-service-link"
                            onClick={() => handleDiscussService(service.scope)}
                          >
                            <span>Discuss scope</span>
                            <ArrowUpRight size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 03 / PROCESS, 04 / STUDIO STANDARDS & 05 / FAQ */}
      <ProcessAndFaqSection
        onExploreWork={() => scrollToSection('our-work')}
        onStartProject={() => scrollToSection('contact')}
      />

      {/* 06 / CONTACT — Clean Editorial Enquiry Experience */}
      <section className="ed-section ed-section--paper ed-contact-section" id="contact">
        <div className="ed-container">
          <div className="ed-contact-layout">
            <div className="ed-contact-left reveal-up" data-reveal>
              <p className="ed-kicker mono">06 / PROJECT ENQUIRY</p>
              <h2 className="ed-title">
                Let’s shape your <span className="ed-serif-em">next website.</span>
              </h2>
              <p className="ed-contact-lead">
                Tell us about your business, the type of site you have in mind, and
                what matters most to your customers. We’ll respond with a clear
                recommended scope.
              </p>

              <div className="ed-contact-channels">
                <button
                  type="button"
                  className="ed-channel-btn"
                  onClick={() => setOverlay('whatsapp')}
                >
                  <MessageCircle size={17} />
                  <div>
                    <strong>WhatsApp</strong>
                    <span>Quick project conversation</span>
                  </div>
                  <ArrowUpRight size={15} className="ed-channel-arrow" />
                </button>

                <a
                  href="mailto:hkwebcraft.app@gmail.com?subject=Project%20Enquiry%20-%20HK%20Webcraft"
                  className="ed-channel-btn"
                >
                  <Mail size={17} />
                  <div>
                    <strong>Direct Email</strong>
                    <span>hkwebcraft.app@gmail.com</span>
                  </div>
                  <ArrowUpRight size={15} className="ed-channel-arrow" />
                </a>
              </div>

              <p className="ed-contact-note">
                Email enquiries go directly to hkwebcraft.app@gmail.com. WhatsApp
                link will be connected soon.
              </p>
            </div>

            <form
              className="ed-form-panel reveal-up"
              data-reveal
              onSubmit={handleEnquirySubmit}
            >
              <div className="ed-form-top">
                <h3>Start a brief</h3>
                <span className="mono">HK WEBCRAFT</span>
              </div>

              {submittedNotice && (
                <div className="ed-form-success" role="status">
                  <CheckCircle2 size={16} />
                  <span>
                    Enquiry recorded in preview mode. Feel free to submit another brief.
                  </span>
                </div>
              )}

              <div className="ed-field">
                <span className="ed-label">What are we building?</span>
                <div className="ed-chip-group" role="group" aria-label="Project type">
                  {SCOPE_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`ed-chip ${selectedScope === opt ? 'is-selected' : ''}`}
                      onClick={() => setSelectedScope(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ed-form-row">
                <label className="ed-field">
                  <span className="ed-label">Your name</span>
                  <input
                    type="text"
                    className="ed-input"
                    placeholder="Full name"
                    value={formState.name}
                    onChange={(e) => {
                      setSubmittedNotice(false);
                      setFormState({ ...formState, name: e.target.value });
                    }}
                    required
                  />
                </label>

                <label className="ed-field">
                  <span className="ed-label">Email address</span>
                  <input
                    type="email"
                    className="ed-input"
                    placeholder="name@company.com"
                    value={formState.email}
                    onChange={(e) => {
                      setSubmittedNotice(false);
                      setFormState({ ...formState, email: e.target.value });
                    }}
                    required
                  />
                </label>
              </div>

              <label className="ed-field">
                <span className="ed-label">Project details</span>
                <textarea
                  rows={4}
                  className="ed-input ed-textarea"
                  placeholder="Share your business type, key pages needed, or which demo style inspired you..."
                  value={formState.business}
                  onChange={(e) => {
                    setSubmittedNotice(false);
                    setFormState({ ...formState, business: e.target.value });
                  }}
                  required
                />
              </label>

              <div className="ed-form-actions">
                <button type="submit" className="pro-btn-primary pro-btn-lg ed-form-submit">
                  <Send size={15} />
                  <span>Send Project Enquiry</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="ed-footer">
        <div className="ed-container">
          <div className="ed-footer-top">
            <div className="ed-footer-brand">
              <div className="pro-brand">
                <span className="pro-brand-mark pro-brand-mark--sm" aria-hidden="true">
                  <HKLogoMark size={14} />
                </span>
                <span className="ed-footer-name">HK Webcraft</span>
              </div>
              <p className="ed-footer-tagline">
                Editorial web design and front-end engineering studio building tailored
                digital storefronts and brand websites.
              </p>
            </div>

            <div className="ed-footer-cols">
              <div className="ed-footer-col">
                <span className="ed-footer-heading mono">NAVIGATION</span>
                <button type="button" onClick={() => scrollToSection('our-work')}>
                  Selected Work
                </button>
                <button type="button" onClick={() => scrollToSection('services')}>
                  Services
                </button>
                <button type="button" onClick={() => scrollToSection('process')}>
                  Process
                </button>
                <button type="button" onClick={() => scrollToSection('contact')}>
                  Contact
                </button>
              </div>

              <div className="ed-footer-col">
                <span className="ed-footer-heading mono">CONCEPT DEMOS</span>
                {sites.map((site) => (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => onOpenDemo(site.id)}
                  >
                    {site.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ed-footer-bottom">
            <span className="ed-footer-copy mono">
              HK WEBCRAFT STUDIO · ALL SHOWCASE PROJECTS ARE INTERACTIVE DEMOS
            </span>
            <button
              type="button"
              className="pro-footer-top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <span>Back to top</span>
              <ArrowUp size={14} />
            </button>
          </div>
        </div>
      </footer>

      {/* Contact / Preview Modal */}
      {activeModal && (
        <div
          className="modal-backdrop"
          onClick={() => setOverlay(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-overlay-title"
        >
          <div
            className="modal-card modal-card--portfolio"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <span className="modal-eyebrow mono">HK WEBCRAFT / STUDIO</span>
              <button
                type="button"
                className="modal-icon-close"
                onClick={() => setOverlay(null)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <h3 id="portfolio-overlay-title" className="modal-title">
              {activeModal.title}
            </h3>
            <p className="modal-body">{activeModal.body}</p>
            <button
              type="button"
              className="pro-btn-primary"
              onClick={() => setOverlay(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
