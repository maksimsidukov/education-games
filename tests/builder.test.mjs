import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, nextRound, play, selectModel } from '../games.mjs';
import { models } from '../models.mjs';

test('all ten chosen models require every block before advancing', () => {
  const game = createGame('builder');
  assert.equal(models.length, 10);
  for (const model of [...models].reverse()) {
    assert.equal(game.round.model, null);
    assert.equal(selectModel(game, model.id), true);
    assert.equal(new Set(game.round.order).size, model.parts.length);
    for (const [index, piece] of game.round.order.entries()) {
      assert.equal(play(game, { piece, slot: piece }), index === model.parts.length - 1 ? 'correct' : 'progress');
      assert.equal(play(game, { piece, slot: piece }), 'ignored');
    }
    assert.equal(nextRound(game), true);
    assert.equal(selectModel(game, model.id), false);
  }
  assert.equal(game.finished, true);
});

test('incorrect drops leave the board intact, equal wheels fit either socket', () => {
  const game = createGame('builder');
  selectModel(game, 'car');
  const wheels = game.round.model.parts.flatMap((part, i) => part.kind === 'wheel' ? [i] : []);
  const body = game.round.model.parts.findIndex(part => part.kind === 'body');
  assert.equal(play(game, { piece: wheels[0], slot: body }), 'retry');
  assert.deepEqual(game.round.placed, []);
  assert.equal(play(game, { piece: wheels[0], slot: wheels[1] }), 'progress');
  assert.equal(play(game, { piece: wheels[1], slot: wheels[1] }), 'ignored');
  assert.equal(selectModel(game, 'boat'), true);
  assert.deepEqual(game.round.placed, []);
});
