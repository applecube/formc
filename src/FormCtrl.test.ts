import { FieldCtrl } from './FieldCtrl.js';
import { FormCtrl } from './FormCtrl.js';

describe('base', () => {
  test('create', () => {
    const form1 = new FormCtrl();
    expect(form1.key).toBe(undefined);

    const form2 = new FormCtrl(1);
    expect(form2.key).toBe(1);

    const form3 = new FormCtrl('asd');
    expect(form3.key).toBe('asd');

    const f = () => {};
    const form4 = new FormCtrl(f);
    expect(form4.key).toBe(f);
  });

  test('static', () => {
    FormCtrl.clearCache();

    new FormCtrl();

    const form1 = new FormCtrl(1);
    const form2 = new FormCtrl('asd');
    const form3 = new FormCtrl(true);

    const f = () => {};
    const form4 = new FormCtrl(f);

    const o = {};
    const form5 = new FormCtrl(o);

    expect(FormCtrl.get(undefined)).toBe(undefined);
    expect(FormCtrl.get(1)).toBe(form1);
    expect(FormCtrl.get('asd')).toBe(form2);
    expect(FormCtrl.get(true)).toBe(form3);
    expect(FormCtrl.get(f)).toBe(form4);
    expect(FormCtrl.get(o)).toBe(form5);

    expect(FormCtrl.keys()).toStrictEqual([1, 'asd', true, f, o]);

    FormCtrl.clearCache();
    expect(FormCtrl.get(1)).toBe(undefined);
    expect(FormCtrl.keys()).toStrictEqual([]);
  });
});

describe('fields', () => {
  test('create fields', () => {
    const form = new FormCtrl();

    const fc1 = form.createField('field_1');
    const fc2 = form.field('field_2');

    expect(fc1 instanceof FieldCtrl).toBe(true);
    expect(fc2 instanceof FieldCtrl).toBe(true);

    expect(form.field('field_never', true)).toBe(undefined);

    expect(form.fields).toStrictEqual(['field_1', 'field_2']);
  });
});
