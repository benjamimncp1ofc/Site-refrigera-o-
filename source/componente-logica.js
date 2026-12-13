const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const span = (v, a, b) => clamp((v - a) / (b - a || 1), 0, 1);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a, b, t) => a + (b - a) * t;
const EASE = 'cubic-bezier(.16,1,.3,1)';

class Component extends DCLogic {
  componentDidMount() {
    this.p = 0; this.bar = 0; this.tries = 0;
    this.tick = this.tick.bind(this);
    this.onResize = this.onResize.bind(this);
    this.init();
  }

  componentDidUpdate() { this.paintProps(); this.icons(); }

  componentWillUnmount() {
    this.dead = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.io) this.io.disconnect();
    window.removeEventListener('resize', this.onResize);
  }

  init() {
    if (this.dead) return;
    const q = s => document.querySelector(s);
    const el = {
      track: q('[data-el="track"]'), photo: q('[data-el="photo"]'), scrim: q('[data-el="scrim"]'),
      heroui: q('[data-el="heroui"]'), header: q('[data-el="header"]'), nav: q('[data-el="nav"]'),
      bar: q('[data-bar="progress"]'), fill: q('[data-bar="fill"]')
    };
    if (!el.track || !el.header || !el.heroui) {
      if (this.tries++ < 90) requestAnimationFrame(() => this.init());
      return;
    }
    this.el = el;
    this.px = Array.from(document.querySelectorAll('[data-px]'));
    this.paintProps();
    this.icons();
    this.runIntro();
    this.bindSpotlights();
    this.bindReveals();
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const t = document.querySelector(a.getAttribute('href'));
        if (!t) return;
        e.preventDefault();
        const y = t.getBoundingClientRect().top + window.scrollY - (t.id === 'inicio' ? 0 : 30);
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });
    window.addEventListener('resize', this.onResize);
    this.onResize();
    this.raf = requestAnimationFrame(this.tick);
  }

  runIntro() {
    const intro = document.querySelector('[data-el="intro"]');
    const inner = document.querySelector('[data-el="introInner"]');
    const skip = document.querySelector('[data-el="skip"]');
    const release = () => document.querySelectorAll('[data-gate]').forEach(n => { n.style.animationPlayState = 'running'; });
    if (!intro || this.props.intro === false) {
      if (intro) intro.remove();
      release();
      return;
    }
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(this.introT);
      intro.style.opacity = '0';
      intro.style.pointerEvents = 'none';
      if (inner) inner.style.transform = 'translateY(-16px) scale(0.99)';
      document.body.style.overflow = '';
      release();
      setTimeout(() => { if (intro.parentNode) intro.remove(); }, 1000);
    };
    this.introT = setTimeout(finish, 4200);
    intro.addEventListener('click', finish);
    if (skip) skip.addEventListener('click', finish);
  }

  icons() {
    if (window.lucide) { try { window.lucide.createIcons(); } catch (e) {} return; }
    if (!this.iconTries) this.iconTries = 0;
    if (this.iconTries++ < 40) setTimeout(() => { if (!this.dead) this.icons(); }, 250);
  }

  paintProps() {
    if (!this.el) return;
    const a = this.props.accent;
    if (a) {
      document.querySelectorAll('[data-accent="text"]').forEach(n => { n.style.color = a; });
      document.querySelectorAll('[data-accent="bg"]').forEach(n => { n.style.background = a; });
      document.querySelectorAll('[data-accent="border"]').forEach(n => { n.style.borderColor = a + '8c'; n.style.color = a; });
      document.querySelectorAll('[data-accent="fill"]').forEach(n => { n.style.background = a; });
      this.el.fill.style.background = a;
    }
    const raw = (this.props.whatsapp || '559891717286').replace(/\D/g, '');
    const num = raw.startsWith('55') ? raw : '55' + raw;
    const msg = encodeURIComponent(this.props.whatsappMessage || 'Olá, Edu Frio! Gostaria de solicitar um orçamento.');
    document.querySelectorAll('[data-wa]').forEach(n => { n.href = 'https://wa.me/' + num + '?text=' + msg; });
    this.el.bar.style.display = this.props.showProgress === false ? 'none' : '';
    if (this.el.nav) this.layoutHero(window.innerWidth);
  }

  onResize() {
    const w = window.innerWidth;
    this.el.nav.style.display = w < 880 ? 'none' : 'flex';
    this.layoutHero(w);
    const set = (k, v) => document.querySelectorAll('[data-grid="' + k + '"]').forEach(n => { n.style.gridTemplateColumns = v; });
    set('svcOuter', w < 940 ? 'minmax(0,1fr)' : 'minmax(0,0.85fr) minmax(0,1.9fr)');
    set('svcCards', w < 560 ? 'minmax(0,1fr)' : w < 1180 ? 'repeat(2,minmax(0,1fr))' : 'repeat(3,minmax(0,1fr))');
    set('whyOuter', w < 900 ? 'minmax(0,1fr)' : 'minmax(0,0.78fr) minmax(0,1.22fr)');
    set('whyInner', w < 1060 ? 'minmax(0,1fr)' : 'minmax(0,1.35fr) minmax(0,0.65fr)');
    set('howOuter', w < 940 ? 'minmax(0,1fr)' : 'minmax(0,0.9fr) minmax(0,2fr)');
    set('cfStage', w < 860 ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1.05fr)');
    set('cfCards', w < 520 ? 'minmax(0,1fr)' : 'repeat(3,minmax(0,1fr))');
    const cfStage = document.querySelector('[data-el="cfStage"]');
    const cfBox = document.querySelector('[data-el="cfMediaBox"]');
    const cfLead = document.querySelector('[data-el="cfLead"]');
    const cfTrack = document.querySelector('[data-el="cfTrack"]');
    if (cfStage && cfBox && cfTrack) {
      const narrow = w < 860;
      cfStage.style.height = narrow ? '100svh' : '100vh';
      cfStage.style.alignContent = narrow ? 'center' : '';
      cfStage.style.gridTemplateRows = narrow ? 'auto auto' : '';
      cfStage.style.direction = 'ltr';
      cfBox.style.height = narrow ? 'min(38vh,300px)' : 'min(64vh,560px)';
      cfBox.style.order = narrow ? '-1' : '';
      if (cfLead) cfLead.style.display = w < 720 ? 'none' : '';
      cfTrack.style.height = narrow ? '240vh' : '300vh';
    }
    document.querySelectorAll('[data-flowarrow]').forEach(n => { n.style.display = w < 1160 ? 'none' : 'block'; });
  }

  layoutHero(w) {
    const q = s => document.querySelector(s);
    const stage = q('[data-el="stage"]'), wrap = q('[data-el="photoWrap"]'), scrim = q('[data-el="scrim"]');
    const scrim2 = q('[data-el="scrim2"]'), row = q('[data-el="heroRow"]'), slot = document.getElementById('site-hero');
    const cta = q('[data-el="ctaTop"]'), lbl = q('[data-el="ctaTopLabel"]');
    if (!stage || !wrap || !row) return;
    const mob = w < 760;
    this.isMob = mob;
    const hdr = this.el.header, hdrLogo = hdr.querySelector('img');
    const top = mob ? 68 : 0;
    if (mob) {
      hdr.style.paddingLeft = hdr.style.paddingRight = '18px';
      if (hdrLogo) hdrLogo.style.height = '26px';
      stage.style.height = '100svh';
      wrap.style.inset = 'auto';
      wrap.style.left = '0';
      wrap.style.right = '0';
      wrap.style.top = top + 'px';
      wrap.style.height = '56.3vw';
      scrim.style.inset = 'auto';
      scrim.style.left = '0';
      scrim.style.right = '0';
      scrim.style.top = top + 'px';
      scrim.style.height = '56.3vw';
      scrim.style.background = 'linear-gradient(180deg,rgba(10,17,30,0.55) 0%,rgba(10,17,30,0.02) 22%,rgba(10,17,30,0.04) 62%,rgba(10,17,30,0.55) 92%,rgba(10,17,30,0.88) 100%)';
      scrim2.style.display = 'none';
      row.style.top = 'calc(' + top + 'px + 56.3vw)';
      row.style.bottom = '0';
      row.style.left = '20px';
      row.style.right = '20px';
      row.style.flexDirection = 'column';
      row.style.alignItems = 'flex-start';
      row.style.justifyContent = 'center';
      row.style.gap = '18px';
      if (slot) slot.setAttribute('fit', 'cover');
      if (cta) { cta.style.padding = '10px 15px'; cta.style.letterSpacing = '0.14em'; }
      if (lbl) lbl.textContent = 'Orçamento';
    } else {
      hdr.style.paddingLeft = hdr.style.paddingRight = 'clamp(20px,4vw,56px)';
      if (hdrLogo) hdrLogo.style.height = '30px';
      stage.style.height = '100vh';
      wrap.style.inset = '0';
      wrap.style.height = '';
      scrim.style.inset = '0';
      scrim.style.height = '';
      scrim.style.background = 'linear-gradient(180deg,rgba(10,17,30,0.72) 0%,rgba(10,17,30,0.12) 26%,rgba(10,17,30,0.10) 46%,rgba(10,17,30,0.72) 88%,rgba(10,17,30,0.95) 100%)';
      scrim2.style.display = '';
      row.style.top = 'auto';
      row.style.bottom = 'clamp(56px,11vh,120px)';
      row.style.left = 'clamp(20px,4vw,56px)';
      row.style.right = 'clamp(20px,4vw,56px)';
      row.style.flexDirection = 'row';
      row.style.alignItems = 'flex-end';
      row.style.justifyContent = 'space-between';
      row.style.gap = 'clamp(24px,5vw,72px)';
      if (slot) slot.setAttribute('fit', 'cover');
      if (cta) { cta.style.padding = '13px 24px'; cta.style.letterSpacing = '0.2em'; }
      if (lbl) lbl.textContent = 'Solicitar orçamento';
    }
    this.el.track.style.height = (mob ? 190 : (this.props.heroDepth === undefined ? 260 : this.props.heroDepth)) + 'vh';
    this.tuneType(mob);
  }

  comfort(vh, m) {
    if (!this.cf) {
      const q = s => document.querySelector(s);
      const track = q('[data-el="cfTrack"]');
      if (!track) return;
      this.cfp = 0;
      this.cf = {
        track: track, media: q('[data-el="cfMedia"]'), warm: q('[data-el="cfWarm"]'), cool: q('[data-el="cfCool"]'),
        flow: q('[data-el="cfFlow"]'), sweep: q('[data-el="cfSweep"]'), bar: q('[data-el="cfBar"]'),
        temp: q('[data-el="cfTemp"]'), box: q('[data-el="cfMediaBox"]'),
        rows: [q('[data-el="cfR0"]'), q('[data-el="cfR1"]'), q('[data-el="cfLead"]'), q('[data-el="cfR2"]')],
        cards: Array.from(document.querySelectorAll('[data-cfcard]')),
        states: [q('[data-el="cfState0"]'), q('[data-el="cfState1"]'), q('[data-el="cfState2"]')],
        stops: [q('[data-el="cfStop0"]'), q('[data-el="cfStop1"]'), q('[data-el="cfStop2"]')]
      };
      this.cf.rows.concat(this.cf.cards).forEach(n => { if (n) n.style.willChange = 'opacity,transform'; });
      this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    const c = this.cf;
    const r = c.track.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) return;
    const raw = clamp(-r.top / ((r.height - vh) || 1), 0, 1);
    if (this.reduced) {
      this.cfp = raw < 0.02 ? 0 : 1;
    } else {
      this.cfp = Math.abs(raw - this.cfp) < 0.0002 ? raw : mix(this.cfp, raw, 0.09);
    }
    const p = this.cfp;
    const mm = this.reduced ? 0 : m;

    const enter = easeOut(span(p, 0, 0.1));
    c.media.style.filter = 'blur(' + ((1 - enter) * 14).toFixed(2) + 'px) saturate(' + (1.22 - 0.22 * span(p, 0.2, 0.8)).toFixed(3) + ') brightness(' + (0.86 + 0.16 * span(p, 0.15, 0.85)).toFixed(3) + ')';
    c.media.style.opacity = (0.45 + 0.55 * enter).toFixed(3);
    const drift = span(p, 0, 1);
    c.media.style.transform = 'translate3d(0,' + (-2.6 * mm * drift).toFixed(2) + '%,0) scale(' + (1.07 - 0.05 * enter + 0.035 * mm * drift).toFixed(4) + ')';

    c.warm.style.opacity = (0.92 * (1 - easeIO(span(p, 0.16, 0.6)))).toFixed(3);
    c.cool.style.opacity = (0.85 * easeIO(span(p, 0.44, 0.88))).toFixed(3);
    c.flow.style.opacity = (0.9 * easeOut(span(p, 0.26, 0.5)) * (1 - 0.35 * span(p, 0.88, 1))).toFixed(3);

    const sw = span(p, 0.2, 0.74);
    c.sweep.style.opacity = (sw > 0 && sw < 1 ? 1 : 0).toFixed(2);
    const bw = c.box ? c.box.getBoundingClientRect().width : 600;
    c.sweep.style.transform = 'translateX(' + (-160 + sw * (bw + 300)).toFixed(0) + 'px)';

    c.bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    const t = 32 - 10 * easeIO(span(p, 0.14, 0.84));
    c.temp.textContent = Math.round(t);

    const stage = p < 0.36 ? 0 : p < 0.7 ? 1 : 2;
    for (let i = 0; i < 3; i++) {
      c.states[i].style.color = i === stage ? (this.props.accent || '#E4C79C') : 'rgba(244,241,234,0.32)';
      c.stops[i].style.color = i === stage ? 'rgba(244,241,234,0.9)' : 'rgba(244,241,234,0.3)';
    }

    for (let i = 0; i < c.rows.length; i++) {
      const n = c.rows[i];
      if (!n) continue;
      const v = easeOut(span(p, 0.04 + i * 0.05, 0.2 + i * 0.05));
      n.style.opacity = v.toFixed(3);
      n.style.transform = 'translate3d(0,' + ((1 - v) * 22 * (mm || 1)).toFixed(1) + 'px,0)';
    }
    for (let i = 0; i < c.cards.length; i++) {
      const v = easeOut(span(p, 0.46 + i * 0.07, 0.62 + i * 0.07));
      c.cards[i].style.opacity = v.toFixed(3);
      c.cards[i].style.transform = 'translate3d(0,' + ((1 - v) * 26 * (mm || 1)).toFixed(1) + 'px,0)';
    }
  }

  tuneType(mob) {
    if (!this._typeNodes) {
      this._typeNodes = [];
      document.querySelectorAll('span,a,p,div').forEach(el => {
        if (el.children.length || el.closest('[data-el="intro"]')) return;
        if (!(el.textContent || '').trim()) return;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 12) this._typeNodes.push([el, fs]);
      });
    }
    this._typeNodes.forEach(p => {
      p[0].style.fontSize = (mob ? Math.max(p[1], p[1] < 10.6 ? 11 : 12) : p[1]) + 'px';
    });
  }

  bindSpotlights() {
    document.querySelectorAll('[data-spot]').forEach(card => {
      const glow = card.querySelector('[data-glow]');
      if (!glow) return;
      card.addEventListener('pointermove', e => {
        if (this.props.spotlight === false) { glow.style.opacity = '0'; return; }
        const r = card.getBoundingClientRect();
        glow.style.transform = 'translate3d(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top) + 'px,0)';
        glow.style.opacity = '1';
      });
      card.addEventListener('pointerleave', () => { glow.style.opacity = '0'; });
    });
  }

  bindReveals() {
    const fades = Array.from(document.querySelectorAll('[data-reveal]'));
    fades.forEach(n => {
      n.style.opacity = '0';
      n.style.transform = 'translate3d(0,24px,0)';
      n.style.transition = 'opacity 1s ' + EASE + ', transform 1.1s ' + EASE;
    });
    const groups = Array.from(document.querySelectorAll('[data-lines]'));
    groups.forEach(g => g.querySelectorAll('[data-line]').forEach(l => {
      l.style.transform = 'translate3d(0,112%,0)';
      l.style.transition = 'transform 1.15s ' + EASE;
    }));

    this.io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const t = en.target;
        if (t.hasAttribute('data-lines')) {
          t.querySelectorAll('[data-line]').forEach((l, i) => {
            l.style.transitionDelay = i * 95 + 'ms';
            l.style.transform = 'none';
          });
        } else {
          const i = parseInt(t.getAttribute('data-reveal'), 10) || 1;
          const d = parseInt(t.getAttribute('data-d'), 10) || 0;
          t.style.transitionDelay = ((i - 1) * 85 + d) + 'ms';
          t.style.opacity = '1';
          t.style.transform = 'none';
        }
        this.io.unobserve(t);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    fades.concat(groups).forEach(n => this.io.observe(n));
  }

  tick() {
    if (this.dead) return;
    const { track, photo, scrim, heroui, header, fill } = this.el;
    const vh = window.innerHeight;
    const r = track.getBoundingClientRect();
    const target = clamp(-r.top / ((r.height - vh) || 1), 0, 1);
    this.p = Math.abs(target - this.p) < 0.0002 ? target : mix(this.p, target, 0.085);
    const p = this.p;
    const m = this.props.motion === undefined ? 1 : this.props.motion;

    this.comfort(vh, m);
    const pm = this.isMob ? m * 0.35 : m;
    photo.style.transform = 'translate3d(0,' + (-3.4 * pm * p).toFixed(3) + '%,0) scale(' + (1 + 0.11 * pm * p).toFixed(4) + ')';
    scrim.style.opacity = (0.92 + 0.08 * easeOut(p)).toFixed(3);

    const out = easeIO(span(p, 0.08, 0.4));
    heroui.style.opacity = (1 - out).toFixed(3);
    heroui.style.transform = 'translate3d(0,' + (-74 * m * out).toFixed(1) + 'px,0)';

    const sy = window.scrollY || document.documentElement.scrollTop;
    const solid = span(sy, 24, 120);
    header.style.backgroundColor = 'rgba(10,17,30,' + (0.94 * solid).toFixed(3) + ')';
    header.style.borderBottomColor = 'rgba(244,241,234,' + (0.09 * solid).toFixed(3) + ')';
    header.style.backdropFilter = solid > 0.05 ? 'blur(14px)' : 'none';
    header.style.paddingTop = header.style.paddingBottom = (this.isMob ? mix(14, 10, solid) : mix(26, 17, solid)).toFixed(1) + 'px';

    for (let i = 0; i < this.px.length; i++) {
      const n = this.px[i];
      const b = n.getBoundingClientRect();
      if (b.bottom < -200 || b.top > vh + 200) continue;
      const f = parseFloat(n.getAttribute('data-px')) || 20;
      const rel = (b.top + b.height / 2 - vh / 2) / vh;
      n.style.transform = 'translate3d(0,' + (-rel * f * m).toFixed(2) + 'px,0)';
    }

    const de = document.documentElement;
    this.bar = mix(this.bar, clamp(sy / ((de.scrollHeight - vh) || 1), 0, 1), 0.12);
    fill.style.transform = 'scaleX(' + this.bar.toFixed(4) + ')';

    this.raf = requestAnimationFrame(this.tick);
  }
}
