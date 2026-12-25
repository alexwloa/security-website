import { gsap } from 'gsap';
import { revealOnScroll } from './reveal.js';

const root = document.documentElement;
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The sentence appears letter by letter in the centre on white, grows into the headline, then the white lifts off the photo.
function playIntro() {
  const title = hero.querySelector('h1');
  const words = [...title.querySelectorAll('.word')];
  const texts = words.map(word => word.textContent);
  words.forEach((word, i) => word.replaceChildren(...[...texts[i]].map(letter => {
    const span = document.createElement('span');
    span.textContent = letter;
    return span;
  })));
  const letters = title.querySelectorAll('.word span');
  const curtain = hero.querySelector('.curtain');
  const rest = [...hero.querySelectorAll('.hero-copy p'), header];
  const box = title.getBoundingClientRect();
  const width = Math.max(...[...title.children].map(line => line.getBoundingClientRect().width));
  const scale = innerWidth < 760 ? 0.62 : 0.3;
  const from = { x: (innerWidth - width * scale) / 2 - box.left, y: (innerHeight - box.height * scale) / 2 - box.top };
  const tl = gsap.timeline({ onComplete: stop });
  tl.set(title, { transformOrigin: '0 0', scale, ...from })
    .set(rest, { autoAlpha: 0 })
    .set(letters, { opacity: 0 })
    .set(curtain, { visibility: 'visible' })
    .call(() => root.classList.remove('intro'))
    .to(letters, { opacity: 1, duration: 0.5, stagger: 0.045, ease: 'power1.out' }, 0.15)
    .to(title, { x: 0, y: 0, scale: 1, duration: 1.25, ease: 'expo.inOut' }, '+=0.25')
    .to(curtain, { yPercent: -101, duration: 1.3, ease: 'expo.inOut' }, '-=0.6')
    .fromTo(hero.querySelector('img'), { scale: 1.14 }, { scale: 1, duration: 1.7, ease: 'power3.out' }, '<0.25')
    .to(rest, { autoAlpha: 1, duration: 0.6, ease: 'power1.out' }, '-=1')
    .set(curtain, { visibility: 'hidden' });
  const skip = () => tl.progress(1);
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  function stop() {
    events.forEach(e => removeEventListener(e, skip));
    // Whole words again, so screen readers do not spell them out.
    words.forEach((word, i) => { word.textContent = texts[i]; });
  }
  events.forEach(e => addEventListener(e, skip, { passive: true, once: true }));
}

await document.fonts.ready;

if (calm) {
  root.classList.remove('intro');
} else {
  root.classList.add('motion');
  const cameFromInside = document.referrer.startsWith(location.origin) && performance.getEntriesByType('navigation')[0]?.type === 'navigate';
  if (scrollY > 10 || location.hash || cameFromInside) root.classList.remove('intro');
  else playIntro();
  revealOnScroll();
}
