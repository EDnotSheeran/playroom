/* BLACKOUT — Gamepad API adapter. Supports standard-mapped Xbox/XInput devices. */
(() => {
  const DEADZONE = 0.16;
  const previous = new Map();
  const cleanAxis = (value) => {
    const n = Number(value) || 0;
    return Math.abs(n) < DEADZONE ? 0 : n;
  };
  const pressed = (button, threshold = 0.5) => Boolean(button && (button.pressed || (button.value || 0) >= threshold));
  const read = () => {
    if (!navigator.getGamepads) return [];
    return Array.from(navigator.getGamepads() || [])
      .filter((pad) => pad && pad.connected)
      .sort((a, b) => a.index - b.index)
      .slice(0, 4);
  };
  const devices = () => read().map((pad, slot) => ({
    index: pad.index,
    slot,
    id: pad.id || "Unknown controller",
    mapping: pad.mapping || "non-standard",
    buttons: pad.buttons ? pad.buttons.length : 0,
    axes: pad.axes ? pad.axes.length : 0,
    connected: pad.connected,
  }));
  const inspect = () => read().map((pad, slot) => ({index:pad.index,slot,id:pad.id||"Gamepad",mapping:pad.mapping||"non-standard",axes:Array.from(pad.axes||[]).map(cleanAxis),buttons:Array.from(pad.buttons||[]).map((button)=>pressed(button))}));
  const poll = () => read().map((pad, slot) => {
    const buttons = Array.from(pad.buttons || []);
    const current = buttons.map((button) => pressed(button));
    const before = previous.get(pad.index) || [];
    const justPressed = current.map((value, index) => value && !before[index]);
    previous.set(pad.index, current);
    const axes = Array.from(pad.axes || []);
    const trigger = buttons[7];
    return {
      index: pad.index,
      slot,
      id: pad.id || "Gamepad",
      mapping: pad.mapping || "non-standard",
      axes: [cleanAxis(axes[0]), cleanAxis(axes[1]), cleanAxis(axes[2]), cleanAxis(axes[3])],
      buttons: current,
      justPressed,
      fire: pressed(trigger, 0.22) || pressed(buttons[5]),
      reload: pressed(buttons[2]),
      pause: Boolean(justPressed[9]),
    };
  });
  window.BlackoutGamepad = {
    available: () => typeof navigator.getGamepads === "function",
    connected: read,
    devices,
    inspect,
    count: () => read().length,
    poll,
  };
})();