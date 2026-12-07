import test from 'node:test';
import assert from 'node:assert/strict';
import { mogadishuDateKey, sadaqahSchedules } from '../src/sadaqah-schedules.js';

test('Sadaqah offers five schedules and uses the Mogadishu calendar boundary', () => {
  assert.deepEqual(sadaqahSchedules.map(schedule => schedule.id), ['daily','weekly','friday','monthly','monday-thursday']);
  assert.equal(mogadishuDateKey(new Date('2026-12-07T20:59:00Z')), '2026-12-07');
  assert.equal(mogadishuDateKey(new Date('2026-12-07T21:00:00Z')), '2026-12-08');
});
