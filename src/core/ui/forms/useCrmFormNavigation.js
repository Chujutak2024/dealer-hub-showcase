import { useCallback, useEffect, useState } from 'react';

function scrollContainer(element) {
  for (let parent = element?.parentElement; parent; parent = parent.parentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight) return parent;
  }
  return document.scrollingElement;
}

export function useCrmFormNavigation({ formRef, sectionIds, ready = true }) {
  const identity = sectionIds.join('|');
  const [activeId, setActiveId] = useState(sectionIds[0]);
  useEffect(() => {
    if (!ready || !formRef.current) return;
    const form = formRef.current;
    const ids = identity.split('|');
    let frame;
    const measure = () => {
      const sections = ids.map(id => form.querySelector(`[data-form-section="${id}"]`)).filter(Boolean);
      if (!sections.length) return;
      const root = scrollContainer(form);
      const top = root === document.scrollingElement ? 0 : Math.max(0, root.getBoundingClientRect().top);
      // Track the reading area, including a compact sticky navigator above the fields.
      const threshold = top + Math.min(280, window.innerHeight * .4);
      let active = sections[0];
      for (const section of sections) if (section.getBoundingClientRect().top <= threshold) active = section;
      if (root.scrollHeight > root.clientHeight && root.scrollTop + root.clientHeight >= root.scrollHeight - 2) active = sections.at(-1);
      setActiveId(previous => previous === active.id ? previous : active.id);
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    document.addEventListener('scroll', schedule, { capture: true, passive: true });
    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(form);
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener('scroll', schedule, true); window.removeEventListener('resize', schedule); };
  }, [formRef, identity, ready]);

  const navigateSection = useCallback((id, keyboard = false) => {
    const section = formRef.current?.querySelector(`[data-form-section="${id}"]`);
    if (!section) return;
    setActiveId(id);
    section.scrollIntoView({ block: 'start', behavior: keyboard || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    section.focus({ preventScroll: true });
  }, [formRef]);
  return { activeId, navigateSection };
}
