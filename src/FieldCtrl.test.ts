import { FieldCtrl } from './FieldCtrl.js';

describe('base', () => {
  test('params', () => {
    const fc = new FieldCtrl('field_1', null, '');
    expect(fc.blurred).toBe(0);
    expect(fc.focused).toBe(0);
  });
});
