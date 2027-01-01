import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom にない機能のうち、部品が使うものだけを補う
Element.prototype.scrollIntoView = () => {};
Blob.prototype.arrayBuffer ??= function (this: Blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result as ArrayBuffer));
    reader.addEventListener('error', () => reject(reader.error));
    reader.readAsArrayBuffer(this);
  });
};
Object.assign(globalThis, {
  CSS: { escape: (value: string) => value.replace(/[^\w-]/g, (character) => `\\${character}`) },
});

afterEach(cleanup);
