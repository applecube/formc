import { FieldCtrl } from './FieldCtrl.js';
import { formc } from './formc.js';
import { FormCtrl } from './FormCtrl.js';

describe('formc base', () => {
  test('create', () => {
    const form = formc();
    const form1 = formc(1);
    const form2 = formc('asd');

    expect(form instanceof FormCtrl).toBe(true);
    expect(form1 instanceof FormCtrl).toBe(true);
    expect(form2 instanceof FormCtrl).toBe(true);

    expect(formc.keys()).toStrictEqual([1, 'asd']);

    expect(formc.get(1)).toBe(form1);
    expect(formc.get('asd')).toBe(form2);
    expect(formc.get(10)).toBe(undefined);

    formc.clearCache();
    expect(formc.get(1)).toBe(undefined);
    expect(formc.get('asd')).toBe(undefined);
    expect(formc.get(10)).toBe(undefined);

    expect(formc.keys()).toStrictEqual([]);
  });

  test('field', () => {
    const fc1 = formc.field();
    expect(fc1 instanceof FieldCtrl).toBe(true);
    expect(fc1.parent).toBe(null);
    expect(fc1.field).toBe('standalone');
    expect(fc1.value).toBe(undefined);

    const fc2 = formc.field(0, 'field_1');
    expect(fc2 instanceof FieldCtrl).toBe(true);
    expect(fc2.parent).toBe(null);
    expect(fc2.field).toBe('field_1');
    expect(fc2.value).toBe(0);
  });
});
