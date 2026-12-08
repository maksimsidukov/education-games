const layouts = [
  ['S..#', '##.G'],
  ['S#G.', '.#.#', '...#'],
  ['#..G', '#.##', 'S...'],
  ['S...#', '.#.##', '.#..G', '..###'],
  ['G#..#', '.#.S#', '...#.', '##...'],
  ['....G', '.####', '..#..', '#...S'],
  ['S#....', '.#.##.', '...#..', '####G#'],
  ['S..#..', '.#...#', '.###.#', '..#..#', '#...#G', '##....'],
  ['G#.....', '.#.###.', '...#...', '##.#.##', '...#..S'],
  ['S...#G#', '.##.#.#', '.#..#..', '.#.###.', '...#...', '##...#.'],
];

export function mazeRounds() {
  return layouts.map(rows => {
    const tiles = rows.join('');
    const rabbit = tiles.indexOf('S');
    return {
      tiles, width: rows[0].length, rabbit, goal: tiles.indexOf('G'),
      prompt: 'Проведи зайчика к морковке', clip: 'maze',
    };
  });
}

export function walk(round, target) {
  if (!Number.isInteger(target) || target < 0 || target >= round.tiles.length || round.tiles[target] === '#') return 'ignored';
  const dx = Math.abs(target % round.width - round.rabbit % round.width);
  const dy = Math.abs(Math.floor(target / round.width) - Math.floor(round.rabbit / round.width));
  if (dx + dy !== 1) return 'ignored';
  round.rabbit = target;
  return target === round.goal ? 'correct' : 'progress';
}

export function showMaze(host, round, submit) {
  const { width, tiles } = round;
  const board = document.createElement('div');
  board.className = 'rabbit-maze';
  board.style.setProperty('--columns', width);
  board.style.setProperty('--rows', tiles.length / width);
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Лабиринт. Веди зайчика пальцем, нажимай на дорожку или используй стрелки.');
  const cells = Array.from(tiles, (tile, index) => {
    const hedge = tile === '#';
    const cell = document.createElement(hedge ? 'span' : 'button');
    cell.className = hedge ? 'maze-hedge' : 'maze-path';
    if (hedge) cell.setAttribute('aria-hidden', 'true');
    else {
      cell.type = 'button';
      cell.dataset.cell = index;
      cell.tabIndex = -1;
      cell.setAttribute('aria-label', index === round.goal ? 'Морковка' : 'Дорожка');
      if (index === round.goal) cell.innerHTML = '<span aria-hidden="true">🥕</span>';
    }
    board.append(cell);
    return cell;
  });
  const bunny = document.createElement('span');
  bunny.className = 'maze-bunny';
  bunny.setAttribute('aria-hidden', 'true');
  bunny.textContent = '🐇';
  board.append(bunny);
  host.append(board);
  function place() {
    const position = round.rabbit;
    bunny.style.transform = 'translate(' + (position % width) * 100 + '%, ' + Math.floor(position / width) * 100 + '%)';
    cells[position].tabIndex = 0;
    cells[position].setAttribute('aria-label', 'Зайчик');
  }
  function step(target) {
    const previous = round.rabbit;
    if (!cells[target]) return;
    submit(target, cells[target]);
    if (previous === round.rabbit) return;
    cells[previous].tabIndex = -1;
    cells[previous].setAttribute('aria-label', 'Дорожка');
    cells[previous].classList.add('walked');
    place();
    if (target === round.goal) board.classList.add('arrived');
  }
  place();
  board.addEventListener('click', event => {
    const cell = event.target.closest('[data-cell]');
    if (cell) step(Number(cell.dataset.cell));
  });
  const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -width, ArrowDown: width };
  board.addEventListener('keydown', event => {
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    step(round.rabbit + offsets[event.key]);
    if (round.rabbit !== round.goal) cells[round.rabbit].focus({ preventScroll: true });
  });
  let pointer;
  board.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('[data-cell]') !== cells[round.rabbit]) return;
    pointer = event.pointerId;
    board.setPointerCapture(pointer);
  });
  board.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-cell]');
    if (board.contains(cell) && cell) step(Number(cell.dataset.cell));
  });
  board.addEventListener('lostpointercapture', () => { pointer = undefined; });
}
