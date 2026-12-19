// "Where does it hurt?": a muscle figure that zooms to the chosen area and fades to the bones underneath.
// Every figure shares one 1200 x 2200 canvas, centred on x = 600. Uses wa() from site.js.
(() => {
  const root = document.querySelector('[data-mapper]');
  if (!root) return;

  const IMG = 'assets/img/anatomy/';
  const W = 1200, H = 2200, MID = 600;

  // at: the joint on the muscle figure, [distance from the centre line, y].
  // bone: the same joint on the skeleton, [image left, image right]; turn: degrees needed to follow the limb;
  // keep: the part of the skeleton's width to use, so that a nearby arm or leg does not show up twice.
  // span: how much of the body the close-up shows; r: size of the X-ray window; hot: size of the sore spot.
  // labels: [text, distance outwards from the joint, distance down].
  const areas = {
    neck: {
      name: 'Neck', title: 'Neck pain', ask: 'neck pain', view: 'back', at: [0, 330], bone: [[600, 330]], r: 190, hot: 75, span: 760,
      labels: [['Base of the skull', 0, -105], ['Cervical spine (C1–C7)', 0, 5]],
      text: 'A stiff neck, pain when you turn your head, or headaches that start at the base of the skull.',
      list: ['Neck strain', 'Posture strain from phone or laptop', 'Trapped nerve', 'Tension headaches'],
      sessions: 'Usually 4 to 6 sessions, plus posture exercises.',
    },
    shoulder: {
      name: 'Shoulder', title: 'Shoulder pain', ask: 'shoulder pain', view: 'front', at: [255, 450], bone: [[380, 455], [830, 462]], r: 190, hot: 80, span: 780,
      labels: [['Collarbone', -110, -84], ['Shoulder joint', 0, 0]],
      text: 'A shoulder that will not lift past your head, hurts at night, or catches when you reach behind you.',
      list: ['Frozen shoulder', 'Rotator cuff injury', 'Shoulder impingement', 'After a dislocation'],
      sessions: 'Frozen shoulder takes longer: often 8 to 12 sessions.',
    },
    elbow: {
      name: 'Elbow', title: 'Elbow pain', ask: 'elbow pain', view: 'front', at: [306, 800], bone: [[284, 786], [902, 792]], turn: [12, -4], keep: [[0, 400], [800, 1200]], r: 135, hot: 70, span: 720,
      labels: [['Upper arm bone', -36, -88], ['Elbow joint', 0, 0]],
      text: 'Pain on the outside or inside of the elbow when you grip, lift or twist.',
      list: ['Tennis elbow', "Golfer's elbow", 'Tendon strain', 'After a fracture'],
      sessions: 'Usually 4 to 8 sessions. Shockwave may be added.',
    },
    wrist: {
      name: 'Wrist & hand', title: 'Wrist and hand pain', ask: 'wrist and hand pain', view: 'front', at: [470, 1130], bone: [[272, 1105], [988, 1072]], turn: [22, -8], keep: [[0, 378], [840, 1200]], r: 165, hot: 75, span: 720,
      labels: [['Forearm bones', -62, -120], ['Wrist bones', 0, 10]],
      text: 'Numb or tingling fingers, a thumb that hurts when you lift, or a weak grip.',
      list: ['Carpal tunnel syndrome', 'Thumb tendon pain', 'Trigger finger', 'After a wrist fracture'],
      sessions: 'Usually 4 to 6 sessions, with exercises for home.',
    },
    upperback: {
      name: 'Upper back', title: 'Upper back pain', ask: 'upper back pain', view: 'back', at: [0, 560], bone: [[600, 560]], r: 290, hot: 110, span: 900,
      labels: [['Shoulder blade', 195, -70], ['Thoracic spine', 0, -10]],
      text: 'Tightness between the shoulder blades, often after long hours at a desk or behind the wheel.',
      list: ['Muscle spasm', 'Posture strain', 'Stiff joints between the ribs and spine', 'Trigger points'],
      sessions: 'Usually 3 to 6 sessions.',
    },
    lowerback: {
      name: 'Lower back', title: 'Lower back pain and sciatica', ask: 'lower back pain', view: 'back', at: [0, 860], bone: [[596, 850]], r: 270, hot: 105, span: 880,
      labels: [['Lumbar spine (L1–L5)', 0, -60], ['Disc', 0, 42], ['Sacrum', 0, 120]],
      text: 'Low back pain, pain that runs down the leg, or a back that locks after lifting.',
      list: ['Slip disc', 'Sciatica', 'Muscle spasm', 'Posture strain from desk work'],
      sessions: 'Usually 4 to 10 sessions: IFT, manual therapy, then strength.',
      alert: 'New numbness around the groin, or trouble controlling your bladder or bowel? Go to hospital now.',
    },
    hip: {
      name: 'Hip', title: 'Hip pain', ask: 'hip pain', view: 'front', at: [155, 1025], bone: [[450, 1015], [748, 1012]], keep: [[386, 820], [386, 820]], r: 210, hot: 85, span: 820,
      labels: [['Hip joint', 0, 0], ['Thigh bone', -4, 150]],
      text: 'Pain in the groin or the side of the hip when you walk, climb stairs or lie on that side.',
      list: ['Hip osteoarthritis', 'Hip bursitis', 'Groin strain', 'After hip replacement'],
      sessions: 'Usually 6 to 10 sessions.',
    },
    knee: {
      name: 'Knee', title: 'Knee pain', ask: 'knee pain', view: 'front', at: [86, 1532], bone: [[518, 1552], [672, 1552]], keep: [[0, 600], [600, 1200]], r: 185, hot: 72, span: 720,
      labels: [['Kneecap (patella)', 0, 0], ['Meniscus', 38, 42], ['Shin bone (tibia)', 0, 145]],
      text: 'Pain at the front of the knee, stiffness after sitting, or a knee that gives way on the stairs.',
      list: ['Osteoarthritis', 'ACL and meniscus injury', 'Patellar tendon pain', 'After knee surgery'],
      sessions: 'Usually 4 to 8 sessions, with exercises for home.',
    },
    calf: {
      name: 'Calf', title: 'Calf pain', ask: 'calf pain', view: 'back', at: [84, 1640], soft: true, r: 150, hot: 95, span: 820,
      labels: [['Calf muscle', 0, 0], ['Achilles tendon', 8, 250]],
      text: 'A sudden pull when you push off, cramps at night, or a tight calf that will not stretch.',
      list: ['Calf strain', 'Muscle tightness and cramps', 'Achilles tendon pain', 'Overuse from running'],
      sessions: 'Usually 3 to 6 sessions, then a return-to-running plan.',
      alert: 'One calf suddenly swollen, warm and painful? See a doctor the same day before any massage.',
    },
    foot: {
      name: 'Ankle & foot', title: 'Ankle and foot pain', ask: 'ankle and foot pain', view: 'front', at: [98, 1975], bone: [[548, 1995], [650, 1995]], keep: [[0, 597], [600, 1200]], r: 210, hot: 78, span: 720,
      labels: [['Shin bone (tibia)', 0, -120], ['Ankle joint', 0, 12]],
      text: 'Heel pain on the first steps of the morning, or an ankle that keeps rolling.',
      list: ['Plantar fasciitis', 'Ankle sprain', 'Achilles tendon pain', 'Flat foot pain'],
      sessions: 'Shockwave often helps within 3 to 5 sessions.',
    },
    sport: {
      name: 'Sports injury', title: 'Sports injury', ask: 'a sports injury', view: 'front', whole: 'muscle',
      text: 'Hamstring pulls, groin strains and the knocks of a season on the field or court.',
      list: ['Muscle strain and tear', 'Ligament sprain', 'Return-to-play testing', 'Sports massage'],
      sessions: 'A plan built around your next match.',
    },
    stroke: {
      name: 'Stroke & nerves', title: 'Stroke and nerve conditions', ask: 'a stroke or nerve condition', view: 'front', whole: 'muscle', noFeel: true,
      text: 'Rehabilitation for weakness on one side, trouble walking, or a face that has dropped on one side.',
      list: ['Stroke rehabilitation', "Bell's palsy", "Parkinson's disease", 'Balance and walking problems'],
      sessions: 'A longer programme, at the centre or at home.',
      alert: 'Face drooping, arm weakness or slurred speech that has just started? Call 999 now. Do not wait for an appointment.',
    },
    surgery: {
      name: 'After surgery', title: 'Recovery after surgery', ask: 'recovery after surgery', view: 'front', whole: 'bone', noFeel: true,
      text: "Getting strength and movement back after an operation, following your surgeon's instructions.",
      list: ['Knee or hip replacement', 'ACL reconstruction', 'Fracture fixation', 'Spine surgery'],
      sessions: 'The plan depends on the operation. Please bring your surgery report.',
    },
  };
  // the dots shown on each side of the figure
  const dots = {
    front: ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'foot'],
    back: ['neck', 'upperback', 'lowerback', 'calf'],
  };

  const $ = (s) => root.querySelector(s);
  const stage = $('.bm-stage'), figure = $('.bm-figure'), tags = $('.bm-tags'), spots = $('.bm-spots'), panel = $('.bm-panel');
  const full = $('.bm-full'), cut = $('.bm-cut'), bones = $('.bm-bones');
  const lenses = [...root.querySelectorAll('.bm-lens')];
  const glows = [...root.querySelectorAll('.bm-glow')];
  const buttons = [...root.querySelectorAll('[data-area]')];
  const viewButtons = [...root.querySelectorAll('[data-view]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 63.99em)');
  const state = { area: null, view: 'front', side: null, feel: [] };
  let timer;

  // the patient's own left or right: mirrored when we look at the front
  const sideOf = (x) => ((x < MID) === (state.view === 'front') ? 'right' : 'left');
  const paired = (a) => !!a.at && a.at[0] !== 0;

  // the joints to show: one on the centre line, or one or both sides
  const joints = (a) => {
    if (!a.at) return [];
    const all = (paired(a) ? [-1, 1] : [1]).map((s, i) => ({
      s, x: MID + s * a.at[0], y: a.at[1], bone: a.bone?.[i], turn: a.turn?.[i] || 0, keep: a.keep?.[i] || [0, W],
    }));
    if (!paired(a) || !state.side || state.side === 'both') return all;
    return all.filter((j) => sideOf(j.x) === state.side);
  };

  const place = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    const a = areas[state.area];
    let f;
    if (!a || a.whole) {
      const room = h - (phone.matches && state.area ? 24 : 140); // space for the buttons at the top and bottom
      const k = Math.min(room / H, (w - 24) / W);
      f = { k, x: w / 2 - MID * k, y: (h - H * k) / 2 };
    } else {
      const js = joints(a);
      const cx = js.reduce((n, j) => n + j.x, 0) / js.length;
      const wide = js.length > 1 ? 2 * a.at[0] + a.r * 2 : a.r * 2.6;
      const k = Math.min(h / a.span, w / wide);
      f = { k, x: w / 2 - cx * k, y: Math.min(24, Math.max(h - H * k - 12, h / 2 - a.at[1] * k)) };
    }
    figure.style.transform = `translate(${f.x}px, ${f.y}px) scale(${f.k})`;
    return f;
  };

  const setMask = (el, value) => { el.style.webkitMaskImage = value; el.style.maskImage = value; };
  const circle = (j, r, from, mid, to) => `radial-gradient(circle ${r}px at ${j.x}px ${j.y}px, ${from} ${mid}%, ${to} 100%)`;

  const drawTags = (f) => {
    tags.innerHTML = '';
    const a = areas[state.area];
    const js = joints(a);
    const j = js[js.length - 1]; // one joint only, so the picture stays readable
    const w = stage.clientWidth, h = stage.clientHeight;
    a.labels.forEach(([text, out, down], i) => {
      const px = f.x + (j.x + j.s * out) * f.k, py = f.y + (j.y + down) * f.k;
      const ty = Math.min(h - 80, Math.max(80, py + (i - (a.labels.length - 1) / 2) * 34));
      const line = document.createElement('i');
      const tag = document.createElement('span');
      tag.className = 'bm-tag';
      tag.textContent = text;
      tag.style.top = `${ty}px`;
      tags.append(line, tag);
      const dx = w - 12 - tag.offsetWidth - px, dy = ty - py;
      line.className = 'bm-line';
      line.style.cssText = `left:${px}px;top:${py}px;width:${Math.hypot(dx, dy)}px;rotate:${Math.atan2(dy, dx)}rad`;
    });
  };

  const drawSpots = (f) => {
    spots.innerHTML = '';
    if (state.area) return;
    for (const key of dots[state.view]) {
      const a = areas[key];
      for (const s of paired(a) ? [-1, 1] : [1]) {
        const x = MID + s * a.at[0];
        const b = document.createElement('button');
        b.type = 'button';
        b.tabIndex = -1; // the named list offers the same choices to keyboards and screen readers
        b.className = 'bm-spot';
        b.title = a.name;
        b.style.left = `${f.x + x * f.k}px`;
        b.style.top = `${f.y + a.at[1] * f.k}px`;
        b.addEventListener('click', () => select(key, paired(a) ? sideOf(x) : null));
        spots.append(b);
      }
    }
  };

  const reveal = (f) => {
    const a = areas[state.area];
    const js = a ? joints(a) : [];
    if (!js.length) return;
    lenses.forEach((el, i) => {
      const j = js[i % 2]; // two bone windows first, then their two sore spots on top
      const hot = i > 1;
      el.hidden = !j || (a.soft && !hot);
      if (el.hidden) return;
      const img = el.firstElementChild;
      const [bx, by] = j.bone || [j.x, j.y];
      img.src = `${IMG}${a.soft ? 'muscle' : 'bone'}-${a.view}.webp`;
      img.style.transformOrigin = `${bx}px ${by}px`;
      img.style.transform = `translate(${j.x - bx}px, ${j.y - by}px) rotate(${j.turn}deg)`;
      img.style.clipPath = `inset(0 ${W - j.keep[1]}px 0 ${j.keep[0]}px)`;
      // with both sides showing, each window stops at the centre line
      el.style.clipPath = js.length > 1 ? `inset(0 ${j.s < 0 ? MID : 0}px 0 ${j.s > 0 ? MID : 0}px)` : '';
      setMask(el, circle(j, hot ? a.hot : a.r, '#000', hot ? 35 : 62, 'transparent'));
    });
    glows.forEach((g, i) => {
      g.hidden = !js[i];
      if (js[i]) g.style.cssText = `left:${js[i].x}px;top:${js[i].y}px;width:${a.hot * 2.6}px;height:${a.hot * 2.6}px`;
    });
    // thin the muscles inside the X-ray window; a single leg leaves the other one untouched
    const windows = js.map((j) => circle(j, a.r, 'rgb(0 0 0 / 0.08)', 60, '#000'));
    const oneLeg = js.length === 1 && (state.area === 'knee' || state.area === 'foot');
    if (oneLeg) windows.push(`linear-gradient(to ${js[0].s < 0 ? 'right' : 'left'}, transparent 50%, #000 50%)`);
    cut.classList.toggle('is-union', oneLeg);
    setMask(cut, a.soft ? 'none' : windows.join(', '));
    stage.classList.add('is-xray');
    drawTags(f);
  };

  // "quick" skips the pause between zooming in and the X-ray
  const draw = (quick) => {
    clearTimeout(timer);
    // first load and resizing: put the figure in place without gliding there
    if (quick) figure.style.transition = 'none';
    const f = place();
    if (quick) { figure.getBoundingClientRect(); figure.style.transition = ''; }
    stage.classList.remove('is-xray');
    stage.classList.toggle('is-bones', areas[state.area]?.whole === 'bone');
    tags.innerHTML = '';
    drawSpots(f);
    if (quick || calm.matches) reveal(f);
    else timer = setTimeout(reveal, 550, f);
  };

  const setView = (view) => {
    if (view === state.view) return;
    state.view = view;
    viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    const swap = () => {
      full.src = cut.src = `${IMG}muscle-${state.view}.webp`;
      figure.classList.remove('is-turning');
    };
    if (calm.matches) swap();
    else { figure.classList.add('is-turning'); setTimeout(swap, 220); }
  };

  // ---------- answer panel ----------
  const words = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const message = () => {
    const where = { left: ' on the left side', right: ' on the right side', both: ' on both sides', middle: ' in the middle' }[state.side] || '';
    const feel = state.feel.length ? ` It feels ${words(state.feel)}.` : '';
    return `Hi OSP, I need help with ${areas[state.area].ask}${where}.${feel} Can I book an assessment?`;
  };
  const choices = (legend, name, options) => `<fieldset class="bm-ask"><legend>${legend}</legend><div>${options
    .map(([v, t]) => `<button type="button" data-${name}="${v}" aria-pressed="${name === 'side' && state.side === v}">${t}</button>`).join('')}</div></fieldset>`;
  const link = () => { panel.querySelector('.bm-answer .button-wa').href = wa(message()); };

  const fill = () => {
    const a = areas[state.area];
    const sides = [['left', 'Left'], ['right', 'Right'], paired(a) ? ['both', 'Both'] : ['middle', 'Middle']];
    const feels = [['sharp', 'Sharp'], ['dull', 'Dull'], ['stiff', 'Stiff'], ['numb', 'Numb'], ['swollen', 'Swollen'], ['weak', 'Weak']];
    panel.querySelector('.bm-answer').innerHTML = `
      <h3>${a.title}</h3>
      ${a.alert ? `<p class="bm-alert">${a.alert}</p>` : ''}
      <p>${a.text}</p>
      <ul>${a.list.map((x) => `<li>${x}</li>`).join('')}</ul>
      <p class="sessions">${a.sessions}</p>
      ${a.at ? choices('Which side?', 'side', sides) : ''}
      ${a.noFeel ? '' : choices('What does it feel like?', 'feel', feels)}
      <a class="button button-wa" target="_blank" rel="noopener"><svg class="i i-fill"><use href="#i-wa"/></svg>Send this on WhatsApp</a>
      <p class="bm-note">You can edit the message before you send it.</p>`;
    link();
  };

  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-side], [data-feel]');
    if (!b) return;
    const { side, feel } = b.dataset;
    if (side) {
      state.side = state.side === side ? null : side;
      panel.querySelectorAll('[data-side]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.side === state.side)));
      if (paired(areas[state.area])) draw();
    } else {
      state.feel = state.feel.includes(feel) ? state.feel.filter((x) => x !== feel) : [...state.feel, feel];
      b.setAttribute('aria-pressed', String(state.feel.includes(feel)));
    }
    link();
  });

  // ---------- choosing an area ----------
  const sheet = (open) => document.documentElement.classList.toggle('bm-sheet', open);

  const select = (key, side = null) => {
    Object.assign(state, { area: key, side, feel: [] });
    setView(areas[key].view);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.area === key)));
    root.classList.add('has-area');
    fill();
    panel.scrollTop = 0;
    if (phone.matches) {
      sheet(true);
      const top = stage.getBoundingClientRect().top + scrollY - document.querySelector('.site-head').offsetHeight - 8;
      scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
    }
    draw();
  };
  const reset = () => {
    Object.assign(state, { area: null, side: null, feel: [] });
    buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    root.classList.remove('has-area');
    sheet(false);
    draw();
  };

  buttons.forEach((b) => b.addEventListener('click', () => select(b.dataset.area)));
  viewButtons.forEach((b) => b.addEventListener('click', () => { setView(b.dataset.view); reset(); }));
  const leave = () => {
    const from = buttons.find((b) => b.dataset.area === state.area);
    reset();
    from?.focus({ preventScroll: true });
  };
  root.querySelectorAll('[data-bm-reset]').forEach((b) => b.addEventListener('click', leave));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.area && root.contains(document.activeElement)) leave(); });

  // the phone sheet belongs to this section only
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && state.area && phone.matches) reset(); }).observe($('.mapper'));

  // fetch the other figures shortly before the section is reached
  const warm = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    warm.disconnect();
    bones.src = `${IMG}bone-front.webp`;
    ['bone-back', 'muscle-back'].forEach((n) => { new Image().src = `${IMG}${n}.webp`; });
  }, { rootMargin: '600px' });
  warm.observe(stage);

  draw(true);
  new ResizeObserver(() => draw(true)).observe(stage);
})();
