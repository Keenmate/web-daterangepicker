/**
 * The suite's base test (rulebook testing.md): the devkit's — page-error guard, console capture,
 * spec helpers and recorders — with the clock pinned, plus this repo's locator helpers. Specs
 * import `test` / `expect` from here, never from `@playwright/test`.
 *
 * The pinned "now" makes the "today" highlight, the Today button and `t` deterministic.
 */
import { test as base } from '@keenmate/web-components-devkit/playwright';

export * from '@keenmate/web-components-devkit/playwright';
export * from './helpers';

/** The pinned "now" every test runs at (a Friday). */
export const FIXED_TODAY = new Date('2026-05-22T10:00:00');

export const test = base.extend({ fixedTime: FIXED_TODAY });
