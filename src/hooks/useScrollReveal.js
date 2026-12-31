import { useEffect } from 'react';

export function useScrollReveal(deps = []) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-reveal]'));
    if (nodes.length === 0) return;

    const viewH = window.innerHeight || 900;

    // Immediately reveal nodes already in or above the current viewport
    const pending = [];
    nodes.forEach((node) => {
      if (node.classList.contains('is-visible')) return;
      const rect = node.getBoundingClientRect();
      if (rect.top <= viewH + 80) {
        node.classList.add('is-visible');
      } else {
        pending.push(node);
      }
    });

    if (pending.length === 0 || typeof IntersectionObserver === 'undefined') {
      pending.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '60px 0px 60px 0px' }
    );

    pending.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
