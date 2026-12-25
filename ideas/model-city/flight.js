// Plays the pre-rendered camera flight (see render/) in step with the scroll position.
const SETS = { wide: { path: '/flight/wide/', count: 276, width: 1600, height: 900 }, tall: { path: '/flight/tall/', count: 166, width: 720, height: 1280 } };
const FROM = -0.25, TO = 5.25;
const AHEAD = 14; // decoded frames kept on each side of the current one

export function startFlight(section) {
  const canvas = section.querySelector('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  const stops = [...section.querySelectorAll('.stop')];
  let set, blobs, bitmaps, drawn, current = null, visible = false, ticking = false;

  function choose() {
    const next = innerWidth / innerHeight < 0.9 ? SETS.tall : SETS.wide;
    if (next === set) return;
    set = next;
    blobs = new Array(set.count);
    bitmaps?.forEach(b => b.close?.());
    bitmaps = new Map();
    drawn = -1;
    canvas.width = set.width;
    canvas.height = set.height;
    load(set, blobs);
  }

  // Coarse to fine: a rough version of the whole flight is there first, details follow.
  async function load(forSet, into) {
    const order = [];
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < forSet.count; i += step) if (step === 16 || i % (step * 2)) order.push(i);
    const worker = async () => {
      while (order.length && forSet === set) {
        const i = order.shift();
        const response = await fetch(`${forSet.path}${String(i).padStart(3, '0')}.webp`);
        if (!response.ok) throw new Error(`Flight frame ${i} failed with status ${response.status}`);
        into[i] = await response.blob();
        wake();
      }
    };
    try {
      await Promise.all(Array.from({ length: 6 }, worker));
    } catch (error) {
      console.error('Camera flight could not be loaded completely', error);
    }
  }

  function decodeAround(frame) {
    for (const [i, b] of bitmaps) if (Math.abs(i - frame) > AHEAD + 4) { b.close?.(); bitmaps.delete(i); }
    for (let d = 0; d <= AHEAD; d++) for (const i of d ? [frame + d, frame - d] : [frame]) {
      if (!blobs[i] || bitmaps.has(i)) continue;
      const store = bitmaps;
      store.set(i, {});
      createImageBitmap(blobs[i]).then(b => { if (store === bitmaps && store.has(i)) { store.set(i, b); wake(); } else b.close(); });
    }
    if (!blobs[frame]) {
      for (let d = 1; d < 17; d++) for (const i of [frame - d, frame + d]) if (blobs[i] && !bitmaps.has(i)) {
        const store = bitmaps;
        store.set(i, {});
        createImageBitmap(blobs[i]).then(b => { if (store === bitmaps && store.has(i)) { store.set(i, b); wake(); } else b.close(); });
        return;
      }
    }
  }

  function draw(frame) {
    let best = -1;
    for (const [i, b] of bitmaps) if (b.width && (best < 0 || Math.abs(i - frame) < Math.abs(best - frame))) best = i;
    if (best < 0 || best === drawn) return;
    context.drawImage(bitmaps.get(best), 0, 0);
    drawn = best;
  }

  const goal = () => {
    const { top, height } = section.getBoundingClientRect();
    return FROM + (TO - FROM) * Math.min(1, Math.max(0, -top / (height - innerHeight)));
  };

  function tick() {
    ticking = false;
    const target = goal();
    current = current === null || Math.abs(target - current) > 1.5 ? target : current + (target - current) * 0.16;
    if (Math.abs(target - current) < 0.0008) current = target;
    const frame = Math.round(((current - FROM) / (TO - FROM)) * (set.count - 1));
    decodeAround(frame);
    draw(frame);
    stops.forEach((stop, i) => {
      const off = Math.abs(current - i);
      const shown = Math.min(1, Math.max(0, (0.36 - off) / 0.13));
      stop.style.opacity = shown;
      stop.style.visibility = shown ? 'visible' : 'hidden';
    });
    if (current !== target) wake();
  }

  function wake() {
    if (!visible || ticking) return;
    ticking = true;
    requestAnimationFrame(tick);
  }

  const jump = i => scrollTo({ top: section.offsetTop + (section.offsetHeight - innerHeight) * ((i - FROM) / (TO - FROM)), behavior: 'instant' });
  const linked = stops.findIndex(s => `#${s.id}` === location.hash);
  if (linked >= 0) jump(linked);

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }, { rootMargin: '50% 0px' }).observe(section);
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { choose(); wake(); });
  choose();
}
