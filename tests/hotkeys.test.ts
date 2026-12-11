import { describe, expect, it, vi } from "vitest";
import { HotkeyManager, comboFromEvent, isEditableTarget, parseCombo } from "../src/hotkeys";

function ev(key: string, extra: Record<string, unknown> = {}) {
  return { key, preventDefault: vi.fn(), target: { tagName: "DIV" }, ...extra };
}

describe("HotkeyManager", () => {
  it("matches modifier chords", () => {
    const manager = new HotkeyManager();
    const handler = vi.fn();
    manager.register("ctrl+k", handler);
    expect(manager.handle(ev("k", { ctrlKey: true }))).toBe(true);
    expect(handler).toHaveBeenCalledOnce();
  });

  it("matches sequences within timeout", () => {
    const manager = new HotkeyManager(undefined, { sequenceTimeoutMs: 10_000 });
    const handler = vi.fn();
    manager.register("g d", handler);
    manager.handle(ev("g"));
    expect(manager.handle(ev("d"))).toBe(true);
    expect(handler).toHaveBeenCalledOnce();
  });

  it("respects scopes and editable targets", () => {
    const manager = new HotkeyManager();
    const handler = vi.fn();
    manager.register("ctrl+s", handler, { scope: "editor" });
    expect(manager.handle(ev("s", { ctrlKey: true }))).toBe(false);
    manager.setScope("editor");
    expect(manager.handle({ ...ev("s", { ctrlKey: true }), target: { tagName: "INPUT" } })).toBe(false);
    expect(manager.handle(ev("s", { ctrlKey: true }))).toBe(true);
  });

  it("normalizes combos and events", () => {
    expect(parseCombo("Cmd+Shift+P")).toEqual(["meta+shift+p"]);
    expect(comboFromEvent({ key: "P", shiftKey: true, metaKey: true } as any)).toBe("meta+shift+p");
    expect(isEditableTarget({ tagName: "textarea" })).toBe(true);
  });
});
