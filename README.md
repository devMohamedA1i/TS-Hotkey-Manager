# ts-hotkey-manager

Scoped keyboard-shortcut engine supporting sequences, modifier chords, and input-focus exclusions.

Built in TypeScript for React and local-first web applications—lightweight, strictly typed, and verified with Vitest.

## Problem

Global keydown handlers fire in the wrong scopes and swallow typing in form fields. This manager centralises combo normalization, sequences, and editable-target checks.

## Quickstart

1. Install:

```bash
npm install
```

2. Register shortcuts:

```ts
import { HotkeyManager } from 'ts-hotkey-manager';

const hotkeys = new HotkeyManager(window).attach(window);
hotkeys.register('ctrl+k', () => openPalette());
hotkeys.register('g d', () => goToDashboard(), { scope: 'nav' });
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Combos are normalized (`cmd` to `meta`, `esc` to `escape`, space handling etc.). `HotkeyManager.handle` builds the current combo, maintains a short sequence buffer with timeout, filters by active scope, and ignores events from input/textarea/select/contentEditable targets by default.

## Usage

```ts
hotkeys.setScope('editor');
hotkeys.handle(event);
const unsubscribe = hotkeys.register('ctrl+s', save, { preventDefault: true });
```

Exports are `HotkeyManager`, `comboFromEvent`, `parseCombo`, `normalizeKey`, and `isEditableTarget`.

## License

Apache-2.0. See [LICENSE](LICENSE).
