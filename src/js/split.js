// Splits text into masked words (and optionally letters) while keeping inline elements such as <strong class="k">.
// Screen readers get the original text: headings, links and buttons through aria-label, anything else (a <p>,
// where aria-label is not allowed and is ignored by most screen readers) through a visually hidden copy.
const NAMEABLE = /^(H[1-6]|A|BUTTON)$/;
export function splitWords(el, { chars = false } = {}) {
  if (el.dataset.splitDone) return el;
  el.dataset.splitDone = '1';
  let copy = null;
  if (!el.hasAttribute('aria-label') && !el.closest('[aria-hidden="true"]')) {
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    if (NAMEABLE.test(el.tagName)) el.setAttribute('aria-label', text);
    else { copy = document.createElement('span'); copy.className = 'sr-only'; copy.textContent = text; }
  }
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'rw';
          w.setAttribute('aria-hidden', 'true');
          const inner = document.createElement('span');
          inner.className = 'rw-in';
          if (chars) {
            [...part].forEach((c) => { const s = document.createElement('span'); s.className = 'rc'; s.textContent = c; inner.appendChild(s); });
          } else inner.textContent = part;
          w.appendChild(inner);
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('sr-only') && !n.classList.contains('pill')) {
        walk(n);
      }
    });
  };
  walk(el);
  if (copy) el.appendChild(copy);
  return el;
}
