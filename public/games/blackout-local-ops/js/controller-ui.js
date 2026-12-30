/* Controller status and live input tester for BLACKOUT. */
(() => {
  const status = document.getElementById("controllerStatus");
  const panel = document.getElementById("controllerPanel");
  const list = document.getElementById("controllerList");
  const open = document.getElementById("controllerTestButton");
  const close = document.getElementById("controllerClose");
  const refresh = document.getElementById("controllerRefresh");
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render() {
    if (!window.BlackoutGamepad) {
      if (status) status.textContent = "CONTROLLER API UNAVAILABLE";
      if (list) list.innerHTML = '<p class="controller-empty">This browser does not expose the Gamepad API.</p>';
      return;
    }
    const pads = window.BlackoutGamepad.connected();
    if (status) {
      status.textContent = pads.length ? "CONTROLLERS " + pads.length + " / 4 CONNECTED" : "NO CONTROLLER · PRESS ANY BUTTON";
      status.classList.toggle("connected", pads.length > 0);
    }
    if (!list) return;
    if (!pads.length) {
      list.innerHTML = '<div class="controller-empty"><strong>No controller detected.</strong><p>Connect your Xbox controller, keep this page focused, then press A / Menu / any button once. Some browsers only expose a controller after its first button press.</p><p>Use a USB cable or pair the controller over Bluetooth, then press CHECK AGAIN.</p></div>';
      return;
    }
    list.innerHTML = pads.map((pad, slot) => {
      const inputs = window.BlackoutGamepad.inspect();
      const live = inputs.find((item) => item.index === pad.index);
      const axes = live ? live.axes.map((n) => n.toFixed(2)).join(" / ") : "—";
      const buttons = live ? live.buttons.map((v, i) => v ? i : null).filter((v) => v !== null).join(", ") : "";
      return '<div class="controller-device"><div><b>PLAYER ' + (slot + 1) + '</b><span class="controller-ok">CONNECTED</span></div><strong>' + esc(pad.id) + '</strong><small>Index ' + pad.index + ' · ' + esc(pad.mapping) + ' · ' + pad.axes + ' axes · ' + pad.buttons + ' buttons</small><small>Live axes: ' + axes + '</small><small>Pressed buttons: ' + (buttons || "none") + '</small></div>';
    }).join("");
  }
  function show() { if (panel) panel.classList.remove("hidden"); render(); }
  function hide() { if (panel) panel.classList.add("hidden"); }
  open?.addEventListener("click", show);
  close?.addEventListener("click", hide);
  refresh?.addEventListener("click", render);
  window.addEventListener("blackout-controller-refresh", render);
  window.addEventListener("gamepadconnected", render);
  window.addEventListener("gamepaddisconnected", render);
  window.addEventListener("keydown", (event) => { if (event.key === "Escape") hide(); });
  setInterval(render, 250);
  render();
})();