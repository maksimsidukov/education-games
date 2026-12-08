import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, nextRound, play } from '../games.mjs';

test('ten different pictures grow from two to nine shuffled pieces and require every correct placement', () => {
  const game = createGame('puzzles');
  assert.equal(new Set(game.rounds.map(round => round.scene)).size, 10);
  assert.deepEqual(game.rounds.map(round => round.order.length), [2,2,4,4,4,6,6,6,9,9]);
  for (const round of game.rounds) {
    const { order } = round;
    assert.equal(new Set(order).size, order.length);
    assert.ok(order.some((piece, index) => piece !== index));
    assert.equal(play(game, { piece: order[0], slot: order[1] }), 'retry');
    order.forEach((piece, i) => {
      assert.equal(play(game, { piece, slot: piece }), i + 1 === order.length ? 'correct' : 'progress');
      assert.equal(play(game, { piece, slot: piece }), 'ignored');
    });
    assert.ok(nextRound(game));
  }
  assert.ok(game.finished);
});
