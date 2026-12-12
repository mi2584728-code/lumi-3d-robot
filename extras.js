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
/* with the control sheet open the sheet owns the screen: the floating pad and
   the day / sound pills would sit on top of its buttons */
#dock.open ~ #lpad, #dock.open ~ #ltools { display: none; }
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

  /* --------------------------- scene groups ----------------------------
     Three extra rows in the button dock, so every key the page knows is also
     a button a thumb can press: the actions that only had a shortcut, four
     camera angles, and three standing poses.
     --------------------------------------------------------------------- */
  var dockEl = document.getElementById("dock");

  function group(label, items) {
    var g = document.createElement("div");
    g.className = "dgroup";
    var l = document.createElement("div");
    l.className = "dlabel";
    l.textContent = label;
    var row = document.createElement("div");
    row.className = "drow";
    items.forEach(function (it) {
      var b = document.createElement("button");
      b.className = "btn";
      b.type = "button";
      b.textContent = it[0];
      if (it[2]) b.title = it[2];
      b.addEventListener("click", function () {
        /* the opening camera sequence holds the camera until something ends it,
           and a click on a dock button counts as that input */
        if (typeof endIntro === "function") endIntro();
        if (typeof touchInput === "function") touchInput();
        blip(520);
        it[1]();
      });
      row.appendChild(b);
    });
    g.appendChild(l);
    g.appendChild(row);
    return g;
  }

  function press(code) {
    window.dispatchEvent(new KeyboardEvent("keydown", { code: code, bubbles: true }));
    window.dispatchEvent(new KeyboardEvent("keyup", { code: code, bubbles: true }));
  }

  /* ---- the camera: four angles, eased so they glide instead of cutting ---- */
  function easeCamera(to) {
    if (typeof L === "undefined") return;
    var from = { yaw: L.camYaw, pitch: L.camPitch, dist: L.camDist };
    var d = to.yaw - from.yaw;
    while (d > Math.PI) d -= Math.PI * 2;      // always turn the short way
    while (d < -Math.PI) d += Math.PI * 2;
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / 420);
      var e = k * k * (3 - 2 * k);
      L.camYaw = from.yaw + d * e;
      L.camPitch = from.pitch + (to.pitch - from.pitch) * e;
      L.camDist = from.dist + (to.dist - from.dist) * e;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  var camFront = function () { easeCamera({ yaw: 0, pitch: 0.16, dist: 7.4 }); };
  var camSide  = function () { easeCamera({ yaw: Math.PI / 2, pitch: 0.16, dist: 7.4 }); };
  var camTop   = function () { easeCamera({ yaw: 0.55, pitch: 1.08, dist: 9.2 }); };
  var camHero  = function () { easeCamera({ yaw: 0.55, pitch: 0.34, dist: 7.2 }); };

  /* ---- the body: three poses, eased the same way ---- */
  function easePose(to) {
    if (typeof J === "undefined") return;
    var names = Object.keys(to);
    var from = {};
    names.forEach(function (k) { from[k] = J[k]; });
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / 380);
      var e = k * k * (3 - 2 * k);
      names.forEach(function (n) { J[n] = from[n] + (to[n] - from[n]) * e; });
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  var poseWave = function () {
    easePose({ armR: 1.95, elbowR: 0.95, armL: 0, elbowL: 0.35, headYaw: 0.35 });
  };
  var poseStretch = function () {
    easePose({ armR: 1.85, armL: 1.85, elbowR: 0, elbowL: 0, legR: 0, legL: 0, kneeR: 0, kneeL: 0, headYaw: 0 });
  };
  var poseReady = function () {
    easePose({ armR: 0.55, armL: 0.55, elbowR: 1.15, elbowL: 1.15, legR: 0.35, legL: -0.35, kneeR: 0.55, kneeL: 0.55, headYaw: 0 });
  };

  if (dockEl) {
    dockEl.appendChild(group("حركات", [
      ["رقص", function () { press("Space"); }, "نفس مفتاح Space"],
      ["نطة", function () { press("KeyJ"); }, "نفس مفتاح J"],
      ["صورة", function () { press("KeyP"); }, "تحفظ صورة PNG للكانفس"],
      ["لون الضوء", function () { press("KeyC"); }, "نفس مفتاح C"]
    ]));
    var camGroup = group("الكاميرا", [
      ["أمامي", camFront], ["جانبي", camSide], ["علوي", camTop], ["بطل", camHero]
    ]);
    camGroup.className = "dgroup camgroup";
    dockEl.appendChild(camGroup);
    dockEl.appendChild(group("أوضاع الجسم", [
      ["تلويح", poseWave], ["تمدد", poseStretch], ["استعداد", poseReady]
    ]));
  }

  /* on a phone the camera row sits right under the robot row, where a thumb
     reaches it, instead of at the bottom of a long sheet */
  var camCss = document.createElement("style");
  camCss.textContent = "@media (max-width: 759px), (max-height: 520px) {" +
    "#dock .dgroup.camgroup { order: -1; } }";
  document.head.appendChild(camCss);

  /* --------------------------- colour picker ---------------------------
     C_BODY, C_ACC and C_DARK are the three colours the robot is drawn with,
     and the renderer reads them every frame, so changing them in place
     recolours the panels immediately with no rebuild.
     --------------------------------------------------------------------- */
  var PALETTES = [
    ["أبيض",   [0.96, 0.97, 1.00], [1.00, 0.55, 0.28]],
    ["أزرق",   [0.55, 0.72, 1.00], [1.00, 0.85, 0.30]],
    ["تركواز", [0.42, 0.95, 0.90], [0.85, 0.35, 0.95]],
    ["برتقالي", [1.00, 0.68, 0.35], [0.35, 0.85, 1.00]],
    ["بنفسجي", [0.72, 0.58, 1.00], [0.45, 1.00, 0.75]]
  ];

  var swatches = [];
  function applyPalette(i) {
    if (typeof C_BODY === "undefined") return;
    var p = PALETTES[i];
    for (var k = 0; k < 3; k++) {
      C_BODY[k] = p[1][k];
      C_ACC[k] = p[2][k];
    }
    swatches.forEach(function (b, j) { b.classList.toggle("on", j === i); });
  }

  var colourRow = document.createElement("div");
  colourRow.className = "drow";
  PALETTES.forEach(function (p, i) {
    var b = document.createElement("button");
    b.className = "swatch";
    b.type = "button";
    b.title = p[0];
    b.setAttribute("aria-label", "لون " + p[0]);
    b.style.background = "rgb(" + p[1].map(function (v) { return Math.round(v * 255); }).join(",") + ")";
    b.addEventListener("click", function () {
      if (typeof endIntro === "function") endIntro();
      applyPalette(i);
      blip(560 + i * 40);
    });
    swatches.push(b);
    colourRow.appendChild(b);
  });
  swatches[0].classList.add("on");

  var colourGroup = document.createElement("div");
  colourGroup.className = "dgroup colgroup";
  var colourLabel = document.createElement("div");
  colourLabel.className = "dlabel";
  colourLabel.textContent = "لون الروبوت";
  colourGroup.appendChild(colourLabel);
  colourGroup.appendChild(colourRow);

  var swatchCss = document.createElement("style");
  swatchCss.textContent = ".swatch{width:38px;height:38px;border-radius:50%;padding:0;cursor:pointer;" +
    "border:2px solid rgba(96,214,255,.45);box-shadow:0 2px 0 rgba(0,0,0,.45);}" +
    ".swatch.on{border-color:#8ef3ff;box-shadow:0 0 12px rgba(90,230,255,.65);}";
  document.head.appendChild(swatchCss);

  /* ------------------------------- the tour -----------------------------
     One button for somebody who will not press keys: it plays the three
     demos in order and hands the scene back at the end.
     --------------------------------------------------------------------- */
  function say(msg) { if (typeof toast === "function") toast(msg); }

  var tour = { on: false, timers: [] };
  var tourBtn = document.createElement("button");
  tourBtn.className = "btn";
  tourBtn.type = "button";
  tourBtn.textContent = "جولة كاملة ▶";

  function tourStop(msg) {
    tour.on = false;
    tour.timers.forEach(clearTimeout);
    tour.timers = [];
    tourBtn.textContent = "جولة كاملة ▶";
    tourBtn.classList.remove("on");
    if (msg) say(msg);
  }

  function tourStart() {
    if (typeof setMode !== "function") return;
    if (tour.on) { tourStop("الجولة وقفت"); return; }
    var tT = 0, sT = 0;
    if (typeof TSTAGES !== "undefined") TSTAGES.forEach(function (x) { tT += x.dur; });
    if (typeof SQ_STAGES !== "undefined") SQ_STAGES.forEach(function (x) { sT += x.dur; });
    tour.on = true;
    tourBtn.textContent = "إيقاف الجولة";
    tourBtn.classList.add("on");
    setMode("trans");
    say("1 / 3 · التحويلات");
    tour.timers.push(setTimeout(function () {
      setMode("square");
      say("2 / 3 · المربع من مثلثين");
    }, tT * 1000));
    tour.timers.push(setTimeout(function () {
      setMode("cinema");
      say("3 / 3 · عرض سينمائي");
    }, (tT + sT) * 1000));
    tour.timers.push(setTimeout(function () {
      setMode("play");
      tourStop("خلصت الجولة · تحت أمرك");
    }, (tT + sT + 14) * 1000));
  }

  tourBtn.addEventListener("click", function () {
    if (tour.on) {
      /* stopping by hand puts the scene back in free play, so the button never
         leaves a visitor stuck inside a demo */
      if (typeof setMode === "function") setMode("play");
      tourStop("الجولة وقفت · رجعنا للعب");
      return;
    }
    tourStart();
  });

  var tourGroup = document.createElement("div");
  tourGroup.className = "dgroup tourgroup";
  var tourLabel = document.createElement("div");
  tourLabel.className = "dlabel";
  tourLabel.textContent = "عرض تلقائي";
  var tourRow = document.createElement("div");
  tourRow.className = "drow";
  tourRow.appendChild(tourBtn);
  tourGroup.appendChild(tourLabel);
  tourGroup.appendChild(tourRow);

  if (dockEl) {
    dockEl.appendChild(tourGroup);
    dockEl.appendChild(colourGroup);
    /* any other control pressed during the tour takes over from it */
    dockEl.addEventListener("pointerdown", function (e) {
      if (tour.on && e.target !== tourBtn && !tourBtn.contains(e.target)) tourStop();
    }, true);
    var tourCss = document.createElement("style");
    tourCss.textContent = "@media (max-width: 759px), (max-height: 520px) {" +
      "#dock .dgroup.tourgroup, #dock .dgroup.colgroup { order: -1; } }";
    document.head.appendChild(tourCss);
  }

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
