export function showDragon(host, round, submit) {
  const field = document.createElement('div');
  field.className = 'dragon-field';
  field.setAttribute('role', 'group');
  field.setAttribute('aria-label', 'Дракон в долине вулкана');
  field.innerHTML = `
    <div class="witch-counter" role="status">Ведьмы <b>0 / 5</b></div>
    <div class="eruption" aria-hidden="true"><i class="lava-fountain"></i><i class="lava-flow"></i></div>
    <i class="dragon-spell" aria-hidden="true"></i>`;
  host.append(field);
  const eruption = field.querySelector('.eruption');
  const spell = field.querySelector('.dragon-spell');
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
    witch.setAttribute('aria-label', 'Поймать ведьму ' + (index + 1));
    witch.innerHTML = '<img src="./assets/flying-witch.png" alt="" draggable="false">';
    flight.append(witch);
    field.append(flight);
    witch.addEventListener('click', () => {
      if (witch.disabled) return;
      witch.disabled = true;
      flight.classList.add('caught');
      const box = field.getBoundingClientRect();
      const target = witch.getBoundingClientRect();
      const dx = target.left + target.width / 2 - box.left - field.clientWidth * .258;
      const dy = target.top + target.height / 2 - box.top - field.clientHeight * .585;
      spell.style.width = Math.hypot(dx, dy) + 'px';
      spell.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
      spell.getAnimations().forEach(animation => animation.cancel());
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        spell.animate([{ opacity: 0 }, { opacity: .9, offset: .25 }, { opacity: 0 }], 360);
      }
      submit(index, witch);
      field.querySelector('.witch-counter b').textContent = round.caught.length + ' / 5';
      if (round.caught.length === 5) field.classList.add('erupting');
      const timer = setTimeout(() => {
        timers.delete(timer);
        flight.remove();
        if (index + round.lanes < 5) fly(index + round.lanes);
      }, 460);
      timers.add(timer);
    });
  }
  for (let lane = 0; lane < round.lanes; lane++) fly(lane);
  return () => timers.forEach(clearTimeout);
}
