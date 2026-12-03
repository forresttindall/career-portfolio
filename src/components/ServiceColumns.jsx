import { useEffect, useState } from 'react';

// Expanding columns, ported from the Creationbase site (its /services and /about "what sets us apart").
// Hovering (or focusing) a column widens it and reveals its description, tags and a link; the others narrow.
// On phones (no hover) it is a tap-to-open accordion: the first item starts open, a tap opens another,
// and a tap on the open one follows the link.
//
// items: [{ title, text, tags }]. href / more: where each column leads and the link label.
// onFollow: optional; called instead of following href (e.g. open the contact form in place).

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const DIVIDER = '1px solid var(--color-border)';

const ServiceColumnList = ({ items, href = '/contact', more = 'Get in touch →', onFollow }) => {
  const [open, setOpen] = useState(null);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    if (canHover()) return;
    setTouch(true);
    setOpen(0);
  }, []);

  // Hover and focus drive desktop only; on touch, taps toggle instead (a tap also fires mouseenter/focus).
  const hoverOpen = (i) => { if (!touch) setOpen(i); };
  const onClick = (ev, i) => {
    if (touch && open !== i) { // first tap on a closed item: open it
      ev.preventDefault();
      setOpen(i);
      return;
    }
    if (onFollow) {
      ev.preventDefault();
      onFollow();
    }
  };

  return (
    <>
      <div className="svc-cols" onMouseLeave={() => { if (!touch) setOpen(null); }}>
        {items.map((s, i) => {
          const isOpen = open === i;
          return (
            <a
              key={s.title}
              href={href}
              className={`svc-col${isOpen ? ' is-open' : ''}`}
              onMouseEnter={() => hoverOpen(i)}
              onFocus={() => hoverOpen(i)}
              onBlur={() => { if (!touch) setOpen(null); }}
              onClick={(ev) => onClick(ev, i)}
              aria-expanded={touch ? isOpen : undefined}
              aria-label={`${s.title}: ${s.text}`}
            >
              <span className="svc-col__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="svc-col__body">
                <span className="svc-col__title">{s.title}</span>
                <span className="svc-col__detail" aria-hidden={!isOpen}>
                  <span className="svc-col__text">{s.text}</span>
                  <span className="svc-col__tags">
                    {s.tags.map((t) => <span key={t} className="svc-col__tag">{t}</span>)}
                  </span>
                  <span className="svc-col__more">{more}</span>
                </span>
              </span>
              <span className="svc-col__plus" aria-hidden="true">+</span>
            </a>
          );
        })}
      </div>

      <style>{`
        .svc-cols {
          position: relative;
          z-index: 1;
          display: flex;
          height: clamp(420px, 62vh, 640px);
          border-top: ${DIVIDER};
        }
        .svc-col {
          position: relative;
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: var(--spacing-md);
          border-left: ${DIVIDER};
          color: inherit;
          text-decoration: none;
          overflow: hidden;
          transition: flex-grow 0.6s cubic-bezier(0.22, 1, 0.36, 1), background 0.4s ease;
        }
        .svc-col:first-child { border-left: 0; padding-left: 0; }
        .svc-col.is-open { flex-grow: 2.2; }
        .svc-col:focus-visible { outline: 1px solid var(--color-text); outline-offset: -1px; }
        .svc-col__num {
          font-family: var(--font-display);
          font-weight: 300;
          font-size: clamp(56px, 7vw, 120px);
          line-height: 0.9;
          letter-spacing: -0.04em;
        }
        .svc-col__body { display: grid; gap: var(--spacing-md); }
        .svc-col__title {
          font-family: var(--font-display);
          font-weight: var(--font-display-weight);
          text-transform: uppercase;
          letter-spacing: -0.04em;
          line-height: 0.95;
          font-size: clamp(26px, 3vw, 48px);
        }
        .svc-col__detail {
          display: grid;
          gap: var(--spacing-md);
          max-width: 46ch;
          max-height: 0;
          opacity: 0;
          transform: translateY(12px);
          transition: max-height 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .svc-col.is-open .svc-col__detail { max-height: 320px; opacity: 1; transform: none; transition-delay: 0s, 0.15s, 0.1s; }
        .svc-col__text {
          font-family: var(--font-display);
          font-weight: 400;
          letter-spacing: -0.005em;
          font-size: clamp(15px, 1.1vw, 17px);
          line-height: 1.5;
          color: var(--color-text-muted);
        }
        .svc-col__tags { display: flex; flex-wrap: wrap; gap: 6px; }
        .svc-col__tag {
          font-family: var(--font-mono);
          font-weight: var(--font-mono-weight);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-size: 12px;
          padding: 6px 10px;
          background: var(--color-border);
        }
        .svc-col__more {
          font-family: var(--font-mono);
          font-weight: var(--font-mono-weight-bold);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-size: 12px;
        }
        .svc-col__plus {
          position: absolute;
          top: var(--spacing-md);
          right: var(--spacing-md);
          font-family: var(--font-mono);
          font-size: 22px;
          line-height: 1;
          color: var(--color-text-muted);
          transition: transform 0.4s ease, color 0.3s ease;
        }
        .svc-col.is-open .svc-col__plus { transform: rotate(45deg); color: var(--color-text); }
        @media (max-width: 800px) {
          .svc-cols { flex-direction: column; height: auto; }
          /* Accordion row: number | title (+ detail when open) | plus. */
          .svc-col, .svc-col:first-child {
            flex: none;
            display: grid;
            grid-template-columns: 3.2em minmax(0, 1fr);
            align-items: start;
            column-gap: var(--spacing-sm);
            border-left: 0;
            border-bottom: ${DIVIDER};
            padding: var(--spacing-md) 2.5em var(--spacing-md) 0;
            -webkit-tap-highlight-color: transparent;
            transition: background 0.3s ease;
          }
          .svc-col.is-open { flex: none; }
          .svc-col:active { background: var(--color-border); }
          .svc-col__num { font-size: 28px; line-height: 1.1; color: var(--color-text-muted); transition: color 0.3s ease; }
          .svc-col.is-open .svc-col__num { color: var(--color-text); }
          .svc-col__title { font-size: 30px; line-height: 1.05; }
          .svc-col__body { gap: 0; }
          .svc-col.is-open .svc-col__body { gap: var(--spacing-md); }
          .svc-col__detail { max-width: none; }
          .svc-col.is-open .svc-col__detail { max-height: 420px; }
          .svc-col__plus { top: var(--spacing-md); right: 0; font-size: 26px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .svc-col, .svc-col__detail, .svc-col__plus { transition: none; }
        }
      `}</style>
    </>
  );
};

export default ServiceColumnList;
