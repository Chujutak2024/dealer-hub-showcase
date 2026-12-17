import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function CrmHorizontalScroll({ label, children, className = '' }) {
  const viewport = useRef(null), content = useRef(null), rail = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = viewport.current;
    const measure = () => {
      const next = element.scrollWidth > element.clientWidth + 1 ? element.scrollWidth : 0;
      setWidth(previous => previous === next ? previous : next);
      if (rail.current) rail.current.scrollLeft = element.scrollLeft;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(content.current);
    if (content.current.firstElementChild) observer.observe(content.current.firstElementChild);
    return () => observer.disconnect();
  }, []);
  const sync = (source, target) => {
    if (target && Math.abs(target.scrollLeft - source.scrollLeft) > .5) target.scrollLeft = source.scrollLeft;
  };
  return <div className="crm-table-scroll-shell" data-overflow={width > 0}>
    <div ref={viewport} className={`crm-data-table-scroll ${className}`} role="region" aria-label={label} tabIndex={0} onScroll={event => sync(event.currentTarget, rail.current)}><div ref={content} className="crm-table-scroll-content">{children}</div></div>
    {width > 0 && <div ref={rail} className="crm-table-bottom-scroll" role="region" aria-label={`Desplazamiento horizontal: ${label}`} tabIndex={0} onScroll={event => sync(event.currentTarget, viewport.current)}><div style={{ width }} /></div>}
  </div>;
}
export function CrmDataTable({ label, children, className = '', scrollClassName = '', pinnedColumn = 1, style }) {
  return <CrmHorizontalScroll label={label} className={scrollClassName}><table className={`crm-data-table ${className}`} style={style} data-pinned-column={pinnedColumn}><caption className="sr-only">{label}</caption>{children}</table></CrmHorizontalScroll>;
}
export function CrmGroupToggle({ expanded, controls, label, children, className = '', onClick }) {
  return <button type="button" className={`crm-group-toggle ${className}`} aria-expanded={expanded} aria-controls={controls} aria-label={`${expanded ? 'Contraer' : 'Expandir'} ${label}`} onClick={onClick}><ChevronDown size={16} aria-hidden="true" />{children}</button>;
}
