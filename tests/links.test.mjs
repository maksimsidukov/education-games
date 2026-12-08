import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, nextRound, play } from '../games.mjs';

test('each animal gets its own matching object and a wrong answer can be corrected', () => {
  const game = createGame('links');
  assert.equal(new Set(game.rounds.map(round => round.friend.picture)).size, 10);
  for (let i = 0; i < 10; i++) {
    const { choices, target } = game.round;
    assert.equal(new Set(choices.map(c => c.picture)).size, i < 3 ? 2 : i < 7 ? 3 : 4);
    assert.equal(play(game, choices.find(c => c !== target).id), 'retry');
    assert.equal(play(game, target.id), 'correct');
    assert.ok(nextRound(game));
  }
  assert.ok(game.finished);
});
