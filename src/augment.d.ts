import 'entity-ctrl/types';

declare module 'entity-ctrl/types' {
  interface FieldParams {
    blurred: number;
    focused: number;
  }

  interface ValidationEventTypes {
    blur: true;
    focus: true;
  }
}
