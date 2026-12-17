import { useLayoutEffect, useState } from 'react';
import { columnHeaderMinimum } from './columnPresentation.js';

// Measure CSS pixels rather than screen pixels, so browser zoom does not inflate widths.
export function useCrmColumnHeaderWidths(scopeRef, columns) {
  const [widths, setWidths] = useState({});
  const signature = columns.map(column => `${column.id}:${column.label}`).join('|');
  useLayoutEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return;
    let disposed = false;
    const measure = () => {
      if (disposed) return;
      const next = {};
      for (const heading of scope.querySelectorAll('thead th[data-column-id]')) {
        const title = heading.querySelector('.crm-column-title');
        if (!title) continue;
        const textStyle = getComputedStyle(title), cellStyle = getComputedStyle(heading);
        context.font = `${textStyle.fontStyle} ${textStyle.fontWeight} ${textStyle.fontSize} ${textStyle.fontFamily}`;
        const label = title.textContent || '';
        const spacing = Number.parseFloat(textStyle.letterSpacing) || 0;
        const padding = (style, name) => Number.parseFloat(style[name]) || 0;
        const chromeWidth = padding(textStyle, 'paddingLeft') + padding(textStyle, 'paddingRight')
          + padding(cellStyle, 'paddingLeft') + padding(cellStyle, 'paddingRight')
          + padding(cellStyle, 'borderLeftWidth') + padding(cellStyle, 'borderRightWidth');
        const width = columnHeaderMinimum(label, {
          textWidth:context.measureText(label).width + Math.max(0, [...label].length - 1) * spacing,
          chromeWidth,
        });
        next[heading.dataset.columnId] = Math.max(next[heading.dataset.columnId] || 0, width);
      }
      setWidths(previous => Object.keys(previous).length === Object.keys(next).length
        && Object.keys(next).every(id => previous[id] === next[id]) ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scope);
    document.fonts?.ready.then(measure);
    document.fonts?.addEventListener('loadingdone', measure);
    window.addEventListener('resize', measure);
    return () => {
      disposed = true;
      observer.disconnect();
      document.fonts?.removeEventListener('loadingdone', measure);
      window.removeEventListener('resize', measure);
    };
  }, [scopeRef, signature]);
  return widths;
}
