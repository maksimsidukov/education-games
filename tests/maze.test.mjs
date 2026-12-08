import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, nextRound, play } from '../games.mjs';

test('all ten rabbit mazes can be walked to the carrot with adjacent steps', () => {
  const game = createGame('maze');
  const layouts = new Set();
  for (let level = 0; level < 10; level++) {
    const round = game.round;
    const { tiles, width, rabbit, goal } = round;
    layouts.add(tiles);
    assert.equal(tiles.length % width, 0);
    assert.equal(play(game, goal), 'ignored');
    assert.equal(play(game, tiles.indexOf('#')), 'ignored');
    assert.equal(round.rabbit, rabbit);
    const paths = [[rabbit]];
    const visited = new Set([rabbit]);
    let solution;
    for (const path of paths) {
      const current = path.at(-1);
      if (current === goal) { solution = path; break; }
      for (const cell of [current - width, current + width, current - 1, current + 1]) {
        if (cell < 0 || cell >= tiles.length || Math.abs(current % width - cell % width) > 1 ||
            visited.has(cell) || tiles[cell] === '#') continue;
        visited.add(cell);
        paths.push([...path, cell]);
      }
    }
    assert.ok(solution, 'reachable carrot on level ' + (level + 1));
    assert.equal(play(game, solution[1]), 'progress');
    assert.equal(play(game, rabbit), 'progress');
    for (const cell of solution.slice(1)) assert.equal(play(game, cell), cell === goal ? 'correct' : 'progress');
    assert.equal(nextRound(game), true);
  }
  assert.equal(layouts.size, 10);
  assert.equal(game.finished, true);
});
