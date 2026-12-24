const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const wait = (time) => new Promise((done) => setTimeout(done, time));

const theme = $('.theme');
function applyTheme(mode) {
  document.documentElement.dataset.theme = mode;
  const dark = mode === 'dark';
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  theme.setAttribute('aria-label',theme.title);
  $('meta[name="theme-color"]').content = dark ? '#111927' : '#f3f6fb';
}
applyTheme(document.documentElement.dataset.theme || 'light');
theme.hidden = false;
theme.addEventListener('click', () => {
  const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(mode);
  try { localStorage.setItem('qa-theme', mode); } catch {}
});

/* Each part of the shop is both the example and the control for its fix. */
{
  const shop = $('.shop');
  const bugs = JSON.parse(shop.dataset.bugs);
  const items = bugs.map((_, i) => $(`[data-item="${i}"]`, shop));
  const status = $('.shop-status', shop);
  const result = $('.test-result');
  const tip = $('.shop-tip', shop);
  const reset = $('.reset-shop', shop);
  const play = $('.demo-play');
  const fixed = new Set();
  let generation = 0, active = -1, running = false, touch = false;

  function placeTip() {
    if (active < 0) return;
    const field = items[active].getBoundingClientRect();
    const bounds = shop.getBoundingClientRect();
    const x = field.left - bounds.left - shop.clientLeft + field.width/2;
    const width = tip.offsetWidth;
    const left = Math.max(4, Math.min(x - width/2, shop.clientWidth - width - 4));
    const height = tip.offsetHeight;
    const above = field.top - height - 9;
    const below = field.bottom + 9;
    const head = $('.top').getBoundingClientRect().bottom;
    const action = play.getBoundingClientRect();
    // Leave the start/stop button accessible when the heading sits over the shop.
    const coversControls = action.bottom > above && action.top < field.top &&
      action.right > bounds.left + left && action.left < bounds.left + left + width;
    const flip = (above < head || coversControls) &&
      (below + height < innerHeight || innerHeight - below > field.top - head);
    tip.style.setProperty('--point', Math.min(width-22,Math.max(22,x-left))+'px');
    tip.classList.toggle('below',flip);
    tip.style.left = left + 'px';
    tip.style.top = ((flip ? below : above) - bounds.top - shop.clientTop) + 'px';
  }

  function inspect(index) {
    if (active >= 0) {
      items[active].classList.remove('caught');
      items[active].removeAttribute('aria-describedby');
    }
    active = index;
    tip.hidden = active < 0;
    if (tip.hidden) return;
    const bug = bugs[index], done = fixed.has(index);
    items[index].classList.add('caught');
    items[index].setAttribute('aria-describedby', tip.id);
    tip.classList.toggle('solved', done);
    $('strong', tip).textContent = done ? 'Fixed!' : bug.name;
    $('span', tip).textContent = done ? bug.fixed : bug.text;
    $('b', tip).textContent = running ? (done ? 'Test passed' : 'Checking the fix…')
      : (touch ? 'Tap' : 'Click') + (done ? ' to see the bug again' : ' to see the fix') + ' →';
    placeTip();
  }

  function paint(index = -1) {
    items.forEach((item,i) => {
      const done = fixed.has(i);
      item.classList.toggle('broken', !done);
      item.setAttribute('aria-pressed', String(done));
      item.setAttribute('aria-label', bugs[i].name + (done ? '. Show original problem' : '. Show fix'));
    });
    const done = fixed.size === bugs.length;
    shop.classList.toggle('complete', done);
    status.textContent = done ? status.dataset.ready : `${fixed.size} of ${bugs.length} ${status.dataset.status}`;
    result.textContent = index < 0 ? status.textContent : bugs[index].name + '. ' +
      (fixed.has(index) ? bugs[index].fixed : bugs[index].text);
    play.textContent = running ? play.dataset.stop : done ? play.dataset.again : play.dataset.play;
    reset.disabled = !running && !fixed.size && index < 0;
    inspect(index);
  }

  function cancel() {
    generation++;
    running = false;
  }
  function toggleFix(i) {
    cancel();
    if (fixed.has(i)) fixed.delete(i);
    else fixed.add(i);
    paint(i);
  }
  async function test() {
    const id = ++generation;
    running = true;
    fixed.clear();
    // Follow the shop from the menu down to checkout and order history.
    for (const i of [4,0,3,1,2]) {
      paint(i);
      await wait(2050);
      if (id !== generation) return;
      fixed.add(i);
      paint(i);
      await wait(1150);
      if (id !== generation) return;
    }
    running = false;
    paint();
  }

  play.addEventListener('click', () => {
    if (!running) return test();
    cancel();
    paint();
  });
  reset.addEventListener('click', () => {
    cancel();
    fixed.clear();
    paint();
  });
  items.forEach((item,i) => {
    item.disabled = false;
    item.addEventListener('pointermove', event => {
      if (running || event.pointerType !== 'mouse' || active === i) return;
      touch = false;
      inspect(i);
    });
    item.addEventListener('pointerdown', event => { touch = event.pointerType !== 'mouse'; });
    item.addEventListener('focus', () => {
      if (item.matches(':focus-visible') && !running && !touch) {
        touch = false;
        inspect(i);
      }
    });
    item.addEventListener('click', event => {
      if (touch && event.detail && (active !== i || running)) {
        cancel();
        paint(i);
      } else toggleFix(i);
    });
  });
  shop.addEventListener('keydown', event => {
    if (event.key === 'Tab') touch = false;
  });
  tip.addEventListener('click', () => { if (active >= 0) toggleFix(active); });
  shop.addEventListener('pointerleave', event => {
    if (!running && event.pointerType === 'mouse' && !shop.querySelector(':focus-visible')) inspect(-1);
  });
  document.addEventListener('pointerdown', e => {
    if (!running && !shop.contains(e.target)) inspect(-1);
  });
  document.addEventListener('focusin', e => {
    if (!running && !e.target.closest('.hotspot, .shop-tip')) inspect(-1);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && active >= 0) {
      cancel();
      paint();
    }
  });
  addEventListener('resize',placeTip);
  addEventListener('scroll',placeTip,{passive:true});
  play.hidden = reset.hidden = false;
  paint();
}

/* Collapsible navigation */
const menu = $('#menu');
const toggle = $('.menu-button');
const links = $$('a', menu);
function expand(open) {
  toggle.setAttribute('aria-expanded', open);
  menu.classList.toggle('open', open);
}
toggle.hidden = false;
toggle.addEventListener('click', () => expand(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) expand(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    expand(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.top nav')) expand(false);
});
const sections = links.map(link => $(link.hash));
const chapters = [...document.querySelectorAll('main > section[id], footer')];
function markCurrent() {
  const current = chapters.findLast(section => section.getBoundingClientRect().top <= innerHeight*.46);
  const chapter = current?.id || 'top';
  if (document.body.dataset.chapter !== chapter) document.body.dataset.chapter = chapter;
  const index = $('#contact').getBoundingClientRect().top < innerHeight / 2 ? -1
    : sections.findLastIndex(section => section.getBoundingClientRect().top <= 120);
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('resize',markCurrent);
addEventListener('scroll', markCurrent, {passive:true});
markCurrent();

/* Enquiry form: builds an email, nothing is sent from the page */
const form = $('.contact form');
form.hidden = false;
for (const link of $$('[data-topic]')) link.addEventListener('click', () => (form.elements.topic.value = link.dataset.topic));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = (name) => form.elements[name].value.trim();
  const lines = ['Hi Abhishek,', '', `I’m writing about: ${value('topic')}`];
  if (value('link')) lines.push(`Website: ${value('link')}`);
  if (value('message')) lines.push('', value('message'));
  lines.push('', value('name'));
  const query = `subject=${encodeURIComponent(`${value('topic')}: ${value('name')}`)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
  location.href = `mailto:${form.dataset.email}?${query}`;
});

/* Copy email */
const copy = $('[data-copy]');
if (navigator.clipboard) {
  let timer;
  const label = copy.textContent;
  copy.hidden = false;
  copy.setAttribute('aria-live', 'polite');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      copy.textContent = copy.dataset.done;
      clearTimeout(timer);
      timer = setTimeout(() => (copy.textContent = label), 1800);
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('.contact-email a'));
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Email selected';
    }
  });
}
