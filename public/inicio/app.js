const tabs = [...document.querySelectorAll('[role="tab"]')];
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
function selectTab(tab, focus = false) {
  for (const item of tabs) {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  }
  if (focus) tab.focus({ preventScroll: true });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectTab(tabs[next], true); }
  });
});

const revealCards = [...document.querySelectorAll('[data-reveal]')];
if ('IntersectionObserver' in window && !motionPreference.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('reveal-pending');
      entry.target.classList.add('revealed');
      entry.target.addEventListener('animationend', () => entry.target.classList.remove('revealed'), { once: true });
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  revealCards.forEach(card => {
    if (card.getBoundingClientRect().top >= innerHeight) { card.classList.add('reveal-pending'); revealObserver.observe(card); }
  });
  motionPreference.addEventListener('change', event => {
    if (event.matches) { revealObserver.disconnect(); revealCards.forEach(card => card.classList.remove('reveal-pending', 'revealed')); }
  });
}

document.querySelectorAll('[data-dialog]').forEach(button => button.addEventListener('click', () => {
  document.getElementById(button.dataset.dialog)?.showModal();
}));
document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog')?.close()));
