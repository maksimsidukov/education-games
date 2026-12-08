export function showDragon(host, round, submit) {
  const field = document.createElement('div');
  field.className = 'dragon-field';
  field.setAttribute('role', 'group');
  field.setAttribute('aria-label', 'Дракон в долине вулкана');
  field.innerHTML = `
    <div class="witch-counter" role="status">Ведьмы <b>0 / 5</b></div>
    <div class="eruption" aria-hidden="true"><i class="lava-fountain"></i><i class="lava-flow"></i></div>
    <button type="button" class="dragon-nest" aria-label="Передать ведьму дракону" disabled></button>`;
  host.append(field);
  const eruption = field.querySelector('.eruption');
  const nest = field.querySelector('.dragon-nest');
  for (let i = 0; i < 17; i++) {
    const spark = document.createElement('i');
    spark.className = 'lava-drop';
    const angle = Math.PI * (.1 + .8 * i / 16);
    spark.style.setProperty('--dx', (Math.cos(angle) * 90).toFixed(1) + 'px');
    spark.style.setProperty('--dy', (-Math.sin(angle) * (54 + i % 4 * 13)).toFixed(1) + 'px');
    spark.style.animationDelay = (i % 5 * .09) + 's';
    eruption.append(spark);
  }
  const timers = new Set();
  let grab = null;

  function release() {
    if (!grab) return;
    const { witch, flight, pointer } = grab;
    grab = null;
    if (pointer != null && witch.hasPointerCapture(pointer)) witch.releasePointerCapture(pointer);
    flight.classList.remove('carried');
    flight.style.translate = '';
    witch.setAttribute('aria-pressed', 'false');
    nest.disabled = true;
    nest.classList.remove('in-range');
  }

  function deliver() {
    const { flight, witch, index, pointer } = grab;
    release();
    witch.disabled = true;
    flight.classList.add('caught');
    submit(index, witch);
    field.querySelector('.witch-counter b').textContent = round.caught.length + ' / 5';
    const finished = round.caught.length === 5;
    if (finished) field.classList.add('erupting');
    const timer = setTimeout(() => {
      timers.delete(timer);
      flight.remove();
      if (index + round.lanes < 5) fly(index + round.lanes);
      if (pointer == null && !finished && document.activeElement === document.body) {
        field.querySelector('.flying-witch:enabled')?.focus({ preventScroll: true });
      }
    }, 460);
    timers.add(timer);
  }

  function overDragon(x, y) {
    const box = nest.getBoundingClientRect();
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  }

  function pickup(witch, pointer, x, y) {
    if (grab || witch.disabled) return;
    const flight = witch.parentElement;
    grab = { witch, flight, index: Number(witch.dataset.witch), pointer, x, y, moved: false };
    flight.classList.add('carried');
    witch.setAttribute('aria-pressed', 'true');
    nest.disabled = false;
    if (pointer == null) nest.focus({ preventScroll: true });
    else witch.setPointerCapture(pointer);
  }

  field.addEventListener('pointerdown', event => {
    const witch = event.target.closest('.flying-witch');
    if (witch && event.isPrimary && event.button === 0) pickup(witch, event.pointerId, event.clientX, event.clientY);
  });
  field.addEventListener('pointermove', event => {
    if (grab?.pointer !== event.pointerId) return;
    const dx = event.clientX - grab.x;
    const dy = event.clientY - grab.y;
    if (!grab.moved && Math.hypot(dx, dy) < 6) return;
    grab.moved = true;
    const rotated = getComputedStyle(field).getPropertyValue('--quarter-turn').trim() === '1';
    grab.flight.style.translate = (rotated ? dy : dx) + 'px ' + (rotated ? -dx : dy) + 'px';
    nest.classList.toggle('in-range', overDragon(event.clientX, event.clientY));
  });
  field.addEventListener('pointerup', event => {
    if (grab?.pointer !== event.pointerId) return;
    const travelled = grab.moved || Math.hypot(event.clientX - grab.x, event.clientY - grab.y) >= 6;
    if (travelled && overDragon(event.clientX, event.clientY)) deliver();
    else release();
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    field.addEventListener(type, event => {
      if (grab?.pointer === event.pointerId) release();
    });
  }
  field.addEventListener('click', event => {
    if (event.detail !== 0) return;
    const witch = event.target.closest('.flying-witch');
    if (witch) pickup(witch, null);
    else if (event.target === nest && grab?.pointer === null) deliver();
  });
  field.addEventListener('keydown', event => {
    if (event.key === 'Escape' && grab?.pointer === null) {
      const { witch } = grab;
      release();
      witch.focus({ preventScroll: true });
    }
  });
  nest.addEventListener('blur', () => {
    if (grab?.pointer === null) release();
  });

  function fly(index) {
    const lane = index % round.lanes;
    const flight = document.createElement('div');
    flight.className = 'witch-flight';
    flight.style.top = (round.lanes === 2 ? [13, 46][lane] : [5, 33, 61][lane]) + '%';
    flight.style.animationDuration = round.seconds + 's';
    flight.style.animationDelay = -(round.offset + index * .29) % 1 * round.seconds + 's';
    flight.style.animationDirection = index % 2 ? 'alternate-reverse' : 'alternate';
    const witch = document.createElement('button');
    witch.type = 'button';
    witch.className = 'flying-witch';
    witch.dataset.witch = index;
    witch.setAttribute('aria-label', 'Взять ведьму ' + (index + 1));
    witch.setAttribute('aria-pressed', 'false');
    witch.innerHTML = '<img src="./assets/flying-witch.png" alt="" draggable="false">';
    flight.append(witch);
    field.append(flight);
  }
  for (let lane = 0; lane < round.lanes; lane++) fly(lane);
  return () => {
    release();
    timers.forEach(clearTimeout);
  };
}
