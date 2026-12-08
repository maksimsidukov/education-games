import { connectPieces } from './transfer.mjs';

const paints = [
  ['красный', '#ed655e', '♥'], ['синий', '#6495ed', '★'], ['жёлтый', '#edbc43', '☀'],
  ['зелёный', '#6bb977', '◆'], ['фиолетовый', '#a885dd', '✿'], ['оранжевый', '#ed9452', '▲'],
];

export function basketRounds(shuffle) {
  return Array.from({ length: 10 }, (_, index) => {
    const count = index < 3 ? 2 : index < 7 ? 3 : 4;
    const bins = shuffle(paints).slice(0, count);
    const balls = shuffle(Array.from({ length: count + 1 + index % 3 }, (_, i) => i % count));
    return { bins, balls, sorted: [], prompt: 'Разложи шарики по корзинкам' };
  });
}

export function sortBall(round, move) {
  const { piece, bin } = move ?? {};
  if (!Number.isInteger(piece) || round.balls[piece] === undefined || round.sorted.includes(piece) ||
      !Number.isInteger(bin) || !round.bins[bin]) return 'ignored';
  if (round.balls[piece] !== bin) return 'retry';
  round.sorted.push(piece);
  return round.sorted.length === round.balls.length ? 'correct' : 'progress';
}

export function showBaskets(host, round, submit) {
  const board = document.createElement('div');
  board.className = 'sorting-table';
  board.innerHTML = '<div class="ball-tray"></div><div class="wicker-row"></div>';
  const tray = board.firstElementChild;
  const row = board.lastElementChild;
  row.style.setProperty('--bins', round.bins.length);
  round.balls.forEach((bin, piece) => {
    const [name, color, mark] = round.bins[bin];
    const ball = document.createElement('button');
    ball.type = 'button';
    ball.className = 'sorting-ball';
    ball.dataset.piece = piece;
    ball.style.setProperty('--paint', color);
    ball.setAttribute('aria-label', 'Шарик, цвет ' + name);
    ball.setAttribute('aria-pressed', 'false');
    ball.textContent = mark;
    tray.append(ball);
  });
  round.bins.forEach(([name, color, mark], index) => {
    const bin = document.createElement('button');
    bin.type = 'button';
    bin.className = 'wicker-bin';
    bin.dataset.destination = index;
    bin.style.setProperty('--paint', color);
    bin.setAttribute('aria-label', 'Корзинка, цвет ' + name);
    bin.innerHTML = '<span class="basket-handle"></span><span class="basket-load"></span><span class="basket-front">' + mark + '</span>';
    row.append(bin);
  });
  host.append(board);
  return connectPieces(board, (ball, bin) => {
    const piece = Number(ball.dataset.piece);
    submit({ piece, bin: Number(bin.dataset.destination) }, ball);
    if (!round.sorted.includes(piece)) return;
    ball.disabled = true;
    const bead = document.createElement('i');
    bin.querySelector('.basket-load').append(bead);
    if (document.activeElement === bin) tray.querySelector(':enabled')?.focus({ preventScroll: true });
  });
}
