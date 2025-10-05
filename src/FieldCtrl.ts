import { FieldCtrl as FieldCtrlBase } from 'entity-ctrl/FieldCtrl';
import type { AnyValues, Field, FieldParamListenersInternal, FieldValue } from './types.js';
import { getElementValue, getElementsValue, setElementValue, setElementsValue } from './dom.js';
import { IS_BROWSER } from './utils.js';
import type { FormCtrl } from './FormCtrl.js';

let elementToFieldMap: Map<HTMLElement, FieldCtrl<any, any> | Set<FieldCtrl<any, any>>> | null =
  null;
let domEventListener: ((e: Event) => void) | null = null;

export class FieldCtrl<
  VO extends object = AnyValues,
  F extends Field<VO> = Field<VO>,
> extends FieldCtrlBase<VO, F> {
  protected _blurred: number;
  protected _focused: number;

  protected _listeners_blurred: FieldParamListenersInternal<this, number>;
  protected _listeners_focused: FieldParamListenersInternal<this, number>;

  protected _element: HTMLElement | HTMLElement[] | null;

  constructor(field: F, parent?: FormCtrl<VO> | null, defaultValue?: FieldValue<VO, F>) {
    // @ts-expect-error force FormCtrl
    super(field, parent, defaultValue);

    this._blurred = 0;
    this._focused = 0;

    this._listeners_blurred = null;
    this._listeners_focused = null;

    this._element = null;
  }

  /**
   * Number of times field was blurred.
   */
  get blurred() {
    return this._blurred;
  }

  set blurred(b: number) {
    const prev = this._blurred;
    this._blurred = b;
    this._triggerListeners('blurred', prev);
  }

  /**
   * Number of times field was focused.
   */
  get focused() {
    return this._focused;
  }

  set focused(f: number) {
    const prev = this._focused;
    this._focused = f;
    this._triggerListeners('focused', prev);
  }

  override get value() {
    return super.value;
  }

  override set value(value: FieldValue<VO, F>) {
    this._setValueToDOM(value);
    super.value = value;
  }

  override touch(value: FieldValue<VO, F>) {
    this._setValueToDOM(value);
    super.touch(value);
  }

  override reset() {
    const { _blurred: prevBlurred, _focused: prevFocused } = this;
    this._blurred = 0;
    this._focused = 0;

    super.reset();

    this._triggerListeners('blurred', prevBlurred);
    this._triggerListeners('focused', prevFocused);
  }

  protected get _domElementToSetValue(): HTMLElement | HTMLElement[] | null {
    return this._element;
  }

  protected get _domElementToGetValue(): HTMLElement | HTMLElement[] | null {
    return this._element;
  }

  protected _setValueToDOM(value: FieldValue<VO, F>) {
    const el = this._domElementToSetValue;
    if (!el) return;

    if (Array.isArray(el)) setElementsValue(el, value);
    else setElementValue(el, value);
  }

  handleChange(event?: any) {
    const el =
      event && typeof event === 'object' && typeof event.target === 'object'
        ? event.target
        : this._domElementToGetValue;
    if (!el) return;

    super.touch(Array.isArray(el) ? getElementsValue(el) : getElementValue(el));
  }

  handleBlur() {
    const {
      _blurred: prevBlurred,
      _error: prevError,
      _warning: prevWarning,
      _messages: prevMessages,
    } = this;

    this._blurred++;
    this._validate('blur', true);

    // dont want to create temporary objects
    this._triggerListeners('blurred', prevBlurred);
    this._triggerListeners('error', prevError);
    this._triggerListeners('warning', prevWarning);
    this._triggerListeners('messages', prevMessages);
    this._triggerListeners('any');
  }

  handleFocus() {
    const {
      _focused: prevFocused,
      _error: prevError,
      _warning: prevWarning,
      _messages: prevMessages,
    } = this;

    this._focused++;
    this._validate('focus', true);

    // dont want to create temporary objects
    this._triggerListeners('focused', prevFocused);
    this._triggerListeners('error', prevError);
    this._triggerListeners('warning', prevWarning);
    this._triggerListeners('messages', prevMessages);
    this._triggerListeners('any');
  }

  protected _handleEvent(e: any) {
    if (typeof e !== 'object') return;
    switch (e.type) {
      case 'input':
      case 'change': {
        return this.handleChange();
      }
      case 'blur': {
        return this.handleBlur();
      }
      case 'focus': {
        return this.handleFocus();
      }
    }
  }

  /**
   * Binds html element(s) to field.
   * Adds listeners to input, blur, focus events of html element(s).
   */
  bindDOM(element: HTMLElement | HTMLElement[]): this {
    this._element = element;

    if (IS_BROWSER) {
      // ensure Map
      elementToFieldMap = elementToFieldMap || new Map();

      // add element(s) with this field to Map
      for (const el of Array.isArray(element) ? element : [element]) {
        const elementField = elementToFieldMap.get(el);
        if (elementField) {
          if (elementField instanceof Set) {
            elementField.add(this);
          } else {
            const fieldSet = new Set<FieldCtrl<any, any>>();
            fieldSet.add(elementField);
            fieldSet.add(this);
            elementToFieldMap.set(el, fieldSet);
          }
        } else {
          elementToFieldMap.set(el, this);
        }
      }

      // ensure dom event listeners
      if (!domEventListener) {
        domEventListener = (e) => {
          const el = e.target as HTMLElement | null;
          if (!el) return;
          const field = elementToFieldMap!.get(el);
          if (!field) return;

          if (field instanceof Set) {
            for (const fc of field) {
              fc._handleEvent(e);
            }
          } else {
            field._handleEvent(e);
          }
        };
        const body = document.body;
        body.addEventListener('input', domEventListener);
        body.addEventListener('blur', domEventListener);
        body.addEventListener('focus', domEventListener);
      }
    }

    return this;
  }

  /**
   * Unbinds html element(s) from field.
   * Removes event listeners of html element(s).
   */
  unbindDOM(): this {
    const element = this._element;
    this._element = null;

    if (IS_BROWSER && elementToFieldMap) {
      // remove this field from registered element fields
      // if only this field was registered for element - remove element from Map
      // if Map is empty after - remove Map
      for (const el of Array.isArray(element) ? element : [element]) {
        if (!el) continue;
        const field = elementToFieldMap.get(el);
        if (!field) continue;
        if (field instanceof Set) {
          field.delete(this);
          if (field.size < 2) {
            const finalField = field.keys().next().value;
            if (finalField) elementToFieldMap.set(el, finalField);
            else elementToFieldMap.delete(el);
          }
        } else if (field === this) {
          elementToFieldMap.delete(el);
        }
      }

      // if no binded elements left - remove dom listeners and remove Map
      if (!elementToFieldMap.size) {
        if (domEventListener) {
          const body = document.body;
          body.removeEventListener('input', domEventListener);
          body.removeEventListener('blur', domEventListener);
          body.removeEventListener('focus', domEventListener);
          domEventListener = null;
        }
        elementToFieldMap = null;
      }
    }

    return this;
  }
}
