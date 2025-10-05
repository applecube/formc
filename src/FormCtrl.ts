import { EntityCtrl } from 'entity-ctrl/EntityCtrl';
import type { AnyValues, FormKey, Field } from './types.js';
import { FieldCtrl } from './FieldCtrl.js';

export class FormCtrl<VO extends object = AnyValues> extends EntityCtrl<VO> {
  constructor(key?: FormKey) {
    super(key);
  }

  /**
   * Gets form from cache by key.
   */
  static override get<VO extends object = AnyValues>(key: FormKey): FormCtrl<VO> | undefined {
    return super.get(key) as FormCtrl<VO> | undefined;
  }

  /**
   * Gets all registered form keys in cache.
   */
  static override keys(): FormKey[] {
    return super.keys();
  }

  /**
   * Removes all forms from cache.
   */
  static override clearCache(): void {
    return super.clearCache();
  }

  // @ts-expect-error force extended FieldCtrl in runtime
  protected override get _fieldCtor() {
    return FieldCtrl;
  }

  // @ts-expect-error force extended FieldCtrl type
  override field<F extends Field<VO>, S extends boolean = false>(
    field: Field<VO>,
    strict?: S,
  ): S extends true ? FieldCtrl<VO, F> | undefined : FieldCtrl<VO, F> {
    return super.field(field, strict) as any;
  }

  // @ts-expect-error force extended FieldCtrl type
  override createField<F extends Field<VO>>(field: F, defaultValue?: VO[F]): FieldCtrl<VO, F> {
    return super.createField(field, defaultValue) as any;
  }

  /**
   * Binds html element(s) for each field.
   *
   * Creates `FieldCtrl` if there is none.
   * If `strict` is `true` - does not create and processes only existing ones.
   */
  bindDOM(
    elements: Partial<Record<Field<VO>, HTMLElement | HTMLElement[]>>,
    strict?: boolean,
  ): this {
    return this._execForEachFieldKey(elements, (fc, el) => fc.bindDOM(el), strict);
  }

  /**
   * Unbinds html element(s) from each field.
   * If `fields` are not provided - unbinds all fields.
   */
  unbindDOM(fields?: Field<VO>[]): this {
    const fieldsMap = this._fields;
    for (const field of fields || fieldsMap.keys()) {
      const fc = fieldsMap.get(field) as FieldCtrl<VO>;
      if (!fc) continue;
      fc.unbindDOM();
    }
    return this;
  }
}
