import { models } from './models.mjs';

function artwork(part) {
  const art = document.createElement('span');
  art.className = 'block-art block-' + part.kind + ' paint-' + part.color;
  art.setAttribute('aria-hidden', 'true');
  return art;
}

function position(element, part) {
  Object.assign(element.style, {
    left: part.x / 120 * 100 + '%', top: part.y / 80 * 100 + '%',
    width: part.width / 120 * 100 + '%', height: part.height / 80 * 100 + '%',
  });
}

export function modelPicture(model) {
  const picture = document.createElement('span');
  picture.className = 'model-picture';
  picture.setAttribute('aria-hidden', 'true');
  for (const part of model.parts) {
    const art = artwork(part);
    position(art, part);
    picture.append(art);
  }
  return picture;
}

export function showModelMenu(host, game, choose) {
  const gallery = document.createElement('div');
  gallery.className = 'model-gallery';
  const completed = new Set(game.rounds.slice(0, game.position).map(round => round.model));
  for (const model of models) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'model-card';
    button.dataset.model = model.id;
    button.disabled = completed.has(model);
    button.append(modelPicture(model), (button.disabled ? '✓ ' : '') + model.name);
    button.addEventListener('click', () => choose(model.id));
    gallery.append(button);
  }
  host.append(gallery);
}

export function showAssembly(host, round, { submit, chooseAgain }) {
  const { model } = round;
  const panel = document.createElement('div');
  panel.className = 'assembly';
  panel.innerHTML = `
    <div class="assembly-meta"><button class="pill model-back" type="button">Выбрать фигурку</button>
      <span class="block-count" role="status"></span></div>
    <div class="assembly-work"><div class="assembly-board"><div class="assembly-drawing"></div></div>
      <div class="block-tray" role="group" aria-label="Детали"></div></div>`;
  host.append(panel);
  const back = panel.querySelector('.model-back');
  const drawing = panel.querySelector('.assembly-drawing');
  const tray = panel.querySelector('.block-tray');
  const counter = panel.querySelector('.block-count');
  back.addEventListener('click', chooseAgain);
  let selected = null;
  let drag = null;

  const sockets = model.parts.map((part, index) => {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'block-slot';
    slot.dataset.slot = index;
    slot.setAttribute('aria-label', 'Место для детали «' + part.name + '»');
    position(slot, part);
    slot.append(artwork(part));
    slot.addEventListener('click', () => {
      if (selected !== null) place(index);
    });
    drawing.append(slot);
    return slot;
  });

  for (const index of round.order) {
    const part = model.parts[index];
    const button = document.createElement('button');
    button.className = 'tray-block';
    button.type = 'button';
    button.dataset.part = index;
    button.setAttribute('aria-label', part.name);
    const art = artwork(part);
    const scale = Math.min(2.2, 78 / part.width, 48 / part.height);
    art.style.width = 'min(94%, ' + part.width * scale + 'px)';
    art.style.aspectRatio = part.width + ' / ' + part.height;
    button.append(art);
    button.addEventListener('click', event => {
      if (event.detail === 0) select(index);
    });
    tray.append(button);
  }

  function select(index) {
    selected = index;
    for (const button of tray.children) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.part) === selected));
    }
  }

  function refresh() {
    for (const button of tray.children) {
      button.disabled = round.placed.some(move => move.piece === Number(button.dataset.part));
    }
    for (const [index, slot] of sockets.entries()) {
      slot.disabled = round.placed.some(move => move.slot === index);
    }
    counter.textContent = 'Детали ' + round.placed.length + ' из ' + model.parts.length;
    back.disabled = round.placed.length === model.parts.length;
  }

  function place(slot) {
    const button = tray.querySelector('[data-part="' + selected + '"]');
    submit({ piece: selected, slot }, button);
    if (round.placed.some(move => move.piece === selected)) {
      select(null);
      refresh();
      if (!back.disabled && (document.activeElement === document.body || document.activeElement === button)) {
        tray.querySelector(':enabled')?.focus({ preventScroll: true });
      }
    }
  }

  // Snap just outside an empty socket as well, so small fingers can cover the outline.
  function nearestSlot(x, y) {
    let best = null;
    let score = Infinity;
    for (const [index, slot] of sockets.entries()) {
      if (slot.disabled) continue;
      const box = slot.getBoundingClientRect();
      const outside = Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
      if (outside > 12) continue;
      const distance = outside * 10 + Math.hypot((x - box.left) / box.width - .5, (y - box.top) / box.height - .5);
      if (distance < score) { score = distance; best = index; }
    }
    return best;
  }

  function clearDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    const pointer = drag.pointer;
    drag = null;
    if (tray.hasPointerCapture(pointer)) tray.releasePointerCapture(pointer);
    for (const slot of sockets) slot.classList.remove('near');
  }

  tray.addEventListener('pointerdown', event => {
    const button = event.target.closest('.tray-block');
    if (drag || !button || button.disabled || event.button !== 0 || !event.isPrimary) return;
    const index = Number(button.dataset.part);
    select(index);
    drag = { pointer: event.pointerId, index, x: event.clientX, y: event.clientY, ghost: null };
    tray.setPointerCapture(event.pointerId);
  });
  tray.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;
      const box = sockets[drag.index].getBoundingClientRect();
      drag.ghost = artwork(model.parts[drag.index]);
      drag.ghost.classList.add('block-ghost');
      drag.ghost.style.width = box.width + 'px';
      drag.ghost.style.height = box.height + 'px';
      panel.append(drag.ghost);
    }
    drag.ghost.style.left = event.clientX + 'px';
    drag.ghost.style.top = event.clientY + 'px';
    const near = nearestSlot(event.clientX, event.clientY);
    sockets.forEach((slot, index) => slot.classList.toggle('near', index === near));
  });
  tray.addEventListener('pointerup', event => {
    if (drag?.pointer !== event.pointerId) return;
    const slot = nearestSlot(event.clientX, event.clientY);
    clearDrag();
    if (slot !== null) place(slot);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    tray.addEventListener(type, event => {
      if (drag?.pointer === event.pointerId) clearDrag();
    });
  }
  select(null);
  refresh();
  return clearDrag;
}
