import type { BaseService } from './base.service.js';

type AsyncMethod = (...args: never[]) => Promise<unknown>;

// Envía a handleException cualquier error del método, sin repetir try/catch en cada uno
export function HandleErrors() {
  return <T extends AsyncMethod>(
    _target: object,
    _key: string,
    descriptor: TypedPropertyDescriptor<T>,
  ): void => {
    const original = descriptor.value as T;
    descriptor.value = async function (
      this: BaseService,
      ...args: Parameters<T>
    ) {
      try {
        return await original.apply(this, args);
      } catch (error) {
        this.handleException(error);
      }
    } as T;
  };
}
