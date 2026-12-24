import { artwork, icon } from './art.mjs';
import { targets } from './targets.mjs';
// Page template. The text is in content/content.json.
const esc = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const each = (list, render) => list.map(render).join('');

// Each visible part of the store is also a keyboard-accessible inspection target.
const shop = ({shop:s, bugs}) => {
  const area = (i, name, body) => `
    <button type="button" class="hotspot ${name} broken" data-item="${i}" disabled>
      <span class="pin" aria-hidden="true">${i+1}${icon('check')}</span>
      ${body}
    </button>`;
  const swap = (before, after) => `<span class="shop-swap"><span>${esc(before)}</span><span>${esc(after)}</span></span>`;
  return `
  <div class="shop" role="group" aria-label="${esc(s.name)}" data-bugs="${esc(JSON.stringify(bugs))}">
    ${area(4,'shop-bar',`<strong>${esc(s.name)}</strong><span class="shop-nav">${each(s.nav,label=>`<span>${esc(label)}</span>`)}</span>`)}
    ${area(0,'shop-order',`
      <svg class="lamp" viewBox="0 0 80 92" fill="#ffda39" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <path d="M48 15 69 41 44 80" fill="none" stroke-width="6"/>
        <circle cx="69" cy="41" r="6"/><circle cx="48" cy="15" r="6"/>
        <circle fill="white" cx="27" cy="37" r="9"/>
        <path d="M12 19Q32 4 45 18T44 52Z"/>
        <path d="M22 87q1-9 12-9h20q11 0 12 9Z"/>
        <path d="M7 37 3 38m9 8-5 5m12 2-2 6" fill="none"/>
      </svg>
      <strong class="shop-product">${esc(s.product)}</strong>
      <span class="price">${esc(s.price)}</span>
      <span class="shop-field">${esc(s.email)}</span>
      <span class="shop-button">${esc(s.button)}</span>
      ${swap(s.sent.broken,s.sent.fixed)}`)}
    ${area(3,'shop-chat',`<span class="shop-question">${esc(s.question)}</span>${swap(s.answer.broken,s.answer.fixed)}`)}
    ${area(1,'shop-orders',`<strong>${esc(s.orders)}</strong><span class="shop-row">${esc(s.product)}</span>${swap(s.product,'One order only')}`)}
    ${area(2,'shop-private',swap(s.other,'Other orders hidden'))}
    <div class="shop-foot">
      <span class="shop-status" data-ready="${esc(s.ready)}" data-status="${esc(s.status)}"></span>
      <button type="button" class="reset-shop" hidden>${icon('replay')} Reset</button>
    </div>
    <button class="shop-tip" id="shop-tip" type="button" tabindex="-1" hidden>
      <strong></strong><span></span><b></b>
    </button>
  </div>`;
};

const place = (heading) => (item) => `
      <li>
        <${heading}>${esc(item.name)}</${heading}>
        <div><p>${esc(item.text)}</p><p class="field">${esc(item.field)}</p></div>
      </li>`;

export function page(c, files) {
  const { person, site, hero } = c;
  const first = hero.scenes[0];
  const { form } = c.contact;
  const mail = `mailto:${person.email}`;
  const base = site.url ? site.url.replace(/\/?$/, '/') : '';
  const out = 'target="_blank" rel="noopener"';
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    jobTitle: person.role,
    worksFor: { '@type': 'Organization', name: person.employer },
    alumniOf: c.hiring.schools.map((name) => ({ '@type': 'CollegeOrUniversity', name })),
    email: person.email,
    sameAs: [person.linkedin, person.github],
    ...(base && { url: base }),
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.title)}</title>
<meta name="description" content="${esc(site.description)}">
<meta name="theme-color" content="#f3f6fb">
<script>
try {
  if (localStorage.getItem('qa-theme') === 'dark') {
    document.documentElement.dataset.theme = 'dark';
    document.querySelector('meta[name="theme-color"]').content = '#111927';
  }
} catch {}
</script>
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(site.title)}">
<meta property="og:description" content="${esc(site.shareDescription)}">
<meta property="og:image" content="${esc(base)}images/abhishek-semwal.png">
<meta property="og:image:width" content="896">
<meta property="og:image:height" content="1200">
<meta property="og:image:alt" content="${esc(person.photoAlt)}">
${base ? `<meta property="og:url" content="${esc(base)}">\n<link rel="canonical" href="${esc(base)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="images/icon-180.png">
<link rel="preload" href="fonts/rethink-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script type="importmap">{"imports":{"three":"./vendor/three/three.module.min.js"}}</script>
<link rel="preload" href="fonts/marker/files/permanent-marker-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${files.css}">
<script type="module" src="${files.stage}"></script>
<script type="module" src="${files.js}"></script>
<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header class="top">
  <a class="name" href="#top"><img src="images/abhishek-semwal.png" width="32" height="32" alt="">${esc(person.name)}</a>
  <nav aria-label="Main">
    <button class="menu-button" type="button" aria-label="Menu" aria-controls="menu" aria-expanded="false" hidden>${icon('menu')}${icon('close')}</button>
    <ul id="menu">${each(c.nav, (link) => `<li><a href="${esc(link.href)}">${esc(link.label)}</a></li>`)}</ul>
  </nav>
  <button class="theme" type="button" aria-label="Switch to dark mode" hidden>${icon('moon')}${icon('sun')}</button>
  <a class="top-action" href="${esc(c.navAction.href)}">${esc(c.navAction.label)}${icon('out')}</a>
</header>

<main id="main">
  <section class="hero" id="top" aria-labelledby="hero-title">
    <div class="hero-copy">
      <a class="availability" href="#hiring"><i aria-hidden="true">${icon('check')}</i>${esc(hero.availability)}${icon('out')}</a>
      <h1 id="hero-title">${esc(hero.headline[0])} ${esc(hero.headline[1])}<br>${esc(hero.headline[2])}<br>${esc(hero.headline[3])}</h1>
      <p>${esc(hero.text)}</p>
      <div class="actions">
        <a class="button" href="#bug-lab">${icon('play')}${esc(hero.primary)}</a>
        <a class="outline resume" href="${esc(person.resume)}" download>${icon('down')}${esc(hero.secondary)}<small aria-hidden="true">PDF</small></a>
      </div>
    </div>
    <div class="story" role="group" aria-label="Animated QA story" data-scenes="${esc(JSON.stringify(hero.scenes))}" data-model="${files.model}">
      <div class="scene" aria-hidden="true">
        ${artwork}
        <div class="avatar-frame">
          <div class="ground"></div>
          <img class="poster" src="images/bug-found.webp" width="1000" height="900" fetchpriority="high" alt="">
          <canvas id="qa-avatar" hidden></canvas>
        </div>
        ${targets}
        <div class="speech"><span>${esc(first.hit)}</span></div>
      </div>
      <div class="transport" hidden>
        <button type="button" id="replay" aria-label="Replay punches" title="Replay punches" hidden>${icon('replay')}</button>
        <button type="button" aria-label="Previous action" data-step="-1">${icon('prev')}</button>
        <div class="scene-index" role="group" aria-label="Choose a QA action">
          ${each(hero.scenes,(scene,i)=>`<button type="button" data-poster="images/${esc(scene.clip)}.webp" aria-label="${esc(scene.title)}" title="${esc(scene.title)}" aria-pressed="${i===0}"></button>`)}
        </div>
        <button type="button" aria-label="Next action" data-step="1">${icon('next')}</button>
        <button type="button" id="playback" aria-label="Pause animation" hidden>${icon('pause')}${icon('play')}</button>
      </div>
      <p class="caption" aria-live="off" aria-atomic="true" hidden></p>
    </div>
  </section>

  <section class="stats" aria-label="QA experience">
    <ul class="numbers">${each(hero.numbers, (item) => `<li>${icon(item.icon)}<div><strong>${esc(item.value)}<span>${esc(item.suffix)}</span></strong> ${esc(item.label)}</div></li>`)}</ul>
  </section>

  <section class="demo band" id="bug-lab" aria-labelledby="demo-title">
    <span id="demo"></span>
    <div class="demo-head">
      <div class="lab-actor" aria-hidden="true"></div>
      <p class="eyebrow">Interactive demo</p>
      <h2 id="demo-title">${esc(c.demo.headline)}</h2>
      <p class="intro">${esc(c.demo.text)}</p>
      <div class="guide-hint">${esc(c.demo.hint)}</div>
      <button class="button demo-play" type="button" data-play="${esc(c.demo.play)}" data-stop="${esc(c.demo.stop)}" data-again="${esc(c.demo.again)}" hidden>${esc(c.demo.play)}</button>
    </div>
    <div class="demo-shop">${shop(c.demo)}</div>
    <p class="visually-hidden test-result" role="status"></p>
  </section>

  <section class="how band" id="how" aria-labelledby="how-title">
    <div class="how-title"><p class="eyebrow">${esc(c.how.eyebrow)}</p><h2 id="how-title">${esc(c.how.headline)}</h2></div>
    <ol class="steps">
      ${each(c.how.steps, (step) => `<li><h3>${esc(step.name)}</h3><p>${esc(step.text)}</p></li>`)}
    </ol>
    <div class="report">
      <p class="eyebrow">${esc(c.how.report.platform)}</p>
      <h2 class="report-label">${esc(c.how.report.label)}</h2>
      <div class="report-card">
        <p class="tag">${esc(c.how.report.tag)}</p>
        <h3>${esc(c.how.report.name)}</h3>
        <h4>${esc(c.how.report.stepsTitle)}</h4>
        <ol>${each(c.how.report.steps, (step) => `<li>${esc(step)}</li>`)}</ol>
        <h4>${esc(c.how.report.whyTitle)}</h4>
        <p>${esc(c.how.report.why)}</p>
        <h4>Expected result</h4>
        <p>${esc(c.how.report.expected)}</p>
      </div>
    </div>
    <div class="promise">${icon('award')}<div><p class="eyebrow">Accountability</p><h3>${esc(c.how.promise)}</h3><p>${esc(c.how.commitment)}</p></div></div>
  </section>

  <section class="services band" id="services" aria-labelledby="services-title">
    <h2 id="services-title">${esc(c.services.headline)}</h2>
    <ul>
      ${each(c.services.items, (item) => `<li>
        ${icon(item.icon)}
        <h3>${esc(item.name)}</h3>
        <p>${esc(item.text)}</p>
        <a class="link" href="#contact" data-topic="${esc(item.name)}">${esc(c.services.ask)}<span class="visually-hidden">: ${esc(item.name)}</span></a>
      </li>`)}
    </ul>
  </section>

  <section class="experience band" id="experience" aria-labelledby="experience-title">
    <h2 id="experience-title">${esc(c.experience.headline)}</h2>
    <ul class="places">${place('h3')(c.experience.job)}</ul>
    <h3 class="places-title">${esc(c.experience.projectsTitle)}</h3>
    <ul class="places">${each(c.experience.projects, place('h4'))}</ul>
  </section>

  <section class="hiring band" id="hiring" aria-labelledby="hiring-title">
    <div>
      <div class="portrait"><img src="images/abhishek-semwal.png" width="896" height="1200" alt="${esc(person.photoAlt)}" loading="lazy"></div>
      <h2 id="hiring-title">${esc(c.hiring.headline)}</h2>
      <p class="intro">${esc(c.hiring.text)}</p>
      <div class="buttons">
        <a class="button" href="${esc(person.resume)}" download>${icon('down')}${esc(c.hiring.primary)}</a>
        <a class="link" href="#contact" data-topic="${esc(form.role)}">${esc(c.hiring.secondary)}</a>
        <a class="call" href="tel:+91${esc(person.phone)}">${icon('phone')} +91 ${esc(person.phone)}</a>
      </div>
    </div>
    <dl>${each(c.hiring.list, (item) => `<div><dt>${esc(item.name)}</dt>${each([item.text].flat(), (text) => `<dd>${esc(text)}</dd>`)}</div>`)}</dl>
  </section>
</main>

<footer class="contact band" id="contact" aria-labelledby="contact-title">
  <div class="contact-main">
    <div>
      <h2 id="contact-title">${esc(c.contact.headline)}</h2>
      <p class="contact-text">${esc(c.contact.text)}</p>
      <p class="contact-email"><a href="${esc(mail)}">${esc(person.email).replace('@', '<wbr>@')}</a></p>
      <ul class="contact-links">
        <li><button type="button" data-copy="${esc(person.email)}" data-done="${esc(c.contact.copied)}" hidden>${esc(c.contact.copy)}</button></li>
        <li><a href="${esc(person.linkedin)}" ${out}>LinkedIn</a></li>
        <li><a href="${esc(person.github)}" ${out}>GitHub</a></li>
        <li><a href="${esc(person.resume)}" download>Résumé (PDF)</a></li>
      </ul>
    </div>
    <form data-email="${esc(person.email)}" hidden>
      <label for="topic">${esc(form.topic)}</label>
      <div class="choice"><select id="topic" name="topic">${each([...c.services.items.map((item) => item.name), form.role, form.other], (name) => `<option>${esc(name)}</option>`)}</select></div>
      <label for="name">${esc(form.name)}</label>
      <input id="name" name="name" autocomplete="name" required pattern=".*\\S.*" maxlength="120">
      <label for="link">${esc(form.link)}</label>
      <input id="link" name="link" maxlength="500" inputmode="url" autocomplete="url">
      <label for="message">${esc(form.message)}</label>
      <textarea id="message" name="message" rows="4" maxlength="1200"></textarea>
      <button class="button" type="submit">${esc(form.send)}</button>
      <p>${esc(form.note)}</p>
    </form>
  </div>
  <p class="contact-foot"><span>${esc(person.name)}, ${esc(person.location)}</span><a href="#top">Back to top ${icon('up')}</a></p>
</footer>
</body>
</html>
`;
}
