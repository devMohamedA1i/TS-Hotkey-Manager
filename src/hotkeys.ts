export interface HotkeyBinding {
  combo: string;
  handler: (event: KeyboardEvent) => void;
  scope?: string;
  preventDefault?: boolean;
}

export interface EventTargetLike {
  addEventListener(type: string, listener: (event: any) => void): void;
  removeEventListener(type: string, listener: (event: any) => void): void;
}

export function normalizeKey(key: string): string {
  const lower = key.toLowerCase();
  if (lower === " ") return "space";
  if (lower === "esc") return "escape";
  if (lower === "return") return "enter";
  return lower;
}

export function comboFromEvent(event: KeyboardLike): string {
  const parts: string[] = [];
  if (event.metaKey) parts.push("meta");
  if (event.ctrlKey) parts.push("ctrl");
  if (event.altKey) parts.push("alt");
  if (event.shiftKey) parts.push("shift");
  parts.push(normalizeKey(event.key));
  return parts.join("+");
}

type KeyboardLike = { key: string; metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean; shiftKey?: boolean };

export function parseCombo(combo: string): string[] {
  return combo.split(/\s+/).filter(Boolean).map((part) => normalizeCombo(part));
}

function normalizeCombo(part: string): string {
  return part.split("+").map((piece) => {
    const lower = normalizeKey(piece.trim());
    if (lower === "cmd" || lower === "command" || lower === "⌘") return "meta";
    if (lower === "ctl") return "ctrl";
    if (lower === "opt" || lower === "option") return "alt";
    return lower;
  }).join("+");
}

export function isEditableTarget(target: unknown): boolean {
  if (!target || typeof target !== "object") return false;
  const item = target as Record<string, unknown>;
  const tag = String(item.tagName ?? "").toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || item.isContentEditable === true;
}

export class HotkeyManager {
  private bindings: HotkeyBinding[] = [];
  private sequence: string[] = [];
  private lastKeyAt = 0;
  private scope = "global";
  private listener = (event: any) => this.handle(event);

  constructor(
    private target?: EventTargetLike,
    private options: { sequenceTimeoutMs?: number; ignoreWhenEditable?: boolean } = {},
  ) {}

  attach(target: EventTargetLike = this.target as EventTargetLike) {
    this.target = target;
    target.addEventListener("keydown", this.listener);
    return this;
  }

  detach() {
    this.target?.removeEventListener("keydown", this.listener);
  }

  setScope(scope: string) { this.scope = scope; }
  getScope() { return this.scope; }

  register(combo: string, handler: HotkeyBinding["handler"], options: { scope?: string; preventDefault?: boolean } = {}) {
    const binding: HotkeyBinding = { combo: parseCombo(combo).join(" "), handler, ...options };
    this.bindings.push(binding);
    return () => this.unregister(binding);
  }

  unregister(binding: HotkeyBinding) {
    this.bindings = this.bindings.filter((b) => b !== binding);
  }

  clear() { this.bindings = []; }

  handle(event: any): boolean {
    if (this.options.ignoreWhenEditable !== false && isEditableTarget(event.target)) return false;
    const combo = comboFromEvent(event);
    const now = Date.now();
    if (now - this.lastKeyAt > (this.options.sequenceTimeoutMs ?? 1000)) this.sequence = [];
    this.sequence.push(combo);
    this.lastKeyAt = now;
    if (this.sequence.length > 8) this.sequence = this.sequence.slice(-8);

    for (const binding of this.bindings) {
      if (binding.scope && binding.scope !== this.scope) continue;
      const expected = parseCombo(binding.combo);
      const matchesSequence = expected.length > 1 && this.endsWith(expected);
      const matchesSingle = expected.length === 1 && expected[0] === combo;
      if (matchesSingle || matchesSequence) {
        if (binding.preventDefault !== false && typeof event.preventDefault === "function") event.preventDefault();
        binding.handler(event as KeyboardEvent);
        this.sequence = [];
        return true;
      }
    }
    return false;
  }

  private endsWith(expected: string[]): boolean {
    if (expected.length > this.sequence.length) return false;
    return expected.every((part, index) => this.sequence[this.sequence.length - expected.length + index] === part);
  }
}
