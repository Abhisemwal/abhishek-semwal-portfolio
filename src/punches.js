// The gloves and the falling graphics share one clock. Each timestamp below
// maps a moment in the presentation to the matching pose in the original GLB.
export function punches(scene, {targets, alternates}, caption, speech) {
  const layer = scene.querySelector('.collisions');
  const falling = layer.querySelector('.falling');
  const sprite = layer.querySelector('#defect');
  const shards = [...layer.querySelectorAll('.piece')];
  const fragments = layer.querySelector('.fragments');
  const strike = layer.querySelector('.strike');
  const word = strike.querySelector('text');
  const drops = [...layer.querySelectorAll('.rain > g')];
  const spacing = 1.62;
  const first = 1.26;
  const hits = targets.map((target, i) => ({...target, at: first + spacing * i}));
  const last = hits.at(-1);
  const scale = 1.3;
  let round = 0;
  // Keep the central lane clear for the avatar and each full-size target.
  function rain(seconds) {
    drops.forEach((drop, i) => {
      const t = (seconds / (2.7 + (i%3)*.48) + [0,.24,.41,.62,.78,.94][i]) % 1;
      const x = [52,510,113,478,173,550][i] + Math.sin(t*5+i)*13;
      const y = -45 + 640*(.48*t+.52*t*t);
      const size = [.55,.53,.46,.54,.62,.46][i];
      const fadeTop = (y - (i%2 ? 150 : i===4 ? 265 : 0)) / 55;
      drop.style.opacity = .68 * clamp(Math.min(fadeTop,(510-y)/85));
      drop.setAttribute('transform', `translate(${x} ${y}) scale(${size}) rotate(${t*80-40})`);
    });
  }
  const clamp = n => Math.min(1, Math.max(0, n));
  let previous = -1;
  let called = false;
  let points;

  function pose(seconds) {
    const i = hits.findLastIndex(hit => seconds >= hit.at);
    if (i < 0) return hits[0].beat * seconds / first;
    const age = seconds - hits[i].at;
    if (i === hits.length - 1) return last.beat + Math.max(0, age - .1) * .54;
    // Brief hold at contact, recover, then accelerate into the next strike.
    const progress = clamp((age - .09) / (spacing - .09));
    return hits[i].beat + (hits[i + 1].beat - hits[i].beat) * progress;
  }

  function draw(seconds) {
    const i = Math.min(hits.length - 1, Math.max(0, Math.floor((seconds - first + .93) / spacing)));
    const target = round%2 && alternates[i] ? alternates[i] : hits[i];
    const {x,y} = points[i];
    const age = seconds - hits[i].at;
    if (previous !== i) {
      previous = i;
      called = false;
      sprite.setAttribute('href', '#' + target.id);
      word.textContent = target.effect;
      speech.textContent = target.prompt;
      caption.textContent = target.caption;
      scene.classList.remove('impact');
    }
    if (age < 0) {
      const f = clamp(1 + age / .93);
      const height = -65 + (y + 65) * (.22 * f + .78 * f * f);
      const left = x - (1 - f) * (i % 2 ? -52 : 55);
      falling.setAttribute('transform', `translate(${left} ${height}) rotate(${(i % 2 ? 1 : -1) * (9 + (1 - f) * 34)}) scale(${scale})`);
      falling.style.opacity = clamp((height + 9) / 54);
      strike.style.opacity = fragments.style.opacity = '0';
      return;
    }

    if (!called) {
      called = true;
      speech.textContent = target.call;
      scene.classList.add('impact');
    }
    falling.style.opacity = '0';
    const t = clamp(age / .66);
    fragments.style.opacity = 1 - t * t;
    if (t < 1) {
      shards.forEach((piece, n) => {
        const angle = (n - 2.5) * Math.PI / 4;
        const speed = n % 2 ? 152 : 116;
        const dx = (Math.cos(angle) * speed - 45) * t;
        const dy = (Math.sin(angle) * speed - 92) * t + 205 * t * t;
        const spin = (n % 2 ? -1 : 1) * t * (108 + n * 15);
        piece.setAttribute('transform', `translate(${x+dx} ${y+dy}) rotate(${spin}) scale(${scale*(1-.78*t)})`);
      });
    }
    const size = 1.18 * Math.min(1, age * 12) * (1.06 - t * .35);
    strike.setAttribute('transform', `translate(${x-12} ${y-7}) rotate(-12) scale(${size})`);
    strike.style.opacity = clamp((.54 - age) * 6);
  }

  return {
    duration: last.at + 1.94, contact: first,
    start(project, lap) {
      round = lap;
      points = hits.map(({beat},i) => project(beat,i));
      previous = -1;
      scene.classList.add('punching');
    },
    pose, draw, rain
  };
}
