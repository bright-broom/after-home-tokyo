import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom にない機能のうち、部品が使うものだけを補う
Element.prototype.scrollIntoView = () => {};
Object.assign(globalThis, {
  CSS: { escape: (value: string) => value.replace(/[^\w-]/g, (character) => `\\${character}`) },
});

afterEach(cleanup);
