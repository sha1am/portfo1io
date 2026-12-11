import { useEffect } from 'react';

/**
 * Adds `is-revealed` to any [data-reveal] element as it scrolls into view.
 * Honours prefers-reduced-motion by revealing everything immediately.
 */
export const useReveal = () => {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const supportsIntersectionObserver = 'IntersectionObserver' in window;
    const observer =
      !prefersReducedMotion && supportsIntersectionObserver
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add('is-revealed');
                  observer.unobserve(entry.target);
                }
              });
            },
            { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }
          )
        : null;

    const observeReveals = (root) => {
      const nodes = [];
      if (root.nodeType === Node.ELEMENT_NODE && root.matches('[data-reveal]')) {
        nodes.push(root);
      }
      if (typeof root.querySelectorAll === 'function') {
        nodes.push(...root.querySelectorAll('[data-reveal]'));
      }

      nodes.forEach((node) => {
        if (node.classList.contains('is-revealed')) return;
        if (observer) observer.observe(node);
        else node.classList.add('is-revealed');
      });
    };

    observeReveals(document);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) observeReveals(node);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer?.disconnect();
      mutations.disconnect();
    };
  }, []);
};
