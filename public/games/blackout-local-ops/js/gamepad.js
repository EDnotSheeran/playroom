/* BLACKOUT — Local Ops | Xbox / standard Gamepad API input */
(() => {
  const previous = new Map();
  const DEADZONE = 0.18;
  const axis = (value) => Math.abs(value || 0) < DEADZONE ? 0 : value;
  const buttonDown = (buttons, index) => Boolean(buttons[index] && (buttons[index].pressed || buttons[index].value > 0.55));

  function connected() {
    if (!navigator.getGamepads) return [];
    return Array.from(navigator.getGamepads())
      .filter((pad) => pad && pad.connected)
      .sort((a, b) => a.index - b.index);
  }

  function poll() {
    const pads = connected();
    const active = new Set(pads.map((pad) => pad.index));
    for (const index of previous.keys()) {
      if (!active.has(index)) previous.delete(index);
    }

    return pads.slice(0, 4).map((pad, slot) => {
      const buttons = pad.buttons || [];
      const now = buttons.map((button) => Boolean(button && (button.pressed || button.value > 0.55)));
      const before = previous.get(pad.index) || [];
      const justPressed = now.map((pressed, index) => pressed && !before[index]);
      previous.set(pad.index, now);

      return {
        index: pad.index,
        slot,
        id: pad.id || "Gamepad",
        axes: [axis(pad.axes[0]), axis(pad.axes[1]), axis(pad.axes[2]), axis(pad.axes[3])],
        buttons: now,
        justPressed,
        fire: buttonDown(buttons, 7) || (buttons[7] && buttons[7].value > 0.25),
        reload: buttonDown(buttons, 2),
        pause: Boolean(justPressed[9]),
      };
    });
  }

  window.BlackoutGamepad = {
    connected,
    count: () => connected().length,
    poll,
  };
})();