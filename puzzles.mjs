import { connectPieces } from './transfer.mjs';

const pictures = ['Парусник', 'Лиса', 'Паровоз', 'Кит', 'Самолёт', 'Трактор', 'Ёжик', 'Воздушный шар', 'Черепаха', 'Зайчик'];
const grids = [[2,1], [1,2], [2,2], [2,2], [2,2], [3,2], [2,3], [3,2], [3,3], [3,3]];

export function puzzleRounds(shuffle) {
  const scenes = shuffle(pictures.map((_, index) => index));
  return grids.map(([cols, rows], level) => {
    const scene = scenes[level];
    const order = shuffle(Array.from({ length: cols * rows }, (_, i) => i));
    if (order.every((piece, i) => piece === i)) order.push(order.shift());
    return { scene, name: pictures[scene], cols, rows, order, placed: [], prompt: 'Собери картинку из кусочков' };
  });
}

export function fitPiece(round, move) {
  const { piece, slot } = move ?? {};
  if (!round.order.includes(piece) || !round.order.includes(slot) || round.placed.includes(piece) || round.placed.includes(slot)) return 'ignored';
  if (piece !== slot) return 'retry';
  round.placed.push(piece);
  return round.placed.length === round.order.length ? 'correct' : 'progress';
}

function fragment(round, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'puzzle-fragment';
  const { cols, rows, scene } = round;
  const x = scene % 5 * cols + index % cols;
  const y = Math.floor(scene / 5) * rows + Math.floor(index / cols);
  button.style.backgroundSize = (5 * cols * 100) + '% ' + (2 * rows * 100) + '%';
  button.style.backgroundPosition = (100 * x / (5 * cols - 1)) + '% ' + (100 * y / (2 * rows - 1)) + '%';
  return button;
}

export function showPuzzle(host, round, submit) {
  const table = document.createElement('div');
  table.className = 'puzzle-table';
  table.style.setProperty('--cols', round.cols);
  table.style.setProperty('--rows', round.rows);
  const board = document.createElement('div');
  board.className = 'puzzle-board';
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Картинка «' + round.name + '»');
  for (let i = 0; i < round.order.length; i++) {
    const slot = fragment(round, i);
    slot.dataset.destination = i;
    slot.setAttribute('aria-label', 'Место ' + (i + 1));
    board.append(slot);
  }
  const tray = document.createElement('div');
  tray.className = 'puzzle-tray';
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', 'Кусочки картинки');
  for (const i of round.order) {
    const piece = fragment(round, i);
    piece.dataset.piece = i;
    piece.setAttribute('aria-pressed', 'false');
    piece.setAttribute('aria-label', 'Кусочек ' + (i + 1));
    tray.append(piece);
  }
  table.append(board, tray);
  host.append(table);
  return connectPieces(table, (piece, slot) => {
    const index = Number(piece.dataset.piece);
    submit({ piece: index, slot: Number(slot.dataset.destination) }, piece);
    if (!round.placed.includes(index)) return;
    piece.disabled = slot.disabled = true;
    if (round.placed.length === round.order.length) board.classList.add('complete');
    else if (document.activeElement === document.body || document.activeElement === slot) {
      tray.querySelector(':enabled')?.focus({ preventScroll: true });
    }
  });
}
