// The header takes the tone of the section behind it.
const header = document.querySelector('.site-header');
const areas = [...document.querySelectorAll('[data-tone]')].filter(a => a !== header);

function update() {
  const middle = header.offsetHeight / 2;
  const under = areas.find(a => { const { top, bottom } = a.getBoundingClientRect(); return top <= middle && bottom > middle; });
  header.dataset.tone = under?.dataset.tone ?? 'light';
}

addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
update();
