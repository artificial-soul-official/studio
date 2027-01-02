(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  function cancel() {
    cancelAnimationFrame(frame);
  }
  for (const event of ['pointerdown', 'wheel', 'touchstart', 'keydown', 'popstate', 'hashchange', 'pagehide']) {
    window.addEventListener(event, cancel, { passive: true });
  }
  reduced.addEventListener('change', cancel);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.classList.contains('skip') || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || reduced.matches) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || !target.hasAttribute('tabindex')) return;
    cancel();
    const start = scrollY;
    const top = start + target.getBoundingClientRect().top;
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const end = Math.max(0, Math.min(top - offset, document.documentElement.scrollHeight - innerHeight));
    // Keep native links as the fallback when the preview cannot update history.
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    event.preventDefault();
    const begin = performance.now();
    function slide(now) {
      const t = Math.max(0, Math.min(1, (now - begin) / 310));
      const ease = t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
      window.scrollTo(0, start + (end - start) * ease);
      if (t < 1) frame = requestAnimationFrame(slide);
      else target.focus({ preventScroll: true });
    }
    frame = requestAnimationFrame(slide);
  });
})();
