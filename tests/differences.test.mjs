import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, nextRound, play } from '../games.mjs';

test('finding each visible difference once completes exactly ten scenes', () => {
  const game = createGame('differences');
  for (let level = 0; level < 10; level++) {
    const { original, altered, total } = game.round;
    const changes = original.flatMap((icon, i) => icon === altered[i] ? [] : [i]);
    assert.equal(total, changes.length);
    assert.equal(play(game, original.findIndex((icon, i) => icon === altered[i])), 'retry');
    for (const [n, cell] of changes.entries()) {
      assert.equal(play(game, cell), n + 1 === total ? 'correct' : 'progress');
      assert.equal(play(game, cell), 'ignored');
    }
    assert.ok(nextRound(game));
  }
  assert.ok(game.finished);
});
