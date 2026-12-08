import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, nextRound, play } from '../games.mjs';

test('only unsorted balls of the matching color count in all ten rounds', () => {
  const game = createGame('baskets');
  for (let level = 0; level < 10; level++) {
    const { balls, bins, sorted } = game.round;
    assert.equal(new Set(balls).size, bins.length);
    for (const [piece, bin] of balls.entries()) {
      assert.equal(play(game, { piece, bin: (bin + 1) % bins.length }), 'retry');
      assert.equal(sorted.length, piece);
      assert.equal(play(game, { piece, bin }), piece === balls.length - 1 ? 'correct' : 'progress');
      assert.equal(play(game, { piece, bin }), 'ignored');
    }
    assert.ok(nextRound(game));
  }
  assert.ok(game.finished);
});
