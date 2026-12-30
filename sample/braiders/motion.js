'use strict';

(() => {
  if (!preview || typeof Element.prototype.animate !== 'function') return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const ease = getComputedStyle(document.documentElement).getPropertyValue('--ease').trim();
  const move = 'cubic-bezier(.77,0,.175,1)';
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const blend = (a, b, progress) => a + (b - a) * progress;
  const svgNode = (name) => document.createElementNS(portrait.namespaceURI, name);
  const studio = byId('design');
  const card = document.querySelector('.request-note');
  const bookingTitle = byId('request-title');
  const planning = document.querySelector('.planning dl');
  const typing = byId('request-typing');
  const headline = byId('heading');

  const effects = new Set();
  const entrances = new Set();
  let growth = [];
  let lengthFrom = [];
  let colorLayers = [];
  let colorMask;
  let maskNumber = 0;
  let firstDrawing = true;

  function play(element, frames, timing, active, restore = () => {}) {
    const animation = element.animate(frames, {fill: 'both', ...timing});
    function finish() {
      active.delete(animation);
      animation.cancel();
      restore();
    }
    animation.addEventListener('finish', finish, {once: true});
    animation.addEventListener('cancel', () => {
      if (active.delete(animation)) restore();
    }, {once: true});
    active.add(animation);
    return {animation, finish};
  }

  function revealPlaits(duration, delay = 0) {
    const defs = portrait.querySelector('defs');
    for (const braid of plaits) {
      const {group, route, distance, width, maskWidth = width + 3} = braid;
      const mask = svgNode('mask');
      mask.id = `plait-reveal-${++maskNumber}`;
      mask.setAttribute('maskUnits', 'userSpaceOnUse');
      mask.setAttribute('x', '0');
      mask.setAttribute('y', '0');
      mask.setAttribute('width', '640');
      mask.setAttribute('height', '620');
      const guide = path(mask, route, '#fff', maskWidth);
      guide.setAttribute('stroke-dasharray', `${distance} ${distance + maskWidth}`);
      defs.append(mask);
      group.setAttribute('mask', `url(#${mask.id})`);
      play(guide, [{strokeDashoffset: `${distance}px`}, {strokeDashoffset: '0px'}],
        {duration, delay, easing: 'linear'}, effects, () => {
          group.removeAttribute('mask');
          mask.remove();
        });
    }
  }

  function growBraids(previous) {
    growth = [];
    const oldLength = lengths[previous.length];
    const newLength = lengths[preview.length];
    plaits.filter(({hanging}) => hanging).forEach(({group, hanging}, index) => {
      const {rootY, tipY} = hanging;
      const from = lengthFrom[index] ?? tipY + oldLength - newLength;
      group.style.transformOrigin = `0px ${rootY}px`;
      const scale = Math.max(.25, (from - rootY) / (tipY - rootY));
      const {animation} = play(group, [{transform: `scaleY(${scale})`}, {transform: 'none'}],
        {duration: 430, easing: move}, effects, () => group.style.removeProperty('transform-origin'));
      growth.push({animation, from, tipY});
    });
  }

  function stopDrawing() {
    for (const animation of effects) animation.cancel();
    // WAAPI posts cancel events asynchronously. Remove leftover snapshots and
    // masks now so an immediate redraw starts from the current selection.
    for (const layer of colorLayers) layer.remove();
    colorLayers = [];
    colorMask?.remove();
    colorMask = undefined;
    for (const mask of portrait.querySelectorAll('mask[id^="plait-reveal-"]')) mask.remove();
    for (const node of portrait.querySelectorAll('[mask^="url(#plait-reveal-"]')) node.removeAttribute('mask');
    growth = [];
  }

  function rememberColors() {
    for (const layer of [tails, byId('hair-cap'), art]) {
      const snapshot = layer.cloneNode(true);
      snapshot.removeAttribute('id');
      snapshot.setAttribute('aria-hidden', 'true');
      layer.after(snapshot);
      colorLayers.push(snapshot);
    }
  }

  function washColor() {
    if (!colorLayers.length) return;
    const layers = colorLayers;
    const mask = svgNode('mask');
    colorMask = mask;
    mask.id = `color-wash-${++maskNumber}`;
    mask.setAttribute('maskUnits', 'userSpaceOnUse');
    mask.setAttribute('x', '0');
    mask.setAttribute('y', '0');
    mask.setAttribute('width', '640');
    mask.setAttribute('height', '620');
    const gradient = svgNode('linearGradient');
    gradient.id = `${mask.id}-edge`;
    gradient.setAttribute('x2', '0');
    const clear = svgNode('stop');
    clear.setAttribute('stop-color', 'black');
    const ink = svgNode('stop');
    ink.setAttribute('offset', '1');
    ink.setAttribute('stop-color', 'white');
    gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
    gradient.setAttribute('y1', '-24');
    gradient.setAttribute('y2', '0');
    gradient.append(clear, ink);
    const cover = svgNode('rect');
    cover.setAttribute('y', '-24');
    cover.setAttribute('width', '640');
    cover.setAttribute('height', '644');
    cover.setAttribute('fill', `url(#${gradient.id})`);
    mask.append(gradient, cover);
    portrait.querySelector('defs').append(mask);
    for (const layer of colorLayers) {
      layer.setAttribute('mask', `url(#${mask.id})`);
    }
    // The artwork occupies y=70–585. Sweep one edge through those coordinates
    // so the scalp and hanging braids change shade at the same point.
    play(cover, [{transform: 'translateY(70px)'}, {transform: 'translateY(610px)'}],
      {duration: 440, easing: move}, effects, () => {
        for (const layer of layers) layer.remove();
        mask.remove();
      });
  }

  function riseHeadline() {
    const text = headline.firstChild;
    const range = document.createRange();
    const lines = [];
    let top;
    for (const word of text.data.matchAll(/\S+/g)) {
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      const y = range.getBoundingClientRect().top;
      if (y !== top) lines.push([]);
      lines.at(-1).push(word[0]);
      top = y;
    }
    const wrappers = lines.map((words) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'heading-line';
      inner.textContent = words.join(' ');
      outer.append(inner);
      return outer;
    });
    headline.replaceChildren(...wrappers.flatMap((line) => [line, ' ']));
    function restoreHeadline() {
      headline.replaceChildren(text);
      window.removeEventListener('resize', restoreHeadline);
    }
    window.addEventListener('resize', restoreHeadline, {once: true});
    wrappers.forEach((line, index) => {
      play(line.firstElementChild, [{transform: 'translateY(96%)', opacity: 0}, {transform: 'none', opacity: 1}],
        {duration: 370, delay: index * 65, easing: ease}, entrances,
        index === wrappers.length - 1 ? restoreHeadline : undefined);
    });
    return 370 + (wrappers.length - 1) * 65;
  }

  function startIntro() {
    if (!firstDrawing || reduced.matches || !document.fonts) return;
    const delay = headline.getBoundingClientRect().bottom > 0 ? riseHeadline() : 0;
    revealPlaits(1500, delay);
  }

  let shown = {price: 0, hours: 0};
  let priceFrame = 0;
  let planningVisible = false;
  let countPending = true;

  function setEstimate({price, hours}) {
    const priceText = `$${price}–$${price + 40}`;
    const durationText = `${hours}–${hours + 1} hours`;
    if (byId('price').textContent !== priceText) byId('price').textContent = priceText;
    if (byId('duration').textContent !== durationText) byId('duration').textContent = durationText;
    shown = {price, hours};
  }

  function countEstimate() {
    cancelAnimationFrame(priceFrame);
    countPending = false;
    const target = preview;
    const from = shown.price === target.price && shown.hours === target.hours ? {price: 0, hours: 0} : shown;
    const start = performance.now();
    function tick(now) {
      const progress = clamp((now - start) / 510);
      const eased = 1 - (1 - progress) ** 3;
      setEstimate({price: Math.round(blend(from.price, target.price, eased)), hours: Math.round(blend(from.hours, target.hours, eased) * 2) / 2});
      if (progress < 1) priceFrame = requestAnimationFrame(tick);
    }
    if (reduced.matches) setEstimate(target);
    else tick(start);
  }

  let typingFrame = 0;
  function stopTyping() {
    cancelAnimationFrame(typingFrame);
    typing.hidden = true;
  }

  function typeRequest() {
    if (reduced.matches || card.contains(document.activeElement)) return;
    const message = Array.from(request.value);
    const start = performance.now();
    let characters = 0;
    typing.textContent = '';
    typing.hidden = false;
    function tick(now) {
      const count = Math.ceil(message.length * clamp((now - start) / 480));
      if (count >= message.length) return stopTyping();
      if (characters !== count) typing.textContent = message.slice(0, count).join('');
      characters = count;
      typingFrame = requestAnimationFrame(tick);
    }
    typingFrame = requestAnimationFrame(tick);
  }

  const thread = svgNode('svg');
  const threadDefs = svgNode('defs');
  const threadClip = svgNode('clipPath');
  const threadReveal = svgNode('rect');
  const threadArt = svgNode('g');
  thread.classList.add('scroll-braid');
  thread.setAttribute('aria-hidden', 'true');
  thread.setAttribute('focusable', 'false');
  threadClip.id = 'scroll-braid-reveal';
  threadArt.setAttribute('clip-path', `url(#${threadClip.id})`);
  threadClip.append(threadReveal);
  threadDefs.append(threadClip);
  thread.append(threadDefs, threadArt);
  document.body.append(thread);

  let threadFrame = 0;
  let measureFrame = 0;
  let scrollStart = 0;
  let scrollRange = 1;
  let threadProgress = -1;
  let measured = false;

  function updateThread() {
    threadFrame = 0;
    const progress = reduced.matches ? 1 : clamp((window.scrollY - scrollStart) / scrollRange);
    if (progress === threadProgress) return;
    threadProgress = progress;
    threadReveal.style.transform = `scaleY(${progress})`;
  }

  function measureThread() {
    measureFrame = 0;
    const studioBox = studio.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    const viewport = document.documentElement.clientWidth;
    const lane = viewport - Math.max(studioBox.right, cardBox.right);
    const start = studioBox.top + window.scrollY + 14;
    // Offset coordinates keep the destination stable during the card entrance.
    let end = 25;
    for (let node = card; node; node = node.offsetParent) end += node.offsetTop;
    const height = Math.max(1, end - start);
    const width = Math.max(1, Math.floor(lane));
    thread.style.left = `${viewport - width}px`;
    thread.style.top = `${start}px`;
    thread.setAttribute('width', width);
    thread.setAttribute('height', height);
    threadReveal.setAttribute('width', width);
    threadReveal.setAttribute('height', height);
    threadArt.replaceChildren();

    const strand = {Small: .57, Medium: .72, Large: .92}[preview.size] * Math.min(width * .42, viewport <= 720 ? 7 : 16);
    const center = Math.min(width / 2, strand + 12);
    const offset = Math.min(width * .22, 12);
    const route = trace([center, strand / 2],
      [[center + offset, height * .22], [center - offset, height * .38], [center, height * .54]],
      [[center + offset, height * .70], [center + offset, height - 28], [strand * .52, height - strand / 2]]);
    plait(threadArt, route, strand, preview.tone);
    scrollStart = Math.max(0, start - window.innerHeight * .47);
    scrollRange = Math.max(1, end - window.innerHeight * .7 - scrollStart);
    threadProgress = -1;
    measured = true;
    updateThread();
  }

  function scheduleMeasure() {
    if (!measureFrame) measureFrame = requestAnimationFrame(measureThread);
  }

  window.addEventListener('scroll', () => {
    if (measured && !reduced.matches && !threadFrame) threadFrame = requestAnimationFrame(updateThread);
  }, {passive: true});
  window.addEventListener('resize', scheduleMeasure);
  if (typeof ResizeObserver === 'function') {
    const resize = new ResizeObserver(scheduleMeasure);
    for (const section of [studio, planning, card]) resize.observe(section);
  }

  document.addEventListener('braids:before-update', ({detail}) => {
    firstDrawing = false;
    if (reduced.matches) return;
    lengthFrom = growth.map(({animation, from, tipY}) => blend(from, tipY, animation.effect.getComputedTiming().progress ?? 1));
    stopDrawing();
    if (detail.change === 'color' && detail.previous.tone !== detail.selection.tone) rememberColors();
  });

  document.addEventListener('braids:update', ({detail}) => {
    if (!reduced.matches) {
      if (detail.change === 'plait') revealPlaits(450);
      else if (detail.change === 'length') growBraids(detail.previous);
      else washColor();
    }
    if (detail.previous?.size !== preview.size || detail.previous?.tone !== preview.tone) scheduleMeasure();
    if (planningVisible) countEstimate();
    else {
      countPending = true;
      cancelAnimationFrame(priceFrame);
    }
    stopTyping();
  });

  if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === planning) {
          planningVisible = entry.isIntersecting;
          if (planningVisible && countPending) countEstimate();
          continue;
        }
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (reduced.matches) continue;
        if (entry.target === bookingTitle) {
          play(bookingTitle, [{clipPath: 'inset(0 100% 0 -.18em)'}, {clipPath: 'inset(-.22em -.18em -.24em -.18em)'}],
            {duration: 540, easing: ease}, entrances);
        } else {
          play(card, [{transform: 'translateY(22px)', opacity: .73}, {transform: 'none', opacity: 1}],
            {duration: 460, easing: ease}, entrances);
          typeRequest();
        }
      }
    }, {threshold: .2});
    for (const item of [planning, bookingTitle, card]) observer.observe(item);
  }

  card.addEventListener('focusin', stopTyping);
  preferredDay.addEventListener('input', stopTyping);
  let pointerFrame = 0;
  let turn = 0;
  let portraitLeft = 0;
  let portraitWidth = 1;
  function sway() {
    pointerFrame = 0;
    for (const layer of [art, tails]) layer.style.transform = turn ? `rotate(${turn}deg)` : '';
  }
  function resetSway() {
    turn = 0;
    cancelAnimationFrame(pointerFrame);
    sway();
  }
  portrait.addEventListener('pointerenter', () => {
    if (reduced.matches || !finePointer.matches) return;
    const bounds = portrait.getBoundingClientRect();
    portraitLeft = bounds.left;
    portraitWidth = bounds.width;
  });
  portrait.addEventListener('pointermove', (event) => {
    if (reduced.matches || !finePointer.matches || event.pointerType !== 'mouse') return;
    turn = (clamp((event.clientX - portraitLeft) / portraitWidth) - .5) * 1.25;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(sway);
  });
  portrait.addEventListener('pointerleave', resetSway);

  reduced.addEventListener('change', () => {
    firstDrawing = false;
    stopDrawing();
    for (const animation of entrances) animation.cancel();
    cancelAnimationFrame(priceFrame);
    setEstimate(preview);
    stopTyping();
    resetSway();
    updateThread();
  });

  scheduleMeasure();
  if (!reduced.matches) document.fonts?.ready.then(startIntro);
})();
