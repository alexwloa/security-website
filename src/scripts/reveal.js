// Text marked with data-fly comes in letter by letter once, when it scrolls into view.
// data-fly="words" moves whole words, for longer paragraphs.
const LONGEST = 0.9; // seconds until the last piece starts

function split(element) {
  const byWord = element.dataset.fly === 'words';
  const pieces = [];
  const piece = text => {
    const span = document.createElement('span');
    span.className = 'piece';
    span.textContent = text;
    pieces.push(span);
    return span;
  };
  const readable = document.createElement('span');
  readable.className = 'sr-only';
  readable.textContent = element.textContent;
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  element.textContent.trim().split(/\s+/).forEach((word, i) => {
    if (i) visual.append(' ');
    if (byWord) return visual.append(piece(word));
    const group = document.createElement('span');
    group.className = 'piece-word';
    group.append(...[...word].map(piece));
    visual.append(group);
  });
  const step = Math.min(byWord ? 0.03 : 0.028, LONGEST / pieces.length);
  pieces.forEach((p, i) => { p.style.transitionDelay = `${(i * step).toFixed(3)}s`; });
  element.replaceChildren(readable, visual);
}

export function revealOnScroll() {
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('in');
      observer.unobserve(target);
    }
  }, { rootMargin: '0px 0px -14% 0px' });
  document.querySelectorAll('[data-fly]').forEach(split);
  document.querySelectorAll('[data-fly], .tiles, .photo').forEach(e => observer.observe(e));
}
