import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOLD = 0.6;
const STEP = 1 + HOLD;

// The sentence appears word by word on black, grows into the headline, and the black opens in four strips.
function playIntro() {
  const title = document.querySelector('.hero h1');
  const words = title.querySelectorAll('.word');
  const rest = ['.hero-copy p', '.site-header'];
  const box = title.getBoundingClientRect();
  const width = Math.max(...[...title.children].map(line => line.getBoundingClientRect().width));
  const scale = innerWidth < 760 ? 0.72 : 0.42;
  const from = { x: (innerWidth - width * scale) / 2 - box.left, y: (innerHeight - box.height * scale) / 2 - box.top };
  const tl = gsap.timeline({ onComplete: stop });
  tl.set(title, { transformOrigin: '0 0', scale, ...from })
    .set(rest, { autoAlpha: 0 })
    .set(words, { opacity: 0 })
    .set('.shutters', { visibility: 'visible' })
    .call(() => root.classList.remove('intro'))
    .to(words, { opacity: 1, duration: 0.6, stagger: 0.14, ease: 'power1.out' }, 0.15)
    .to(title, { x: 0, y: 0, scale: 1, duration: 1.25, ease: 'expo.inOut' }, '+=0.4')
    .to('.shutters i', { yPercent: i => (i % 2 ? 101 : -101), duration: 1.1, stagger: 0.07, ease: 'expo.inOut' }, '-=0.75')
    .to(rest, { autoAlpha: 1, duration: 0.6, ease: 'power1.out' }, '-=0.4')
    .set('.shutters', { visibility: 'hidden' });
  const skip = () => tl.progress(1);
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  function stop() { events.forEach(e => removeEventListener(e, skip)); }
  events.forEach(e => addEventListener(e, skip, { passive: true, once: true }));
}

function animateServices() {
  const stage = document.querySelector('.stage');
  const layers = gsap.utils.toArray('.hero, .service');
  const strips = layers.map(layer => layer.querySelectorAll('.strip'));
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
  });

  layers.slice(1).forEach((layer, n) => {
    const at = n * STEP;
    // Neighbouring strips travel in opposite directions; each photo also changes the order they start in.
    const side = i => ((i + n) % 2 ? -1 : 1);
    const stagger = { each: 0.09, from: ['start', 'end', 'center', 'edges', 'start'][n] };
    const move = { duration: 0.7, ease: 'power2.inOut', stagger };
    tl.set(layer.querySelector('.strips'), { visibility: 'visible' }, at)
      .fromTo(strips[n + 1], { yPercent: i => 101 * side(i) }, { yPercent: 0, ...move }, at)
      .fromTo(layer.querySelectorAll('img'), { yPercent: i => -65 * side(i), scale: 1.25 }, { yPercent: 0, scale: 1, ...move }, at)
      .to(strips[n], { yPercent: i => -28 * side(i), ...move }, at)
      .fromTo(layer.querySelector('.service-copy'), { yPercent: 101 }, { yPercent: 0, duration: 0.35, ease: 'power3.out' }, at + 0.68)
      .set(layers[n].querySelector('.strips'), { visibility: 'hidden' }, at + 1);
  });
  tl.to({}, { duration: HOLD });

  // Focus cannot scroll a sticky view, so keyboard users are taken to the matching position.
  layers.slice(1).forEach((layer, n) => layer.addEventListener('focusin', () => {
    const { start, end } = tl.scrollTrigger;
    const target = start + (end - start) * ((n * STEP + 1.1) / tl.duration());
    if (Math.abs(scrollY - target) > innerHeight * 0.3) scrollTo(0, target);
  }));
}

// The last four strips fill the screen, then draw apart into the four team tiles.
function animateTeam() {
  gsap.matchMedia().add('(min-width: 1100px) and (min-height: 620px)', () => {
    gsap.fromTo('.tile', { y: i => innerHeight * [0.1, 0.42, 0.22, 0.6][i] }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.team', start: 'top bottom', end: 'top top', scrub: true } });
    gsap.fromTo('.team-view', { '--k': 0 }, { '--k': 1, ease: 'power2.inOut', scrollTrigger: { trigger: '.team', start: 'top top', end: 'bottom bottom-=20%', scrub: 0.4 } });
  });
}

await document.fonts.ready;

if (calm) {
  root.classList.remove('intro');
} else {
  root.classList.add('motion');
  const cameFromInside = document.referrer.startsWith(location.origin) && performance.getEntriesByType('navigation')[0]?.type === 'navigate';
  if (scrollY > 10 || location.hash || cameFromInside) root.classList.remove('intro');
  else playIntro();
  animateServices();
  animateTeam();
  // The page grew when the stage was set up, so a linked section has moved.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
