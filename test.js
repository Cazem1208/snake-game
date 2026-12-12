const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const code = html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const g = {};
vm.runInNewContext(code + ';Object.assign(out,{createState,turn,step,placeFood,stepDelay,swipeDirection})', { out: g });
const head = s => [s.snake[0].x, s.snake[0].y].join();

test('moves one square', () => assert.strictEqual(head(g.step(g.createState())), '11,10'));
test('eating adds score and length', () => {
  const s = g.step({ ...g.createState(), food: { x: 11, y: 10 } });
  assert.strictEqual(s.score, 1);
  assert.strictEqual(s.snake.length, 4);
});
test('wall ends the game', () => {
  assert.strictEqual(g.step({ ...g.createState(), snake: [{ x: 19, y: 0 }] }).over, true);
});
test('hitting itself ends the game', () => {
  const snake = [{x:5,y:5},{x:5,y:6},{x:6,y:6},{x:6,y:5},{x:6,y:4}];
  assert.strictEqual(g.step({ ...g.createState(), snake }).over, true);
});
test('cannot reverse', () => {
  assert.strictEqual(g.step(g.turn(g.createState(), 'left')).dir, 'right');
});
test('two quick turns both happen, one per step', () => {
  const s = g.step(g.turn(g.turn(g.createState(), 'up'), 'left'));
  assert.strictEqual(head(s), '10,9');
  assert.strictEqual(head(g.step(s)), '9,9');
});
test('only two turns are remembered', () => {
  const s = ['up', 'left', 'down'].reduce(g.turn, g.createState());
  assert.strictEqual(s.queue.join(), 'up,left');
});
test('speeds up with score but has a limit', () => {
  assert.strictEqual(g.stepDelay(0), 150);
  assert.ok(g.stepDelay(5) < g.stepDelay(0));
  assert.strictEqual(g.stepDelay(500), 70);
});
test('may move into the square the tail is leaving', () => {
  const snake = [{x:5,y:5},{x:5,y:6},{x:6,y:6},{x:6,y:5}];
  assert.strictEqual(g.step({ ...g.createState(), snake }).over, false);
});
test('full board gives no food', () => {
  const snake = [];
  for (let x = 0; x < 20; x++) for (let y = 0; y < 20; y++) snake.push({ x, y });
  assert.strictEqual(g.placeFood(snake, Math.random), null);
});
test('a swipe follows its longer direction', () => {
  assert.strictEqual(g.swipeDirection(40, 10), 'right');
  assert.strictEqual(g.swipeDirection(-40, 10), 'left');
  assert.strictEqual(g.swipeDirection(5, -30), 'up');
  assert.strictEqual(g.swipeDirection(5, 30), 'down');
});
test('a tiny movement is a tap, not a swipe', () => {
  assert.strictEqual(g.swipeDirection(8, -6), null);
});
