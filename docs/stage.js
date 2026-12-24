import { punches } from './punches.js?v=129cf6485f';

const story = document.querySelector('.story');
const scenes = JSON.parse(story.dataset.scenes);
const scene = story.querySelector('.scene');
const frame = story.querySelector('.avatar-frame');
const dots = [...story.querySelectorAll('.scene-index button')];
const caption = story.querySelector('.caption');
const speech = story.querySelector('.speech span');
const playback = story.querySelector('#playback');
const replay = story.querySelector('#replay');
const poster = story.querySelector('.poster');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 66rem)');
const transport = story.querySelector('.transport');
const lab = document.querySelector('.lab-actor');
const sequence = punches(scene, scenes[0], caption, speech);
const clamp = n => Math.min(1, Math.max(0,n));
let selected = 0;
let lap = 0;
let playing = !motion.matches;
let player;

function show(index, manual = false) {
  lap = 0;
  selected = (index + scenes.length) % scenes.length;
  const current = scenes[selected];
  dots.forEach((dot, i) => dot.setAttribute('aria-pressed', i === selected));
  caption.setAttribute('aria-live', manual ? 'polite' : 'off');
  caption.textContent = current.caption;
  if (!poster.hidden) poster.src = dots[selected].dataset.poster;
  speech.textContent = current.hit;
  scene.dataset.clip = current.clip;
  scene.classList.remove('impact','punching');
  player?.select(current);
}

function setPlaying(value) {
  playing = value;
  playback.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
  story.classList.toggle('paused', !playing);
  player?.sync();
}

dots.forEach((dot, i) => dot.addEventListener('click', () => show(i, true)));
story.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => show(selected + Number(button.dataset.step), true));
});
playback.addEventListener('click', () => setPlaying(!playing));
replay.addEventListener('click', () => {
  setPlaying(true);
  show(0,true);
});
transport.addEventListener('click', () => {
  if (wide.matches && scrollY > 20) window.scrollTo({top:0,behavior:'instant'});
});
motion.addEventListener('change', () => {
  setPlaying(!motion.matches);
  show(selected);
  player?.layout();
});
show(0);
setPlaying(playing);
story.querySelector('.transport').hidden = false;
caption.hidden = false;

// Orthographic framing in meters: height, center X/Y, yaw, playback rate.
const shots = {
  'bug-found': [2.16, -.43, .985, -.78, 1.16],
  facepalm: [2.26, -.10, 1.01, -.40, .95],
  boxing: [2.22, -.23, 1.01, -.33, 1.34],
  inspect: [2.58, 0, 1.04, -.82, .51],
  cheering: [2.40, -.13, 1.1, -.36, 1.1]
};

async function createPlayer() {
  const canvas = frame.querySelector('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return;
  const [T, { GLTFLoader }] = await Promise.all([
    import('three'), import('./vendor/three/loaders/GLTFLoader.js')
  ]);
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const world = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .01, 12);
  const { scene: model, animations } = await new GLTFLoader().loadAsync(story.dataset.model);
  const key = new T.DirectionalLight(0xfff4e2, 2.15);
  key.position.set(-3, 5, 4);
  const rim = new T.DirectionalLight(0xffedd2, 2.6);
  rim.position.set(3, 3, -3);
  world.add(model, new T.HemisphereLight(0xf4faff, 0xffe7dd, 1.8), key, rim);
  const mixer = new T.AnimationMixer(model);
  const clip = name => mixer.clipAction(T.AnimationClip.findByName(animations, name));
  const bone = name => model.getObjectByName(name);
  const hands = ['Left', 'Right'].map(side => bone(side+'HandMiddle1'));
  const point = new T.Vector3();
  const ground = frame.querySelector('.ground');
  const hips = bone('Hips');
  const torso = bone('Spine2');
  const head = bone('Head');
  let current, action, speed, elapsed, last, request, beat;
  let visible = true, labVisible = false, lost = false, docked = false, following = false;

  function aim([height,x,y,yaw]) {
    model.rotation.y = yaw;
    model.position.set(0,0,0);
    camera.position.set(x,y,5);
    camera.top = height/2;
    camera.right = height*5/9;
    camera.bottom = -camera.top;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function sample(seconds) {
    action.time = seconds;
    mixer.update(0);
    model.updateMatrixWorld(true);
  }
  function project(seconds,i) {
    sample(seconds);
    hands[i%2].getWorldPosition(point).project(camera);
    // Line up the enlarged target with the striking knuckles.
    return {x:300*(1+point.x)-51, y:270*(1-point.y)};
  }
  function render() {
    renderer.render(world,camera);
    hips.getWorldPosition(point);
    const lift = Math.max(0,point.y-1);
    point.y = -.012;
    point.project(camera);
    ground.style.left = (1+point.x)*50 + '%';
    ground.style.top = (1-point.y)*50 + '%';
    ground.style.opacity = Math.max(.18, .85-lift);
  }
  function paint() {
    sequence.rain(elapsed);
    if (current.targets) {
      sample(sequence.pose(elapsed));
      sequence.draw(elapsed);
    } else {
      sample(elapsed);
      const index = current.beats.findLastIndex(t => t <= elapsed);
      if (beat !== index) {
        beat = index;
        speech.textContent = index < 0 ? current.intro : current.hit;
        scene.classList.remove('impact');
        if (index >= 0) {
          void scene.offsetWidth;
          scene.classList.add('impact');
        }
      }
    }
    render();
  }
  function bindScene() {
    mixer.stopAllAction();
    aim(shots[current.clip]);
    action = clip(current.clip).reset().play();
    if (current.targets) sequence.start(project, lap);
    paint();
    if (!playing && !current.targets) speech.textContent = current.hit;
  }
  function select(next) {
    current = next;
    speed = shots[next.clip][4];
    elapsed = playing ? 0 : current.targets ? sequence.contact - .01 : next.pose;
    beat = null;
    if (!docked) bindScene();
    sync();
  }

  // Render the same character beside each chapter, using the first standing
  // pose for walking and the actual facepalm and cheer for shop results.
  let scrollSpeed = 0, previousY = scrollY, step = 0, pointer = 0, turn = -.6, gesture = 0;
  let guideClip = '', guideTime = 0, rest = [];
  const axis = new T.Vector3(1,0,0);
  const turnBone = new T.Quaternion();
  const inverse = new T.Quaternion();
  const legs = [bone('LeftUpLeg'),bone('RightUpLeg')];
  const arms = [bone('LeftArm'),bone('RightArm')];
  function swing(joint, amount, direction = axis) {
    joint.parent.getWorldQuaternion(inverse).invert();
    const local = point.copy(direction).applyQuaternion(inverse);
    joint.quaternion.premultiply(turnBone.setFromAxisAngle(local,amount));
  }
  const forward = new T.Vector3(0,0,1);
  function guide(dt) {
    const chapter = document.body.dataset.chapter;
    const testing = chapter === 'bug-lab' || frame.parentElement === lab;
    const reaction = testing && document.querySelector('.shop .caught.broken') ? 'facepalm'
      : testing && document.querySelector('.shop.complete') ? 'cheering' : 'stand';
    if (guideClip !== reaction) {
      mixer.stopAllAction();
      guideClip = reaction;
      guideTime = 0;
      action = clip(reaction === 'stand' ? 'facepalm' : reaction).reset().play();
      sample(0);
      rest = [hips,torso,head,...arms,...legs].map(joint => [joint,joint.quaternion.clone()]);
    }
    guideTime += dt;
    gesture += ((testing || chapter === 'how' || chapter === 'services' ? 1 : 0) - gesture) * (1-Math.exp(-dt*5));
    const walk = Math.min(1,Math.abs(scrollSpeed)*.11);
    scrollSpeed *= Math.exp(-dt*6);
    step += dt*10*walk;
    turn += ((chapter === 'contact' ? -.18 : -.73) + pointer*.25 - turn) * (1-Math.exp(-dt*5));
    aim([2.36,0,1.05,turn]);
    if (reaction !== 'stand') {
      sample(Math.min(guideTime, reaction === 'facepalm' ? 1.55 : 6.2));
    } else {
      rest.forEach(([joint,q]) => joint.quaternion.copy(q));
      const stride = Math.sin(step)*walk;
      const breath = Math.sin(guideTime*2);
      model.position.y = .02*Math.abs(stride) + .003*breath;
      head.rotateY(pointer*.37);
      torso.rotateX(.012*breath);
      [0,1].forEach(i => {
        const side = i===0 ? 1 : -1;
        swing(legs[i],side*stride*.32);
        swing(arms[i],-side*stride*.25 + .03*breath);
      });
      swing(arms[1],-1.08*gesture,forward);
    }
    render();
  }

  function tick(now) {
    const dt = Math.min(.09, (now-last)/1000);
    if (dt >= 1/61) {
      last = now;
      if (docked) guide(dt);
      else {
        elapsed += dt*speed;
        if (elapsed >= (current.targets ? sequence.duration : action.getClip().duration)) {
          if (current.targets) {
            lap++;
            select(current);
          } else show(selected+1);
          return;
        }
        paint();
      }
    }
    request = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(request);
    if (playing && !lost && (visible || following || docked) && !document.hidden && action) {
      last = performance.now();
      request = requestAnimationFrame(tick);
    }
  }
  function dock(next) {
    if (next === docked) return;
    docked = next;
    if (docked) {
      guideClip = '';
      guide(0);
    } else bindScene();
  }
  function position() {
    if (!following) return;
    const rect = scene.getBoundingClientRect();
    const t = clamp(scrollY / Math.max(300, rect.height*.86));
    const mix = t*t*(3-2*t);
    const size = Math.min(innerWidth*.40,innerHeight*.77,710);
    const left = rect.left + (innerWidth*.837 - size/2 - rect.left)*mix;
    const top = (rect.top + scrollY)*(1-mix) + (innerHeight*.91-size*.9)*mix;
    const scale = 1+(size/rect.width-1)*mix;
    frame.style.transform = `translate3d(${left}px,${top}px,0) scale(${scale})`;
    scene.style.transform = t < .34 ? `translate(${left-rect.left}px,${top-rect.top}px) scale(${scale})` : '';
    story.style.setProperty('--fade',1-clamp(t*3));
    transport.inert = t >= .33;
    dock(t > .33);
  }
  function layout() {
    following = wide.matches && !motion.matches && !lost;
    document.body.classList.toggle('guided',following);
    document.body.classList.toggle('inline-guide', !following && !motion.matches && !lost);
    if (following) {
      if (frame.parentElement !== document.body) document.body.append(frame);
      frame.style.width = scene.clientWidth + 'px';
    } else {
      const inLab = !visible && labVisible && !motion.matches && !lost;
      if (inLab) lab.append(frame);
      else if (frame.parentElement !== scene) scene.insertBefore(frame,scene.querySelector('.collisions'));
      frame.removeAttribute('style');
      scene.style.removeProperty('transform');
      story.style.removeProperty('--fade');
      transport.inert = false;
      dock(inLab);
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(scene.clientWidth,scene.clientHeight,false);
    position();
    if (action) render();
    sync();
  }
  addEventListener('scroll', () => {
    scrollSpeed = scrollY - previousY;
    previousY = scrollY;
    position();
  }, {passive:true});
  addEventListener('pointermove', e => { pointer = clamp(e.clientX/innerWidth)*2-1; }, {passive:true});
  addEventListener('resize',layout);
  new ResizeObserver(layout).observe(scene);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (following) sync();
    else layout();
  }).observe(scene);
  new IntersectionObserver(([entry]) => {
    labVisible = entry.isIntersecting;
    if (!following) layout();
  }).observe(document.querySelector('.demo-head'));
  document.addEventListener('visibilitychange',sync);
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    sync();
    poster.src = dots[selected].dataset.poster;
    poster.hidden = false;
    canvas.hidden = playback.hidden = replay.hidden = true;
    scene.classList.remove('punching');
    layout();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    show(selected);
    reveal();
  });
  function reveal() {
    canvas.hidden = playback.hidden = replay.hidden = false;
    poster.hidden = true;
    layout();
  }

  player = {select,sync,layout};
  show(selected);
  reveal();
}

createPlayer().catch(error => {
  player = null;
  console.warn('Using the static QA story.',error);
});
