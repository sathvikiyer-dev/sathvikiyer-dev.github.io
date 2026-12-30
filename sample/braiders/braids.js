'use strict';

const styles = {
  knotless: {name: 'Knotless', note: 'Feed-in braids with a flat start at the scalp.', price: 180, hours: 4},
  box: {name: 'Box braids', note: 'Individual braids with square parts and a defined root.', price: 165, hours: 4},
  cornrows: {name: 'Cornrows', note: 'Straight-back rows braided close to the scalp.', price: 90, hours: 2},
  fulani: {name: 'Fulani', note: 'Patterned front rows with individual braids in back.', price: 190, hours: 4},
  boho: {name: 'Boho', note: 'Individual braids with loose curls woven through.', price: 215, hours: 5}
};

const colors = {
  black: {name: 'Natural black', ink: '#211817', mid: '#4b3936', shine: '#9a7667'},
  brown: {name: 'Chestnut', ink: '#34221c', mid: '#6b4130', shine: '#a46b4f'},
  copper: {name: 'Copper', ink: '#592c20', mid: '#a55331', shine: '#df9a64'},
  honey: {name: 'Honey blonde', ink: '#694322', mid: '#b88844', shine: '#edc784'},
  burgundy: {name: 'Burgundy', ink: '#3f1e2b', mid: '#722d43', shine: '#b2687a'}
};

const lengths = {Shoulder: 375, 'Mid-back': 456, Waist: 537};
const sizes = {Small: {count: 20, width: 8}, Medium: {count: 13, width: 13}, Large: {count: 8, width: 20}};
const byId = (id) => document.getElementById(id);
const query = new URLSearchParams(window.location.search);

function clean(value, limit) {
  return Array.from((value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, limit).join('');
}

const business = clean(query.get('b'), 120) || 'Tender Root Braiding';
const city = clean(query.get('c'), 70) || 'Atlanta, GA';
const phone = clean(query.get('p'), 32);
let digits = phone.replace(/\D/g, '');
if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
const canText = /^[+\d().\-\s]+$/.test(phone) && /^[2-9]\d{2}[2-9]\d{6}$/.test(digits);
const textLink = byId('text-request');

for (const [attribute, value] of [['biz', business], ['city', city]]) {
  document.querySelectorAll(`[data-${attribute}]`).forEach((node) => { node.textContent = value; });
}
document.title = `${business} | Braiding in ${city}`;
document.querySelector('meta[name="description"]').content = `Design braids and prepare a booking request for ${business} in ${city}.`;

if (canText) {
  const callLink = byId('call-link');
  callLink.href = `tel:+1${digits}`;
  callLink.textContent = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  callLink.hidden = false;
  textLink.hidden = false;
  byId('contact-note').textContent = 'Opens a draft in your messaging app. Review it before sending.';
}

const art = byId('braid-art');
const tails = byId('braid-tails');
const portrait = art.ownerSVGElement;

function path(parent, d, stroke, width, fill = 'none') {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  for (const [key, value] of Object.entries({d, stroke, 'stroke-width': width, fill, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})) {
    line.setAttribute(key, value);
  }
  parent.append(line);
  return line;
}

// Trace the Bézier control points in memory. Reading SVG geometry after each
// inserted path would force the browser to update the drawing repeatedly.
function trace(start, ...curves) {
  let route = `M${start.join(' ')}`;
  let origin = start;
  let previous = start;
  let distance = 0;
  let index = 1;
  const samples = [[...start, 0]];

  for (const controls of curves) {
    const quadratic = controls.length === 2;
    route += `${quadratic ? 'Q' : 'C'}${controls.map((point) => point.join(' ')).join(' ')}`;
    const points = [origin, ...controls];
    const steps = Math.max(8, Math.ceil(controls.reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i][0], y - points[i][1]), 0) / 5));
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      const u = 1 - t;
      const weights = quadratic ? [u * u, 2 * u * t, t * t] : [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
      let x = 0;
      let y = 0;
      for (let i = 0; i < points.length; i += 1) {
        x += points[i][0] * weights[i];
        y += points[i][1] * weights[i];
      }
      distance += Math.hypot(x - previous[0], y - previous[1]);
      previous = [x, y, distance];
      samples.push(previous);
    }
    origin = controls.at(-1);
  }

  function pointAt(position) {
    while (index < samples.length - 1 && position > samples[index][2]) index += 1;
    while (index > 1 && position < samples[index - 1][2]) index -= 1;
    const [x, y, from] = samples[index - 1];
    const [endX, endY, to] = samples[index];
    const fraction = (position - from) / (to - from);
    return {x: x + (endX - x) * fraction, y: y + (endY - y) * fraction, angle: Math.atan2(endY - y, endX - x)};
  }
  return {route, distance, pointAt};
}

// Draw the overlapping lobes across the centerline's local tangent.
function plait(parent, {route, distance, pointAt}, width, tone, rootScale = 1, hanging = null) {
  const group = document.createElementNS(art.namespaceURI, 'g');
  parent.append(group);
  const tapered = rootScale < 1;
  const core = path(group, route, tapered ? 'none' : tone.ink, width);
  const step = Math.max(4, width * .48);
  const lobes = [];
  const glints = [];
  const left = [];
  const right = [];

  const segments = Math.ceil(distance / step);
  for (let index = 0; index <= segments; index += 1) {
    const position = index * distance / segments;
    const {x, y, angle} = pointAt(position);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const side = index % 2 === 0 ? 1 : -1;
    const growth = rootScale + (1 - rootScale) * Math.min(1, position / (width * 2));
    const radius = width * growth * (.45 - .10 * (position / distance) ** 5);
    const at = (across, along) => `${(x + cos * along - sin * across * side).toFixed(1)} ${(y + sin * along + cos * across * side).toFixed(1)}`;

    if (tapered) {
      const edge = index === segments ? radius * .45 : radius + width * .05;
      left.push(at(edge * side, 0));
      right.push(at(-edge * side, 0));
    }
    if (index === 0 || index === segments) continue;
    lobes.push(`M${at(radius, -step * .52)} Q${at(radius * .55, step * .85)} ${at(-radius * .62, step * .68)} Q${at(-radius * .13, -step * .12)} ${at(radius, -step * .52)}Z`);
    glints.push(`M${at(radius * .77, -step * .16)} Q${at(radius * .47, step * .52)} ${at(-radius * .37, step * .61)}`);
  }

  if (tapered) {
    core.setAttribute('d', `M${left.concat(right.reverse()).join(' L')}Z`);
    core.setAttribute('fill', tone.ink);
  }
  path(group, lobes.join(' '), tone.ink, .55, tone.mid);
  path(group, glints.join(' '), tone.shine, Math.max(.85, width * .075)).setAttribute('opacity', '.85');
  return {group, route, distance, width, hanging};
}

function curls(parent, x, start, end, side, tone) {
  const curl = `M${x} ${start} c${side * 26} 7 ${side * 30} 17 ${side * 14} 28 s${side * 19} 16 ${side * 9} 31 s${side * 21} 21 ${side * 7} 34 S${x + side * 23} ${end - 12} ${x + side * 13} ${end}`;
  path(parent, curl, tone.ink, 4.5);
  path(parent, curl, tone.shine, 1.3);
}

function drawScalpRows(parts, style, count, width, end, tone) {
  const cornrows = style === 'cornrows';
  const rows = cornrows ? Math.max(4, Math.round(count / 2)) : Math.max(4, Math.round(count / 3));
  const tracks = [];
  const rowWidth = width * (cornrows ? .76 : .65);

  for (let row = 0; row < rows; row += 1) {
    const t = row / (rows - 1);
    const frontX = cornrows ? 302 + t * 108 : 346 + t * 64;
    const frontY = cornrows ? 81 + t ** 2 * 63 : 89 + t ** 2 * 55;
    const backX = cornrows ? 234 - Math.sin(t * Math.PI) * 16 + t * 20 : 279 + t * 25;
    const backY = cornrows ? 124 + t * 142 : 101 + t * 104;
    const track = trace([frontX, frontY], [[frontX - 42, frontY - 13], [backX + 19, backY - 36], [backX, backY]]);
    tracks.push(track);

    if (cornrows) {
      const tipX = 165 + t * 143;
      const tipY = end + Math.sin(row * 2.3) * 8;
      const fall = trace([backX + 11, backY - 24], [[backX - 33, backY + 35], [tipX - 7, tipY - 56], [tipX, tipY]]);
      plaits.push(plait(tails, fall, rowWidth, tone, 1, {rootY: backY - 24, tipY}));
    }
  }

  if (cornrows) {
    // A thin scalp line peeks out from both edges of each plait.
    for (const track of tracks) path(parts, track.route, '#956852', rowWidth + 3.4);
  }
  for (const track of tracks) plaits.push(plait(parts, track, rowWidth, tone, .66));
}

function drawIndividualBraids(parts, style, count, width, end, tone) {
  // Each row follows a different arc on the scalp and falls into its own lane.
  // Paint the far row first so the braids nearer the viewer overlap it.
  const rows = [
    {top: [269, 104], bottom: [235, 225], bow: -14, ends: [141, 219]},
    {top: [307, 84], bottom: [270, 248], bow: -10, ends: [192, 280]},
    {top: [344, 88], bottom: [307, 215], bow: 9, ends: [251, 342]}
  ];
  const fulani = style === 'fulani';
  const box = style === 'box';
  const hanging = fulani ? count - 2 : count;

  rows.forEach(({top, bottom, bow, ends}, row) => {
    const inRow = Math.floor((hanging + 2 - row) / rows.length);
    const crownX = top[0] - (fulani ? 12 : 0);
    const crownY = top[1] + (fulani ? 15 : 0);
    if (!fulani) {
      const seam = `M${crownX + 7} ${crownY + 1} Q${(crownX + bottom[0]) / 2 + bow * 2 + 9} ${(crownY + bottom[1]) / 2} ${bottom[0] + 8} ${bottom[1] + 4}`;
      path(parts, seam, tone.shine, 1.15).setAttribute('opacity', '.82');
    }

    for (let index = 0; index < inRow; index += 1) {
      const t = index / (inRow - 1);
      const rootX = crownX + (bottom[0] - crownX) * t + bow * Math.sin(t * Math.PI);
      const rootY = crownY + (bottom[1] - crownY) * t;
      const tipX = ends[0] + (ends[1] - ends[0]) * t + Math.sin(index * 2 + row) * 5;
      const tipY = end + Math.sin(index * 2.3 + row) * 9 + (row - 1) * 6;
      const bend = Math.sin(index * 1.8 + row) * 10;
      const curve = trace([rootX, rootY],
        [[rootX - 32 + row * 4, rootY + 29], [tipX - 14 + bend, tipY - 67], [tipX, tipY - 7]],
        [[tipX + 1, tipY - 3], [tipX + 3, tipY]]);

      if (box) {
        const part = Math.min(9, width * .7);
        path(parts, `M${rootX - part} ${rootY} l${part} ${-part} ${part} ${part} ${-part} ${part}Z`, tone.shine, 1.05);
      }
      const braid = plait(art, curve, width, tone, box ? .74 : .38, {rootY, tipY});
      plaits.push(braid);

      if (style === 'boho' && (index + row) % 2 === 0) {
        const start = curve.pointAt(curve.distance - 108);
        braid.maskWidth = width + 66;
        curls(braid.group, start.x, start.y, tipY + 24, row === 2 ? 1 : -1, tone);
      }
    }
  });
}

const plaits = [];

function draw(style, length, size, tone) {
  const {count, width} = sizes[size];
  const end = lengths[length];
  byId('hair-cap').setAttribute('fill', tone.ink);
  art.replaceChildren();
  tails.replaceChildren();
  plaits.length = 0;
  byId('length-tick').setAttribute('d', `M507 ${end}h23`);
  const parts = document.createElementNS(art.namespaceURI, 'g');
  parts.setAttribute('clip-path', 'url(#cap-cut)');
  art.append(parts);

  if (style === 'cornrows' || style === 'fulani') {
    drawScalpRows(parts, style, count, width, end, tone);
  }
  if (style !== 'cornrows') drawIndividualBraids(parts, style, count, width, end, tone);

  if (style === 'fulani') {
    const accent = trace([387, 131], [[365, 152], [360, 185]], [[355, 218], [358, 233]], [[365, 285], [375, 313]]);
    const braid = plait(art, accent, width * .54, tone);
    plaits.push(braid);
    for (const y of [298, 305, 312]) {
      path(braid.group, `M${370 + (y - 298) * .3} ${y}h7`, '#e8bf76', 5.2);
    }
  }
}

function recolor(group, previous, next) {
  for (const node of group.querySelectorAll('[fill], [stroke]')) {
    for (const attribute of ['fill', 'stroke']) {
      const color = node.getAttribute(attribute);
      for (const key of ['ink', 'mid', 'shine']) {
        if (color === previous[key]) node.setAttribute(attribute, next[key]);
      }
    }
  }
}

const controls = byId('controls');
const request = byId('request-text');
const preferredDay = byId('preferred-day');
const copyButton = byId('copy-request');
const picked = (name) => controls.querySelector(`input[name="${name}"]:checked`).value;

function updateRequest() {
  const style = styles[picked('style')].name.toLowerCase();
  const styleName = style === 'box braids' || style === 'cornrows' ? style : `${style} braids`;
  const day = clean(preferredDay.value, 80);
  const preference = day ? `\nPreferred day: ${day}` : '';
  request.value = `Hi! I'd like to book ${picked('size').toLowerCase()}, ${picked('length').toLowerCase()} ${styleName} in ${colors[picked('color')].name.toLowerCase()}. Could you share your availability and confirm the price?${preference}`;

  if (canText) {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    textLink.href = `sms:+1${digits}${ios ? '&' : '?'}body=${encodeURIComponent(request.value)}`;
  }
  byId('copy-status').textContent = '';
  copyButton.firstChild.textContent = 'Copy request ';
}

let preview;

function updatePreview() {
  const key = picked('style');
  const style = styles[key];
  const length = picked('length');
  const size = picked('size');
  const tone = colors[picked('color')];
  const lengthStep = Object.keys(lengths).indexOf(length) - 1;
  const sizeStep = 1 - Object.keys(sizes).indexOf(size);
  const price = style.price + lengthStep * 20 + sizeStep * 30;
  const hours = style.hours + lengthStep * .5 + sizeStep * .5;
  const previous = preview;
  preview = {key, length, size, tone, price, hours};
  const change = !previous || previous.key !== key || previous.size !== size ? 'plait' : previous.length !== length ? 'length' : 'color';
  const detail = {change, previous, selection: preview};
  document.dispatchEvent(new CustomEvent('braids:before-update', {detail}));

  byId('style-note').textContent = style.note;
  byId('selected-color').textContent = tone.name;
  byId('art-style').textContent = style.name;
  byId('art-details').textContent = `${size} · ${length} · ${tone.name}`;
  byId('art-desc').textContent = `Profile drawing showing ${size.toLowerCase()}, ${length.toLowerCase()} ${style.name.toLowerCase()} in ${tone.name.toLowerCase()}.`;
  byId('price').textContent = `$${price}–$${price + 40}`;
  byId('duration').textContent = `${hours}–${hours + 1} hours`;
  if (change === 'color') {
    byId('hair-cap').setAttribute('fill', tone.ink);
    recolor(tails, previous.tone, tone);
    recolor(art, previous.tone, tone);
  } else {
    draw(key, length, size, tone);
    byId('braids-fallback').setAttribute('display', 'none');
  }
  updateRequest();
  document.dispatchEvent(new CustomEvent('braids:update', {detail}));
}

controls.addEventListener('change', updatePreview);
preferredDay.addEventListener('input', updateRequest);
copyButton.addEventListener('click', async () => {
  const message = request.value;
  try {
    await navigator.clipboard.writeText(message);
    if (message !== request.value) return;
    copyButton.firstChild.textContent = 'Copied ';
    byId('copy-status').textContent = 'Booking request copied.';
  } catch {
    request.focus();
    request.select();
    byId('copy-status').textContent = 'Request selected. Use your device’s copy command.';
  }
});
updatePreview();
