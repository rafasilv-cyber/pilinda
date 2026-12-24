import test from 'node:test';
import assert from 'node:assert/strict';
import { diff } from '../public/assets/js/interactions/counter.js';

const d = (...a) => new Date(...a);
test('um ano, um mês e um dia', () => assert.deepEqual(diff(d(2023, 0, 1), d(2024, 1, 2)), [1, 1, 1, 0, 0, 0]));
test('fim de mês curto', () => assert.deepEqual(diff(d(2023, 0, 31), d(2023, 1, 28)), [0, 1, 0, 0, 0, 0]));
test('data futura fica zerada', () => assert.deepEqual(diff(d(2030, 0, 1), d(2026, 0, 1)), [0, 0, 0, 0, 0, 0]));
