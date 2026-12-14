import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const script = readFileSync(new URL('../src/scripts/theme.js', import.meta.url), 'utf8');

function browser(saved = null, blocked = false) {
  const listeners = new Map();
  class Select {
    value = 'system'; disabled = true;
    matches() { return true; }
  }
  const control = new Select();
  const storage = new Map(saved === null ? [] : [['akira-blog:theme', saved]]);
  const document = { documentElement: { dataset: {} }, querySelectorAll: () => [control],
    addEventListener: (name, fn) => listeners.set(name, fn) };
  const window = { addEventListener: (name, fn) => listeners.set(name, fn) };
  const localStorage = {
    getItem: (key) => { if (blocked) throw new Error('blocked'); return storage.get(key) ?? null; },
    setItem: (key, value) => { if (blocked) throw new Error('blocked'); storage.set(key, value); },
  };
  vm.runInNewContext(script, { window, document, localStorage, HTMLSelectElement: Select });
  return { change(value) { control.value = value; listeners.get('change')({ target: control }); }, document, storage, control, listeners };
}

test('theme is restored synchronously before DOMContentLoaded and survives reload', () => {
  for (const mode of ['light', 'dark', 'system']) {
    const state = browser(mode);
    assert.equal(state.document.documentElement.dataset.theme, mode);
    assert.equal(state.control.value, mode);
    assert.equal(state.control.disabled, false);
    state.change('dark');
    assert.equal(browser(state.storage.get('akira-blog:theme')).document.documentElement.dataset.theme, 'dark');
  }
});

test('invalid preference and blocked storage remain usable', () => {
  assert.equal(browser('invalid').document.documentElement.dataset.theme, 'system');
  const state = browser(null, true);
  state.change('light');
  assert.equal(state.control.value, 'light');
});

test('theme control, storage events and back-forward cache resync', () => {
  const state = browser();
  state.change('dark');
  assert.equal(state.document.documentElement.dataset.theme, 'dark');
  state.storage.set('akira-blog:theme', 'light');
  state.listeners.get('storage')({ key: 'akira-blog:theme' });
  assert.equal(state.control.value, 'light');
  state.storage.clear();
  state.listeners.get('pageshow')();
  assert.equal(state.document.documentElement.dataset.theme, 'system');
});
