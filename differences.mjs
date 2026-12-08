const scenes = [
  ['На лугу', '#a8dcea', '#a5cd79', '🌤️ 🦋 ☁️ 🌷 🐇 🌼', ['🦋', '🐞']],
  ['У пруда', '#cadfea', '#8ccbc2', '🌞 🐦 ☁️ 🦆 🪷 🐸', ['🦆', '🦢']],
  ['В саду', '#ffe1a3', '#aed38c', '☁️ 🐝 🦋 🍎 🌻 🍐', ['🍎', '🍊']],
  ['В море', '#a5dfea', '#7ec3df', '🌞 🕊️ ☁️ 🐳 ⛵ 🐬', ['⛵', '🚤'], ['🐬', '🐠']],
  ['На ферме', '#badfeb', '#d2cb81', '☀️ 🐦 ☁️ 🚜 🐄 🐓', ['🐄', '🐑'], ['🐦', '🦋']],
  ['На полянке', '#f4d0b4', '#98c485', '🌥️ 🍃 🐝 🍄 🦊 🌸', ['🍄', '🌻'], ['🐝', '🐞']],
  ['На берегу', '#bce6ed', '#f2d191', '☀️ 🪁 🕊️ 🐚 🦀 🪣', ['🐚', '⭐'], ['🪁', '🎈']],
  ['В космосе', '#7779ac', '#a097b8', '🌙 ⭐ 🪐 🚀 🛰️ 🌍', ['🌙', '🌞'], ['🚀', '🛸'], ['🌍', '🌕']],
  ['Зимой', '#a6cfe2', '#e7ede3', '🌤️ ❄️ ☁️ ⛄ 🛷 🌲', ['⛄', '🐻‍❄️'], ['🛷', '⛸️'], ['❄️', '⭐']],
  ['На пикнике', '#f6d4ab', '#c4cc8c', '🌤️ 🦋 🪁 🧺 🍉 🧁', ['🪁', '🎈'], ['🍉', '🍓'], ['🦋', '🐝']],
];

export function differenceRounds(shuffle) {
  return scenes.map(([name, sky, ground, icons, ...changes]) => {
    const items = icons.split(' ');
    const original = [...shuffle(items.slice(0, 3)), ...shuffle(items.slice(3))];
    const replacements = new Map(changes);
    const altered = original.map(icon => replacements.get(icon) ?? icon);
    return { name, sky, ground, original, altered, total: changes.length, found: [], prompt: 'Найди отличия на картинках' };
  });
}

export function spotDifference(round, cell) {
  if (!Number.isInteger(cell) || !round.original[cell] || round.found.includes(cell)) return 'ignored';
  if (round.original[cell] === round.altered[cell]) return 'retry';
  round.found.push(cell);
  return round.found.length === round.total ? 'correct' : 'progress';
}

export function showDifferences(host, round, submit) {
  const album = document.createElement('div');
  album.className = 'difference-album';
  album.style.setProperty('--sky', round.sky);
  album.style.setProperty('--ground', round.ground);
  const count = document.createElement('div');
  count.className = 'difference-score';
  count.setAttribute('role', 'status');
  const refresh = () => { count.textContent = 'Найдено ' + round.found.length + ' из ' + round.total; };
  refresh();
  for (const [side, icons] of [round.original, round.altered].entries()) {
    const scene = document.createElement('div');
    scene.className = 'difference-scene';
    scene.setAttribute('role', 'group');
    scene.setAttribute('aria-label', round.name + (side ? ', справа' : ', слева'));
    icons.forEach((icon, cell) => {
      const spot = document.createElement('button');
      spot.type = 'button';
      spot.dataset.spot = cell;
      spot.textContent = icon;
      scene.append(spot);
    });
    album.append(scene);
  }
  album.addEventListener('click', event => {
    const button = event.target.closest('[data-spot]');
    if (!button || button.disabled) return;
    const cell = Number(button.dataset.spot);
    submit(cell, button);
    if (!round.found.includes(cell)) return;
    for (const spot of album.querySelectorAll('[data-spot="' + cell + '"]')) spot.disabled = true;
    refresh();
  });
  host.append(album, count);
}
