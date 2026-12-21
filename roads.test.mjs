import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { pathMeters,validPath } from './src/services/roadService';
test('Uzunluk nokta sayısından bağımsızdır',()=>{
  assert.equal(pathMeters([[0,0],[0,1]]),111195);
  assert.equal(pathMeters([[0,0],[0,0.5],[0,1]]),111195);
});
test('Hatalı koordinatlar yol oluşturmaz',()=>{
  assert.equal(validPath([[41,29],[NaN,30]]),false);
  assert.equal(validPath([[41,29],[41,201]]),false);
});
