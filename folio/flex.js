/* Four joined panels for an orihon, or a soft lifted leaf at reading size. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const { PI, sin, cos } = Math;
  let surface;

  function clear() {
    if (!surface) return;
    const { root, sides } = surface;
    root?.remove();
    for (const side of sides) {
      side.classList.remove('flex-source', 'pleated');
      side.style.removeProperty('--panel');
      side.style.removeProperty('--depth');
    }
    surface = null;
  }

  // Vertical hinges are specified by their projected x and perspective divisor.
  // Consecutive pieces share their entire hinge, down to subpixel positions.
  function project(l, r, width) {
    return 'matrix3d(' + [
      (r.x - l.x) / width, (r.y - l.y) / width, 0, (r.q - l.q) / width,
      0, 1, 0, 0, 0, 0, 1, 0, l.x, l.y, 0, l.q
    ].join(',') + ')';
  }

  function pleat(sides, t, w) {
    // As one valley closes the other opens. The outside hinges travel just
    // past the boards, leaving room for the slightly sprung paper in between.
    const wave = sin(PI * t);
    const reach = .054 * wave;
    const span = 2 * (1 + reach);
    const edge = (x, depth) => {
      const q = 1 - depth;
      return {x: w * q * (x * span - reach), y: -w * depth * .78, q};
    };
    const seam = [
      edge(0, .008 * wave),
      edge((1-t) / 2, wave * (.085 + .045 * t)),
      edge(1-t, .009 * wave),
      edge(1 - t / 2, wave * (.13 - .045 * t)),
      edge(1, .008 * wave)
    ];
    for (let i = 0; i < 4; i++) {
      const f = sides[i];
      f.style.setProperty('--panel', project(seam[i], seam[i+1], w));
      f.style.setProperty('--depth', wave * (.71 + .48 * (i < 2 ? t : 1-t)));
    }
  }

  function layer(className, parent) {
    const el = document.createElement('div');
    el.className = className;
    parent.append(el);
    return el;
  }

  function makeSurface(band, folds, start, n, w) {
    if (n === 2) {
      const sides = folds.slice(start, start + 4);
      for (const side of sides) side.classList.add('pleated');
      return { sides, start, n, w };
    }
    const front = folds[start];
    front.classList.add('flex-source');
    const root = layer('flex-leaf', band);
    root.inert = true;
    root.setAttribute('aria-hidden', 'true');
    const cast = layer('flex-cast', root);
    const count = w < 400 ? 6 : 9;
    const strips = Array.from({ length: count }, (_, i) => {
      const s = Math.round(w * i / count);
      const edge = Math.round(w * (i + 1) / count);
      const el = layer('flex-strip', root);
      const page = front.firstElementChild.cloneNode(true);
      page.style.left = -s + 'px';
      el.append(page);
      const light = layer('flex-light', el);
      el.style.width = (edge - s + (edge < w ? 1 : 0)) + 'px';
      if (edge === w) el.style.borderRadius = '0 5px 5px 0';
      return { s, edge, el, light };
    });
    return { root, cast, strips, sides:[front], start, n, w };
  }

  function lightAt(angle, wave) {
    const light = wave * (.17 * cos(3 * angle) - .06 - .06 * sin(angle));
    return light < 0 ? 'rgba(42,28,26,' + -light + ')' : 'rgba(255,247,215,' + light + ')';
  }

  function lift(leaf, t, w) {
    const wave = sin(PI * t);
    const slope = u => PI * t / 2 + .46 * wave * cos(PI * u);
    let x = 0;
    let a = { x, y: 0, q: 1, light: lightAt(slope(0), wave) };
    for (const { s, edge, el, light } of leaf.strips) {
      const u = edge / w;
      x += (edge - s) * cos(slope((s + edge) / (2 * w)));
      const rise = wave * (.088 * u + .077 * sin(PI * u));
      const q = 1 - rise;
      const b = { x: x * q, y: -w * (rise * .71 + .02 * wave * u), q, light: lightAt(slope(u), wave) };
      el.style.transform = project(a, b, edge - s);
      light.style.background = 'linear-gradient(90deg,' + a.light + ',' + b.light + ')';
      a = b;
    }
    leaf.cast.style.setProperty('--edge', x + 'px');
    leaf.cast.style.opacity = wave;
  }

  window.bendPaper = ({ band, folds, start, t, n, w }) => {
    if (!(t > 0 && t < 1 && w > 0) || reduce.matches || start + 2 * n > folds.length) {
      clear();
      return;
    }
    if (!surface || surface.start !== start || surface.n !== n || surface.w !== w) {
      clear();
      surface = makeSurface(band, folds, start, n, w);
    }
    if (n === 2) pleat(surface.sides, t, w);
    else lift(surface, t, w);
  };
})();
