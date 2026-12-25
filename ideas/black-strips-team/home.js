import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { startFlight } from './flight.js';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The sentence appears word by word on black, grows into the headline, then the black lifts off the photo.
function playIntro() {
  const title = hero.querySelector('h1');
  const words = title.querySelectorAll('.word');
  const curtain = hero.querySelector('.curtain');
  const rest = [...hero.querySelectorAll('.hero-copy p'), header];
  const box = title.getBoundingClientRect();
  const width = Math.max(...[...title.children].map(line => line.getBoundingClientRect().width));
  const scale = innerWidth < 760 ? 0.72 : 0.42;
  const from = { x: (innerWidth - width * scale) / 2 - box.left, y: (innerHeight - box.height * scale) / 2 - box.top };
  const tl = gsap.timeline({ onComplete: stop });
  tl.set(title, { transformOrigin: '0 0', scale, ...from })
    .set(rest, { autoAlpha: 0 })
    .set(words, { opacity: 0 })
    .set(curtain, { visibility: 'visible' })
    .call(() => root.classList.remove('intro'))
    .to(words, { opacity: 1, duration: 0.6, stagger: 0.16, ease: 'power1.out' }, 0.15)
    .to(title, { x: 0, y: 0, scale: 1, duration: 1.25, ease: 'expo.inOut' }, '+=0.4')
    .to(curtain, { yPercent: -101, duration: 1.3, ease: 'expo.inOut' }, '-=0.6')
    .fromTo(hero.querySelector('img'), { scale: 1.14 }, { scale: 1, duration: 1.7, ease: 'power3.out' }, '<0.25')
    .to(rest, { autoAlpha: 1, duration: 0.6, ease: 'power1.out' }, '-=1')
    .set(curtain, { visibility: 'hidden' });
  const skip = () => tl.progress(1);
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  function stop() { events.forEach(e => removeEventListener(e, skip)); }
  events.forEach(e => addEventListener(e, skip, { passive: true, once: true }));
}

// Four black strips with the names fill the screen, then draw apart into the team tiles.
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
  gsap.to('.hero-copy', { opacity: 0, ease: 'none', scrollTrigger: { start: 0, end: () => innerHeight * 0.4, scrub: true } });
  animateTeam();
  startFlight(document.querySelector('.flight'));
}
