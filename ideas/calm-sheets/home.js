import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
  const rest = [hero.querySelector('.hero-copy p'), header];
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

// Each section slides over the one before, which steps back slightly.
function animateSheets() {
  const sheets = gsap.utils.toArray('.sheet');
  sheets.slice(1).forEach((sheet, i) => {
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sheet, start: 'top bottom', end: 'top top', scrub: true } })
      .fromTo(sheet.querySelector('.photo'), { yPercent: -14 }, { yPercent: 0 }, 0)
      .to(sheets[i], { scale: 0.94, '--dim': 0.5 }, 0);

    // A covered sticky section still counts as visible, so focus has to bring it to the front.
    sheet.addEventListener('focusin', () => {
      const target = sheet.parentElement.offsetTop + (i + 1) * sheet.offsetHeight;
      if (Math.abs(scrollY - target) > innerHeight * 0.3) scrollTo(0, target);
    });
  });
}

function updateHeader() {
  header.classList.toggle('over-photo', scrollY < innerHeight * 0.5);
}

addEventListener('scroll', updateHeader, { passive: true });
updateHeader();
await document.fonts.ready;

if (calm) {
  root.classList.remove('intro');
} else {
  root.classList.add('motion');
  const cameFromInside = document.referrer.startsWith(location.origin) && performance.getEntriesByType('navigation')[0]?.type === 'navigate';
  if (scrollY > 10 || location.hash || cameFromInside) root.classList.remove('intro');
  else playIntro();
  animateSheets();
}
