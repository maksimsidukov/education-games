import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, play, nextRound } from '../games.mjs';

test('only catching five different flying witches triggers the eruption, once per level', () => {
  const game = createGame('dragon');
  for (let level = 0; level < 10; level++) {
    assert.equal(game.round.caught.length, 0);
    assert.equal(play(game, 4), 'ignored');
    for (let witch = 0; witch < 5; witch++) {
      assert.equal(play(game, witch), witch === 4 ? 'correct' : 'progress');
      assert.equal(play(game, witch), 'ignored');
      assert.equal(game.solved, witch === 4);
    }
    assert.equal(nextRound(game), true);
  }
  assert.equal(game.finished, true);
});
