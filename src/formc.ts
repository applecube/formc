import { FormCtrl } from './FormCtrl.js';
import { FieldCtrl } from './FieldCtrl.js';
import type { FormKey, AnyValues } from './types.js';

interface FormCtrlFunction {
  <VO extends object = AnyValues>(key?: FormKey): FormCtrl<VO>;

  field: <V = any>(defaultValue?: V, field?: any) => FieldCtrl<{ standalone: V }, 'standalone'>;

  get: <VO extends object = AnyValues>(key: FormKey) => FormCtrl<VO> | undefined;

  keys: () => FormKey[];

  clearCache: () => void;
}

export const formc: FormCtrlFunction = (key) => new FormCtrl<any>(key);

formc.field = (defaultValue, field) => new FieldCtrl(field ?? 'standalone', null, defaultValue);

formc.get = (key: FormKey) => FormCtrl.get(key);

formc.keys = () => FormCtrl.keys();

formc.clearCache = () => FormCtrl.clearCache();
