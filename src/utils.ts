export * from 'entity-ctrl/utils';

/**
 * `true` if in browser environment
 */
export const IS_BROWSER = typeof window === 'object' && typeof window.document === 'object';
