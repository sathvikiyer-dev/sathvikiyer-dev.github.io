'use strict';

const styles = {
  knotless: {name: 'Knotless', note: 'Feed-in braids with a flat start at the scalp.', price: 180, hours: 4},
  box: {name: 'Box braids', note: 'Individual braids with square parts and a defined root.', price: 165, hours: 4},
  cornrows: {name: 'Cornrows', note: 'Straight-back rows braided close to the scalp.', price: 90, hours: 2},
  fulani: {name: 'Fulani', note: 'Patterned front rows with individual braids in back.', price: 190, hours: 4},
  boho: {name: 'Boho', note: 'Individual braids with loose curls woven through.', price: 215, hours: 5}
};

const colors = {
  black: {name: 'Natural black', ink: '#211817', mid: '#40302e', shine: '#805e50'},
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
const portrait = art.ownerSVGElement;

function path(parent, d, stroke, width, fill = 'none') {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  for (const [key, value] of Object.entries({d, stroke, 'stroke-width': width, fill, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})) {
    line.setAttribute(key, value);
  }
  parent.append(line);
  return line;
}

// Sample the centerline and draw the overlapping lobes across its local tangent.
function plait(parent, route, width, tone) {
  const core = path(parent, route, tone.ink, width);
  const distance = core.getTotalLength();
  const step = Math.max(4, width * .48);
  const lobes = [];
  const glints = [];

  for (let position = step, index = 0; position < distance - step / 2; position += step, index += 1) {
    const point = core.getPointAtLength(position);
    const before = core.getPointAtLength(position - 1);
    const after = core.getPointAtLength(position + 1);
    const angle = Math.atan2(after.y - before.y, after.x - before.x);
    const side = index % 2 === 0 ? 1 : -1;
    const radius = width * (.45 - .10 * (position / distance) ** 5);
    const at = (across, along) => [
      point.x + Math.cos(angle) * along - Math.sin(angle) * across * side,
      point.y + Math.sin(angle) * along + Math.cos(angle) * across * side
    ].map((n) => n.toFixed(1)).join(' ');
    lobes.push(`M${at(radius, -step * .52)} Q${at(radius * .55, step * .85)} ${at(-radius * .62, step * .68)} Q${at(-radius * .13, -step * .12)} ${at(radius, -step * .52)}Z`);
    glints.push(`M${at(radius * .77, -step * .16)} Q${at(radius * .47, step * .52)} ${at(-radius * .37, step * .61)}`);
  }

  path(parent, lobes.join(' '), tone.ink, .55, tone.mid);
  path(parent, glints.join(' '), tone.shine, Math.max(.7, width * .07)).setAttribute('opacity', '.8');
}

function curls(parent, x, start, end, side, tone) {
  const curl = `M${x} ${start} c${side * 26} 7 ${side * 30} 17 ${side * 14} 28 s${side * 19} 16 ${side * 9} 31 s${side * 21} 21 ${side * 7} 34 S${x + side * 23} ${end - 12} ${x + side * 13} ${end}`;
  path(parent, curl, tone.ink, 4.5);
  path(parent, curl, tone.shine, 1.3);
}

function draw(style, length, size, tone) {
  const {count, width} = sizes[size];
  const end = lengths[length];
  const head = byId('hair-cap');
  head.setAttribute('fill', tone.ink);
  art.replaceChildren();
  byId('length-tick').setAttribute('d', `M507 ${end}h23`);

  // Crown tracks follow the scalp, with square sections for box braids and a
  // more pronounced sweep at the temple for Fulani braids.
  const parts = document.createElementNS(art.namespaceURI, 'g');
  parts.setAttribute('clip-path', 'url(#cap-cut)');
  art.append(parts);
  const rows = style === 'cornrows' ? Math.max(4, Math.round(count / 2)) : Math.max(5, Math.round(count * .7));
  for (let row = rows - 1; row >= 0; row -= 1) {
    const line = row / (rows - 1);
    const x = 306 + line * 106;
    const y = 74 + line ** 2.35 * 69;
    const exit = 120 + line * 145;
    const edge = 238 - 20 * Math.sin(line * Math.PI) + 8 * line;
    const sweep = style === 'fulani' ? 24 * Math.sin(line * Math.PI) : 0;
    const start = `M${x} ${y} C${x - 49} ${y - 6 + sweep} ${edge + 4} ${exit - 26} ${edge} ${exit}`;

    if (style === 'cornrows') {
      const fall = ` Q${206 + line * 70} ${exit + 90} ${172 + line * 155} ${end - 9 * Math.sin(row * 2)}`;
      plait(art, start + fall, width * .78, tone);
    } else if (style === 'fulani') {
      plait(parts, start, width * .78, tone);
    } else {
      path(parts, start, tone.shine, 1.2).setAttribute('opacity', '.88');
      if (style === 'box') {
        path(parts, `M${x - 19} ${y + 4} l4 15 m-36 4 l7 14 m-35 10 l9 11`, tone.shine, 1.2);
      }
    }
  }

  if (style !== 'cornrows') {
    const hanging = style === 'fulani' ? count - 2 : count;
    for (let index = 0; index < hanging; index += 1) {
      const part = index / (hanging - 1);
      const rootX = (style === 'fulani' ? 222 : 224) + part * 94;
      const rootY = (style === 'fulani' ? 203 : 149) - 34 * Math.sin(part * Math.PI) + part * 64;
      const tipX = 148 + part * 198 + Math.sin(index * 2.5) * 8;
      const tipY = end + Math.sin(index * 2.3) * 12 + (1 - part) * 12;
      const curve = `M${rootX} ${rootY} C${rootX - 22} ${rootY + 45} ${tipX - 4} ${tipY - 73} ${tipX} ${tipY - 9} Q${tipX + 1} ${tipY - 4} ${tipX + 3} ${tipY}`;
      plait(art, curve, width, tone);
      if (style === 'box') {
        const anchor = document.createElementNS(art.namespaceURI, 'circle');
        for (const [key, value] of Object.entries({cx: rootX, cy: rootY, r: width * .46, fill: tone.mid, stroke: tone.ink})) anchor.setAttribute(key, value);
        art.append(anchor);
      }
      if (style === 'boho' && (index % 2 === 0 || index === hanging - 1)) {
        curls(art, tipX, tipY - 112, tipY + 24, part < .5 ? -1 : 1, tone);
      }
    }
  }

  if (style === 'fulani') {
    const accent = 'M387 131 Q365 152 360 185 T358 233 Q365 285 375 313';
    plait(art, accent, width * .54, tone);
    for (const y of [298, 305, 312]) {
      path(art, `M${370 + (y - 298) * .3} ${y}h7`, '#e8bf76', 5.2);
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

function updatePreview(animate = false) {
  const key = picked('style');
  const style = styles[key];
  const length = picked('length');
  const size = picked('size');
  const tone = colors[picked('color')];
  const lengthStep = Object.keys(lengths).indexOf(length) - 1;
  const sizeStep = 1 - Object.keys(sizes).indexOf(size);
  const price = style.price + lengthStep * 20 + sizeStep * 30;
  const hours = style.hours + lengthStep * .5 + sizeStep * .5;

  byId('style-note').textContent = style.note;
  byId('selected-color').textContent = tone.name;
  byId('art-style').textContent = style.name;
  byId('art-details').textContent = `${size} · ${length} · ${tone.name}`;
  byId('art-desc').textContent = `Profile drawing showing ${size.toLowerCase()}, ${length.toLowerCase()} ${style.name.toLowerCase()} in ${tone.name.toLowerCase()}.`;
  byId('price').textContent = `$${price}–$${price + 40}`;
  byId('duration').textContent = `${hours}–${hours + 1} hours`;
  draw(key, length, size, tone);
  portrait.classList.remove('is-changing');
  if (animate) {
    requestAnimationFrame(() => portrait.classList.add('is-changing'));
  }
  updateRequest();
}

controls.addEventListener('change', () => updatePreview(true));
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
