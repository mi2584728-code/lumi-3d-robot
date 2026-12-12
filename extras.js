/* ==========================================================================
   Lumi - phone extras
   Loaded after mobile.js. Three additions, and nothing here is needed for the
   scene to run:
     1. a move pad, so a thumb can walk Lumi the way W A S D does
     2. a day / night switch
     3. a soft sound layer with a mute button
   ========================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("glcanvas");
  if (!canvas) return;

  var css = `
#ltools, #lpad { position: fixed; z-index: 9; }
#ltools { left: 12px; top: 50%; transform: translateY(-50%);
  display: flex; flex-direction: column; gap: 8px; }
.lbtn {
  font: 600 12px/1 "Segoe UI", Tahoma, Arial, sans-serif;
  color: #d6ecff; cursor: pointer; white-space: nowrap;
  padding: 10px 12px; border-radius: 10px;
  background: linear-gradient(180deg, rgba(32, 58, 104, .95), rgba(18, 32, 62, .95));
  border: 1px solid rgba(96, 214, 255, .32);
  box-shadow: 0 2px 0 rgba(0, 0, 0, .45), inset 0 1px 0 rgba(160, 235, 255, .14);
}
.lbtn:active, .lbtn.on {
  background: linear-gradient(180deg, rgba(70, 200, 255, .95), rgba(30, 120, 190, .95));
  border-color: #8ef3ff; color: #04121f;
}
#lpad { left: 12px; bottom: 74px; display: grid;
  grid-template-columns: repeat(3, 42px); grid-template-rows: repeat(3, 42px);
  gap: 4px; touch-action: none; }
#lpad button {
  font: 700 14px/1 "Segoe UI", Tahoma, Arial, sans-serif;
  color: #d6ecff; cursor: pointer; padding: 0; border-radius: 10px;
  background: linear-gradient(180deg, rgba(32, 58, 104, .95), rgba(18, 32, 62, .95));
  border: 1px solid rgba(96, 214, 255, .32);
  box-shadow: 0 2px 0 rgba(0, 0, 0, .45);
}
#lpad button.down { background: rgba(70, 200, 255, .95); color: #04121f; border-color: #8ef3ff; }
#lpad .up { grid-area: 1 / 2; } #lpad .left { grid-area: 2 / 1; }
#lpad .right { grid-area: 2 / 3; } #lpad .down { grid-area: 3 / 2; }
@media (min-width: 760px) and (min-height: 521px) {
  /* a keyboard is there, so the pad would only be in the way */
  #lpad { display: none; }
}
`;

  var style = document.createElement("style");
  style.id = "lumi-extras-css";
  style.textContent = css;
  document.head.appendChild(style);

  /* ------------------------------ move pad ------------------------------ */
  var pad = document.createElement("div");
  pad.id = "lpad";
  var dirs = [
    ["up", "▲", "KeyW", "قدّم لومي"],
    ["left", "◀", "KeyA", "شمال"],
    ["right", "▶", "KeyD", "يمين"],
    ["down", "▼", "KeyS", "رجّع لومي"]
  ];
  dirs.forEach(function (d) {
    var b = document.createElement("button");
    b.className = d[0];
    b.type = "button";
    b.textContent = d[1];
    b.setAttribute("aria-label", d[3]);
    function down(e) {
      e.preventDefault();
      b.classList.add("down");
      window.dispatchEvent(new KeyboardEvent("keydown", { code: d[2], bubbles: true }));
    }
    function up(e) {
      if (e) e.preventDefault();
      b.classList.remove("down");
      window.dispatchEvent(new KeyboardEvent("keyup", { code: d[2], bubbles: true }));
    }
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointercancel", up);
    b.addEventListener("pointerleave", up);
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    pad.appendChild(b);
  });
  document.body.appendChild(pad);

  /* ---------------------------- tools column ---------------------------- */
  var tools = document.createElement("div");
  tools.id = "ltools";

  var dayBtn = document.createElement("button");
  dayBtn.className = "lbtn";
  dayBtn.type = "button";
  dayBtn.textContent = "☀ يوم";
  dayBtn.title = "تبديل بين الليل والنهار";

  var soundBtn = document.createElement("button");
  soundBtn.className = "lbtn";
  soundBtn.type = "button";
  soundBtn.textContent = "♪ صوت";
  soundBtn.title = "تشغيل أو كتم الصوت";

  tools.appendChild(dayBtn);
  tools.appendChild(soundBtn);
  document.body.appendChild(tools);

  /* ------------------------------ sound -------------------------------- */
  var audio = null;
  var soundOn = false;

  function ensureAudio() {
    if (audio) return audio;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    var ctx = new Ctx();
    var master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    /* a quiet hum: two close sines for the body of the note, a triangle an
       octave up for air, and a slow tremolo so it never sits perfectly still */
    var hum = ctx.createGain();
    hum.gain.value = 0.055;
    hum.connect(master);

    var a = ctx.createOscillator(); a.type = "sine"; a.frequency.value = 110;
    var b = ctx.createOscillator(); b.type = "sine"; b.frequency.value = 110.6;
    var c = ctx.createOscillator(); c.type = "triangle"; c.frequency.value = 220.4;
    var cg = ctx.createGain(); cg.gain.value = 0.16;
    a.connect(hum); b.connect(hum); c.connect(cg); cg.connect(hum);

    var lfo = ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 0.09;
    var lfoGain = ctx.createGain(); lfoGain.gain.value = 0.022;
    lfo.connect(lfoGain); lfoGain.connect(hum.gain);

    a.start(); b.start(); c.start(); lfo.start();
    audio = { ctx: ctx, master: master };
    return audio;
  }

  function blip(freq) {
    if (!soundOn || !audio) return;
    var ctx = audio.ctx;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq || 520;
    g.gain.value = 0;
    o.connect(g);
    g.connect(audio.master);
    var t = ctx.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.start(t);
    o.stop(t + 0.4);
  }

  soundBtn.addEventListener("click", function () {
    var a = ensureAudio();
    if (!a) return;
    soundOn = !soundOn;
    if (a.ctx.state === "suspended") a.ctx.resume();
    var t = a.ctx.currentTime;
    a.master.gain.cancelScheduledValues(t);
    a.master.gain.setTargetAtTime(soundOn ? 1 : 0, t, 0.15);
    soundBtn.textContent = soundOn ? "🔇 كتم" : "♪ صوت";
    soundBtn.classList.toggle("on", soundOn);
    if (soundOn) blip(660);
  });

  /* the joint buttons in the dock get a soft click while the sound is on */
  var dock = document.getElementById("dock");
  if (dock) dock.addEventListener("pointerdown", function () { blip(480); }, true);

  /* a small hook so the state can be checked without listening */
  window.lumiSoundOn = function () { return soundOn; };

  /* ---------------------------- day / night ---------------------------- */
  var day = false;
  dayBtn.addEventListener("click", function () {
    if (typeof window.lumiSetDay !== "function") return;
    day = !day;
    window.lumiSetDay(day);
    dayBtn.textContent = day ? "🌙 ليل" : "☀ يوم";
    dayBtn.classList.toggle("on", day);
    blip(day ? 620 : 420);
  });
})();
