import React, { useState } from 'react';
import {
  Compass,
  PenTool,
  Code2,
  Rocket,
  ChevronDown,
  ArrowUpRight,
  Check,
  Layout,
  Smartphone,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import { STRENGTHS } from '../data/demos';

const PROCESS_STEPS = [
  {
    num: '01',
    phase: 'PHASE 01 · ARCHITECTURE',
    title: 'Discovery & Structure',
    icon: Compass,
    summary:
      'Every engagement starts by mapping your business positioning, primary customer actions, and content hierarchy so visitors immediately understand what you offer.',
    deliverables: [
      'Audience & industry positioning',
      'Information architecture & sitemap',
      'Primary conversion & enquiry paths',
    ],
    outcome: 'A focused blueprint with zero filler sections.',
  },
  {
    num: '02',
    phase: 'PHASE 02 · ART DIRECTION',
    title: 'Editorial UI & Prototype',
    icon: PenTool,
    summary:
      'We define a distinct visual identity—pairing refined typography, deliberate whitespace, custom iconography, and a cohesive colour system tailored to your brand.',
    deliverables: [
      'Bespoke visual & typographic direction',
      'Asymmetric desktop & mobile compositions',
      'Interactive flow validation before build',
    ],
    outcome: 'A visual language specific to your business, never a generic template.',
  },
  {
    num: '03',
    phase: 'PHASE 03 · BUILD',
    title: 'Front-End Engineering',
    icon: Code2,
    summary:
      'We translate approved designs into clean, semantic React components with responsive breakpoints, accessible keyboard controls, and interactive user journeys.',
    deliverables: [
      'Modular React & CSS architecture',
      'Interactive menus, bags, and booking states',
      'Responsive verification across screen sizes',
    ],
    outcome: 'Fluid, accessible interactions on desktop, tablet, and mobile.',
  },
  {
    num: '04',
    phase: 'PHASE 04 · HANDOVER',
    title: 'Launch & Content Control',
    icon: Rocket,
    summary:
      'We configure clean deployment and hand over straightforward management tools so your team can update offerings, add pages, and track enquiries directly.',
    deliverables: [
      'Production bundle & asset optimization',
      'Self-serve admin editing workflow',
      'Structured documentation & handover',
    ],
    outcome: 'Full ownership of your website and ongoing clarity.',
  },
];

const STRENGTH_ICONS = [Layout, Smartphone, Sparkles, SlidersHorizontal];

const FAQS = [
  {
    q: 'Are the six projects shown here live interactive demos?',
    a: 'Yes. Every project in Selected Work—Ember & Salt, Forma Supply, Daily Basket, Soft Hour, Stillwell Homes, and Circuit House—is an interactive concept website built by HK Webcraft. You can open each demo to test navigation, product modals, sample carts, galleries, and reservation flows.',
  },
  {
    q: 'Can we use one of these six concepts as a direction for our business?',
    a: 'Yes. You can reference any layout, typography style, or interactive flow from our concept catalogue as a starting point, which we then adapt around your brand identity, imagery, and services.',
  },
  {
    q: 'How are websites structured for mobile and tablet visitors?',
    a: 'All layouts use fluid CSS grid and flexbox breakpoints tuned for desktop, tablet, and mobile viewports—ensuring readable typography, clear hierarchy, and touch-friendly controls throughout.',
  },
  {
    q: 'Can our team add or update websites and enquiries ourselves?',
    a: 'Yes. HK Webcraft includes a dedicated Admin dashboard where authorized team members can add new concept cards, edit existing details and imagery, and review submitted project enquiries.',
  },
];

export default function ProcessAndFaqSection({ onExploreWork, onStartProject }) {
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const currentStep = PROCESS_STEPS[activeStep];
  const StepIcon = currentStep.icon;
  const progressPercent = (activeStep / (PROCESS_STEPS.length - 1)) * 100;

  return (
    <>
      {/* 03 / PROCESS — Dark Editorial Engineering Studio Band */}
      <section className="ed-process-band" id="process">
        <div className="ed-container">
          <div className="ed-section-head ed-section-head--dark reveal-up" data-reveal>
            <div>
              <p className="ed-kicker ed-kicker--light mono">03 / ENGINEERING PROCESS</p>
              <h2 className="ed-title ed-title--light">
                Structured craft, <span className="ed-serif-em">stage by stage.</span>
              </h2>
            </div>
            <p className="ed-lead ed-lead--dark">
              An intentional four-phase studio workflow built around architectural
              clarity, visual precision, and reliable front-end delivery.
            </p>
          </div>

          {/* Interactive Timeline Track */}
          <div className="ed-timeline-wrap reveal-up" data-reveal>
            <div className="ed-timeline-rail" aria-hidden="true">
              <div
                className="ed-timeline-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="ed-timeline-steps" role="tablist" aria-label="Studio process stages">
              {PROCESS_STEPS.map((step, idx) => {
                const isActive = activeStep === idx;
                const isDone = idx < activeStep;
                return (
                  <button
                    key={step.num}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`ed-timeline-node ${isActive ? 'is-active' : ''} ${
                      isDone ? 'is-passed' : ''
                    }`}
                    onClick={() => setActiveStep(idx)}
                  >
                    <span className="ed-timeline-dot mono">{step.num}</span>
                    <span className="ed-timeline-label">{step.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Stage Presentation */}
          <div className="ed-stage-panel" key={currentStep.num}>
            <div className="ed-stage-left">
              <div className="ed-stage-meta mono">
                <span>{currentStep.phase}</span>
              </div>
              <div className="ed-stage-heading-row">
                <span className="ed-stage-icon-box" aria-hidden="true">
                  <StepIcon size={20} />
                </span>
                <h3>{currentStep.title}</h3>
              </div>
              <p className="ed-stage-summary">{currentStep.summary}</p>
              <p className="ed-stage-outcome">
                <span className="mono">OUTCOME //</span> {currentStep.outcome}
              </p>
            </div>

            <div className="ed-stage-right">
              <p className="ed-stage-list-label mono">KEY DELIVERABLES</p>
              <ul className="ed-stage-list">
                {currentStep.deliverables.map((item) => (
                  <li key={item}>
                    <Check size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="ed-btn-teal"
                onClick={onStartProject}
              >
                <span>Discuss your project scope</span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / STUDIO STANDARDS & CAPABILITIES */}
      <section className="ed-section ed-section--paper" id="studio">
        <div className="ed-container">
          <div className="ed-trust-layout">
            <div className="ed-trust-intro reveal-up" data-reveal>
              <p className="ed-kicker mono">04 / STUDIO CAPABILITIES</p>
              <h2 className="ed-title">
                Transparent work, <span className="ed-serif-em">verifiable craft.</span>
              </h2>
              <p className="ed-lead">
                Rather than publishing unverified claims, we let our interactive concept
                websites speak for our design and engineering standards. Every interaction
                shown on this site can be tested directly.
              </p>
              {onExploreWork && (
                <div>
                  <button
                    type="button"
                    className="pro-btn-secondary"
                    onClick={onExploreWork}
                  >
                    <span>Inspect Selected Work</span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              )}
            </div>

            <div className="ed-pillars-grid">
              {STRENGTHS.map((item, idx) => {
                const Icon = STRENGTH_ICONS[idx % STRENGTH_ICONS.length];
                return (
                  <div
                    key={item.num}
                    className="ed-pillar-card reveal-up"
                    data-reveal
                    style={{ transitionDelay: `${idx * 55}ms` }}
                  >
                    <div className="ed-pillar-top">
                      <span className="ed-pillar-icon">
                        <Icon size={17} />
                      </span>
                      <span className="ed-pillar-num mono">{item.num}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 05 / FAQ */}
      <section className="ed-section ed-section--white" id="faq">
        <div className="ed-container">
          <div className="ed-faq-layout">
            <div className="ed-faq-aside reveal-up" data-reveal>
              <p className="ed-kicker mono">05 / QUESTIONS &amp; CLARITY</p>
              <h2 className="ed-title">Common Questions</h2>
              <p className="ed-lead">
                Clear details on how our concept demos work, responsive standards, and
                post-handover management.
              </p>
            </div>

            <div className="ed-faq-list">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`ed-faq-item ${isOpen ? 'is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="ed-faq-trigger"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.q}</span>
                      <ChevronDown size={18} className="ed-faq-chevron" />
                    </button>
                    {isOpen && <p className="ed-faq-answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
