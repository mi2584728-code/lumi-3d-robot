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

  var examBtn = document.createElement("button");
  examBtn.className = "lbtn";
  examBtn.type = "button";
  examBtn.textContent = "✓ المتطلبات";
  examBtn.title = "قائمة كل حركة مطلوبة وزر لتشغيلها";
  examBtn.addEventListener("click", function () { setExam(!exam.classList.contains("show")); });

  tools.appendChild(examBtn);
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

  /* ------------------------- project checklist --------------------------
     One panel that lists every movement the project is graded on and runs it
     with a button, so an examiner sees the whole thing without reading a key
     list first. Each row presses the same control the dock already wires up,
     so the panel cannot drift from what the page really does.
     -------------------------------------------------------------------- */
  function hit(sel) {
    var el = document.querySelector(sel);
    if (!el) return el;
    /* The dock's hold buttons listen for pointerdown, not click (script.js: a
       click passes a small dt, a held button passes the frame time), so a plain
       .click() did nothing. Measured 24 Dec: checklist row 2 (rotation) left
       L.heading at 0 and row 3 (scaling) left the size readout at x1.00 - two
       dead buttons in the graded-requirements panel. Press the button the way
       it actually listens, hold it for a moment, then let go. */
    if (el.dataset && el.dataset.act) {
      var o = { bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true };
      el.dispatchEvent(new PointerEvent("pointerdown", o));
      setTimeout(function () { el.dispatchEvent(new PointerEvent("pointerup", o)); }, 140);
    } else {
      el.click();
    }
    return el;
  }

  var checklist = [
    ["إزاحة", "Translation", function () { press("KeyW"); }],
    ["دوران", "Rotation", function () { hit('[data-act="turnR"]'); }],
    ["تحجيم", "Scaling", function () {
      var sel = document.getElementById("sizesel");
      if (sel) {
        sel.value = "all";
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
      hit('[data-act="sizeUp"]');
      hit('[data-act="sizeUp"]');
    }],
    ["تحويل مركّب", "Composite", function () { setMode("trans"); }],
    ["مشي", "Walk cycle", function () { hit('[data-cmd="walk"]'); }],
    ["رقص", "Dance", function () { press("Space"); }],
    ["نطة", "Jump", function () { press("KeyJ"); }],
    ["مربع من مثلثين", "Square", function () { setMode("square"); }],
    ["عرض سينمائي", "Cinematic", function () { setMode("cinema"); }],
    ["شكل / نورمال / إضاءة", "Shading", function () { hit('[data-cmd="view"]'); }],
    ["إعادة ضبط", "Reset", function () {
      hit('[data-cmd="reset"]');          // joints, size and walk, as the dock does
      setMode("play");
      if (typeof window.lumiSetDay === "function") window.lumiSetDay(false);
      camHero();                           // back to the hero angle
    }]
  ];

  var xcss = document.createElement("style");
  xcss.textContent =
    "#lexam { position: fixed; right: 12px; top: 50%; transform: translateY(-50%); z-index: 12;" +
      " width: 292px; max-height: 78vh; overflow-y: auto; padding: 11px 12px 9px; border-radius: 14px;" +
      " display: none; color: #d6ecff; background: linear-gradient(180deg, rgba(16, 30, 58, .97), rgba(10, 20, 40, .97));" +
      " border: 1px solid rgba(96, 214, 255, .34); box-shadow: 0 12px 34px rgba(0, 0, 0, .6);" +
      " font: 600 12px/1.3 'Segoe UI', Tahoma, Arial, sans-serif; }" +
    "#lexam.show { display: block; }" +
    "#lexam h2 { margin: 0 0 2px; font-size: 12px; letter-spacing: .6px; color: #8ef3ff; }" +
    "#lexam .xsub { margin: 0 0 9px; font-size: 10px; font-weight: 500; color: #8aa8c8; }" +
    "#lexam .xclose { position: absolute; top: 8px; right: 9px; width: 24px; height: 24px; padding: 0;" +
      " border-radius: 8px; cursor: pointer; color: #9fc4e8; background: rgba(28, 50, 92, .9);" +
      " border: 1px solid rgba(96, 214, 255, .3); font: 700 13px/1 'Segoe UI', sans-serif; }" +
    "#lexam .xrow { display: flex; align-items: center; gap: 7px; padding: 5px 0;" +
      " border-top: 1px solid rgba(96, 214, 255, .12); }" +
    "#lexam .xrow b { flex: 1 1 auto; font-size: 11.5px; font-weight: 600; }" +
    "#lexam .xrow i { display: block; font-size: 9.5px; font-style: normal; font-weight: 500; color: #8aa8c8; }" +
    "#lexam .xgo { flex: 0 0 auto; padding: 6px 10px; border-radius: 8px; cursor: pointer;" +
      " color: #04121f; background: linear-gradient(180deg, #9be9ff, #4cc3ec); border: 1px solid #8ef3ff;" +
      " font: 700 10.5px/1 'Segoe UI', Tahoma, Arial, sans-serif; }" +
    "#lexam .xkeys { margin-top: 9px; padding-top: 7px; border-top: 1px solid rgba(96, 214, 255, .12);" +
      " font-size: 9.5px; font-weight: 500; color: #8aa8c8; line-height: 1.5; }" +
    "@media (max-width: 759px), (max-height: 520px) {" +
      " #lexam { right: 8px; left: 8px; top: auto; bottom: 72px; transform: none; width: auto; max-height: 50vh; }" +
      " #dock.open ~ #lexam { display: none; }" +
      /* a demo panel owns the phone screen, so the pills step out of its way */
      " #tpanel.show ~ #ltools, #spanel.show ~ #ltools," +
      " #tpanel.show ~ #lpad, #spanel.show ~ #lpad," +
      /* measured 25 Dec at 390x844: with the transformation demo open the panel
         (8..382 by 382..780) still had the motion-lab panel over its right half
         (202x347) and the studio strip across its bottom edge (374x45). They step
         out of its way too, the way the pills already do. */
      " #tpanel.show ~ #lab, #spanel.show ~ #lab," +
      " #tpanel.show ~ #lpro, #spanel.show ~ #lpro { display: none; } }";
  document.head.appendChild(xcss);

  var exam = document.createElement("div");
  exam.id = "lexam";
  exam.setAttribute("role", "dialog");
  exam.setAttribute("aria-label", "قائمة المتطلبات");

  var eh = document.createElement("h2");
  eh.textContent = "متطلبات المشروع · CHECKLIST";
  var esub = document.createElement("p");
  esub.className = "xsub";
  esub.textContent = "اضغط شغّل جنب أي حركة لتشوفها";
  var ex = document.createElement("button");
  ex.className = "xclose";
  ex.type = "button";
  ex.textContent = "×";
  ex.setAttribute("aria-label", "إغلاق");
  exam.appendChild(eh);
  exam.appendChild(esub);
  exam.appendChild(ex);

  checklist.forEach(function (row, i) {
    var r = document.createElement("div");
    r.className = "xrow";
    var b = document.createElement("b");
    b.textContent = (i + 1) + ". " + row[0];
    var en = document.createElement("i");
    en.textContent = row[1];
    b.appendChild(en);
    var go = document.createElement("button");
    go.className = "xgo";
    go.type = "button";
    go.textContent = "شغّل";
    go.addEventListener("click", function () {
      if (typeof endIntro === "function") endIntro();
      if (typeof touchInput === "function") touchInput();
      blip(560);
      row[2]();
      /* on a phone the panel covers the robot, so it steps aside once the
         movement is running; a wide screen keeps it open for the next row */
      if (innerWidth < 760) setExam(false);
    });
    r.appendChild(b);
    r.appendChild(go);
    exam.appendChild(r);
  });

  var keys = document.createElement("div");
  keys.className = "xkeys";
  keys.textContent = "W A S D حركة · Q E لف الكاميرا · Space رقص · C لون الضوء · " +
    "J نطة · P صورة · T تحويلات · M مربع · V سينمائي · H إخفاء اللوحة";
  exam.appendChild(keys);
  document.body.appendChild(exam);

  function setExam(open) {
    exam.classList.toggle("show", open);
    examBtn.classList.toggle("on", open);
  }
  ex.addEventListener("click", function () { setExam(false); });
  addEventListener("keydown", function (e) {
    if (e.code === "Escape" && exam.classList.contains("show")) setExam(false);
  });

  /* --------------------------- fullscreen -------------------------------
     For a projector in the hall: the same page, without the browser's bars. */
  var fsBtn = document.createElement("button");
  fsBtn.className = "lbtn";
  fsBtn.type = "button";
  fsBtn.textContent = "⛶ ملء الشاشة";
  fsBtn.title = "ملء الشاشة للعرض في القاعة";
  if (!document.documentElement.requestFullscreen) fsBtn.style.display = "none";
  /* the tools column sits above the button dock on a wide screen, where the
     dock's height changes with the window, so it is measured rather than
     guessed - a fixed offset put the pills on top of the credit block */
  function placeTools() {
    var wide = false;
    try { wide = matchMedia("(min-width: 760px) and (min-height: 521px)").matches; } catch (e) {}
    var rd = document.getElementById("lread");
    if (!wide) {
      tools.style.bottom = ""; tools.style.top = ""; tools.style.transform = "";
      tools.style.maxHeight = ""; tools.style.overflowY = "";
      if (rd) rd.style.bottom = "";
      /* Measured 24 Dec at 390x844: on a phone the column is 677 tall from y84,
         while the thumb pad runs 636..770 and the dock button sits at 794 - the
         column covered both. Keep it inside the band above them and let it
         scroll, so every pill stays reachable. */
      var pad = document.getElementById("lpad");
      var md = document.getElementById("mdockbtn");
      var floor = innerHeight - 60;
      if (md) { var mr = md.getBoundingClientRect(); if (mr.height > 10 && mr.top > 100) floor = mr.top - 8; }
      if (pad) { var pr = pad.getBoundingClientRect(); if (pr.height > 10 && pr.top > 100) floor = Math.min(floor, pr.top - 8); }
      /* a fixed band: under the info panel, above the thumb pad or the dock
         button, so the column cannot land on either of them */
      var hudEl = document.getElementById("hud");
      var topC = hudEl ? Math.round(hudEl.getBoundingClientRect().bottom) + 8 : 58;
      tools.style.top = topC + "px";
      tools.style.transform = "none";
      /* the thumb pad sits at bottom 118 with height 134 on a phone, and the pad
         rect can be read before that CSS lands, so keep a deterministic floor
         too: nothing below (innerHeight - 260) */
      floor = Math.min(floor, innerHeight - 260);
      if (floor - topC > 160) {
        tools.style.maxHeight = Math.round(floor - topC) + "px";
        tools.style.overflowY = "auto";
        tools.style.overscrollBehavior = "contain";
      }
      return;
    }
    var d = document.getElementById("dock");
    if (rd && d) rd.style.bottom = (Math.round(d.getBoundingClientRect().height) + 12) + "px";
    var hud = document.getElementById("hud");
    /* measure the column without a cap, or a pass that already clamped it reads
       its own clamp back, decides it fits, and clears the cap - which is exactly
       what happened at 1440x900 on 25 Dec: the rail went from 677 back to 1168
       and hung 369px below the bottom edge. */
    tools.style.maxHeight = "";
    tools.style.overflowY = "";
    var colH = Math.round(tools.getBoundingClientRect().height) || 160;
    var dockTop = d ? Math.round(d.getBoundingClientRect().top) : innerHeight;
    /* the panel above ends somewhere different in each mode, so the column
       starts just under it instead of at a fixed height */
    var top = (hud && hud.offsetHeight) ? Math.round(hud.getBoundingClientRect().bottom) + 14 : 14;
    if (top + colH > dockTop - 12) top = Math.max(14, dockTop - 12 - colH);
    tools.style.bottom = "";
    tools.style.transform = "none";
    tools.style.top = top + "px";
    /* Measured 24 Dec at 1440x900: the column is 1172 tall and the space between
       the info box and the dock is about 700, so the last eight controls (the
       keymap, the theme, the pose row, the dice, the cinematic button and the
       print button) sat below the bottom edge with nothing to scroll them into
       reach. Give the column the space it actually has and let it scroll. */
    var avail = Math.max(180, dockTop - 12 - top);
    if (colH > avail) {
      tools.style.maxHeight = avail + "px";
      tools.style.overflowY = "auto";
      tools.style.overscrollBehavior = "contain";
    } else {
      tools.style.maxHeight = "";
      tools.style.overflowY = "";
      tools.style.overscrollBehavior = "";
    }
  }
  placeTools();
  addEventListener("resize", placeTools);
  setTimeout(placeTools, 400);
  /* the thumb pad and the dock button are built by the files loaded after this
     one, so measure again once they exist */
  setTimeout(placeTools, 1200);
  setTimeout(placeTools, 2500);

  fsBtn.addEventListener("click", function () {
    if (document.fullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen();
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    }
  });
  tools.insertBefore(fsBtn, tools.firstChild);


  /* -------------------------- numbers on screen -------------------------
     The camera in numbers and the live frame rate. Both are on the project
     list: an examiner can watch the camera change as the numbers change, and
     a slow machine shows its own frame rate instead of a claim.
     -------------------------------------------------------------------- */
  var read = document.createElement("div");
  read.id = "lread";
  document.body.appendChild(read);

  var rcss = document.createElement("style");
  rcss.textContent =
    "#lread { position: fixed; right: 12px; bottom: 12px; z-index: 8; padding: 6px 9px;" +
      " border-radius: 10px; pointer-events: none; white-space: pre; display: none;" +
      " font: 600 10.5px/1.55 Consolas, 'Courier New', monospace; color: #9fd8ff;" +
      " background: rgba(10, 20, 40, .72); border: 1px solid rgba(96, 214, 255, .22); }" +
    "#lread.show { display: block; }" +
    "@media (max-width: 759px) { #lread { right: 8px; bottom: 66px; font-size: 9.5px; } }";
  document.head.appendChild(rcss);

  var numbersOn = false, frames = 0, fps = 0, lastFps = performance.now(), lastText = 0;

  (function tick(now) {
    frames++;
    if (now - lastFps >= 500) {
      fps = Math.round(frames * 1000 / (now - lastFps));
      frames = 0;
      lastFps = now;
    }
    if (numbersOn && now - lastText > 200 && typeof L !== "undefined") {
      lastText = now;
      read.textContent = "camera  yaw " + L.camYaw.toFixed(2) +
        "  pitch " + L.camPitch.toFixed(2) +
        "  dist " + L.camDist.toFixed(1) + "\n" + fps + " fps";
    }
    requestAnimationFrame(tick);
  })(performance.now());

  /* ---------------------------- defence mode ---------------------------
     One switch that puts the page back to just the graded work: the joint
     dock and the demos, without the camera angles, poses, tour, colour
     picker or the floating pills. Nothing is removed, only hidden, so the
     full page is one press away.
     -------------------------------------------------------------------- */
  var defOn = false;
  var defBtn = document.createElement("button");
  defBtn.className = "lbtn";
  defBtn.type = "button";
  defBtn.textContent = "وضع المناقشة";
  defBtn.title = "يخفي الإضافات ويسيب الأساسيات للمناقشة";
  defBtn.addEventListener("click", function () {
    defOn = !defOn;
    document.body.classList.toggle("defence", defOn);
    defBtn.classList.toggle("on", defOn);
    if (defOn && exam.classList.contains("show")) setExam(false);
    placeTools();
  });
  tools.appendChild(defBtn);

  var dcss = document.createElement("style");
  dcss.textContent =
    "body.defence #dock .dgroup:nth-child(n+9) { display: none; }" +
    "body.defence #lpad, body.defence #lread { display: none !important; }";
  document.head.appendChild(dcss);

  /* --------------------------- first paint -----------------------------
     index.html shows a small panel over the canvas until the scene draws its
     first frame, so a slow connection sees "loading" instead of a black
     rectangle. It is removed here, once. */
  var boot = document.getElementById("boot");
  if (boot) {
    var dropped = false;
    var drop = function () {
      if (dropped) return;
      dropped = true;
      boot.classList.add("out");
      setTimeout(function () { if (boot.parentNode) boot.parentNode.removeChild(boot); }, 400);
    };
    requestAnimationFrame(function () { requestAnimationFrame(drop); });
    setTimeout(drop, 4000);              // never leave it up, whatever happens
  }

  var numBtn = document.createElement("button");
  numBtn.className = "lbtn";
  numBtn.type = "button";
  numBtn.textContent = "أرقام";
  numBtn.title = "إظهار إحداثيات الكاميرا وعدد الإطارات";
  numBtn.addEventListener("click", function () {
    numbersOn = !numbersOn;
    read.classList.toggle("show", numbersOn);
    numBtn.classList.toggle("on", numbersOn);
    placeTools();
  });

  /* ---- 83: the reduce-motion switch ------------------------------------
     The switch itself lives in script.js (window.lumiCalm) because the motion
     it calms is decided there; this is the button that reaches it. */
  if (window.lumiCalm) {
    var calmBtn = document.createElement("button");
    calmBtn.className = "lbtn";
    calmBtn.type = "button";
    calmBtn.id = "lcalm";
    calmBtn.textContent = "حركة أقل";
    calmBtn.title = "يقفل الجولة الافتتاحية والحركات التلقائية";
    function paintCalm() { calmBtn.classList.toggle("on", window.lumiCalm.on()); }
    calmBtn.addEventListener("click", function () {
      window.lumiCalm.set(!window.lumiCalm.on());
      paintCalm();
      toast(window.lumiCalm.on() ? "الحركة التلقائية اتقفلت" : "الحركة التلقائية رجعت");
    });
    paintCalm();
    if (tools && tools.firstChild) tools.insertBefore(calmBtn, tools.firstChild);
    else if (tools) tools.appendChild(calmBtn);
  }
  tools.appendChild(numBtn);
  placeTools();


  /* --------------------- English on the dock labels ---------------------
     Every button in the dock is labelled in Arabic, which is right for the
     owner but leaves an English-speaking examiner guessing. The English word
     goes underneath in small type; the Arabic stays the main label.
     -------------------------------------------------------------------- */
  var EN = {
    "الرأس": "Head", "الذراعين": "Arms", "الكوعين": "Elbows", "الرجلين": "Legs",
    "الركب": "Knees", "الروبوت": "Robot", "الحجم": "Size", "أوضاع": "Modes",
    "حركات": "Actions", "الكاميرا": "Camera", "أوضاع الجسم": "Poses",
    "عرض تلقائي": "Auto tour", "لون الروبوت": "Colour"
  };
  Array.prototype.forEach.call(document.querySelectorAll("#dock .dlabel"), function (l) {
    /* the size label carries a live number in a <b>, so only the text nodes
       are used to find the English word */
    var key = Array.prototype.filter.call(l.childNodes, function (n) {
      return n.nodeType === 3;
    }).map(function (n) { return n.textContent; }).join("").trim();
    var en = EN[key];
    if (!en || l.querySelector("i")) return;
    var i = document.createElement("i");
    i.className = "den";
    i.textContent = en;
    l.appendChild(i);
  });
  var encss = document.createElement("style");
  encss.textContent = "#dock .dlabel .den { display: block; font-size: 8.5px; font-weight: 500;" +
    " letter-spacing: .6px; opacity: .62; margin-top: 1px; text-transform: uppercase; }";
  document.head.appendChild(encss);

  /* ------------------------ a sheet to print ---------------------------
     Printing the page prints the whole scene, which is no use beside a
     laptop. This is the page with only the command list on it.
     -------------------------------------------------------------------- */
  var sheet = document.createElement("div");
  sheet.id = "lsheet";
  sheet.innerHTML =
    "<h1>LUMI - command sheet</h1>" +
    "<p class='sub'>Computer Graphics project · raw WebGL · mi2584728-code.github.io/lumi-3d-robot</p>" +
    "<table>" +
    "<tr><td>W A S D</td><td>walk Lumi around</td></tr>" +
    "<tr><td>Mouse drag / wheel</td><td>orbit / zoom the camera</td></tr>" +
    "<tr><td>Q E</td><td>turn the camera</td></tr>" +
    "<tr><td>Space</td><td>dance</td></tr>" +
    "<tr><td>J</td><td>jump</td></tr>" +
    "<tr><td>C</td><td>change the light colour</td></tr>" +
    "<tr><td>P</td><td>save a PNG of the scene</td></tr>" +
    "<tr><td>T</td><td>transformation demo (translation, rotation, scaling)</td></tr>" +
    "<tr><td>M</td><td>square demo: two triangles</td></tr>" +
    "<tr><td>V</td><td>cinematic demo</td></tr>" +
    "<tr><td>H</td><td>hide the control panel</td></tr>" +
    "</table>" +
    "<p class='sub'>On screen: the \"المتطلبات\" panel runs each graded movement with one button; " +
    "\"وضع المناقشة\" hides the extras for the defence.</p>";
  document.body.appendChild(sheet);

  var pcss = document.createElement("style");
  pcss.textContent =
    "#lsheet { display: none; }" +
    "@media print {" +
      " body > * { display: none !important; }" +
      " #lsheet { display: block !important; color: #111; background: #fff;" +
        " font: 12pt/1.5 Georgia, 'Times New Roman', serif; padding: 18mm 16mm; }" +
      " #lsheet h1 { font-size: 20pt; margin: 0 0 4px; letter-spacing: 1px; }" +
      " #lsheet .sub { color: #555; font-size: 9pt; margin: 0 0 10mm; }" +
      " #lsheet table { border-collapse: collapse; width: 100%; }" +
      " #lsheet td { padding: 3mm 0; border-bottom: 1px solid #ddd; vertical-align: top; }" +
      " #lsheet td:first-child { width: 34%; font-weight: 700; }" +
    "}";
  document.head.appendChild(pcss);

})();

/* ==========================================================================
   Lumi - a pose the visitor can keep
   Three buttons in the left column: keep the pose he is standing in, bring it
   back later, or copy a link that carries the pose with it. Only the joint
   numbers are stored, so the scene itself is untouched.
   ========================================================================== */
(function () {
  "use strict";

  if (typeof J === "undefined" || !J) return;
  var tools = document.getElementById("ltools");
  if (!tools) return;

  var KEY = "lumi.pose.v1";
  var FIELDS = ["headYaw", "armR", "armL", "elbowR", "elbowL", "legR", "legL", "kneeR", "kneeL"];

  function say(m) { if (typeof toast === "function") toast(m); }

  function grab() {
    var o = {};
    FIELDS.forEach(function (k) { o[k] = Math.round((J[k] || 0) * 1000) / 1000; });
    return o;
  }

  function apply(o) {
    if (!o) return false;
    var any = false;
    FIELDS.forEach(function (k) {
      var v = Number(o[k]);
      if (isFinite(v)) { J[k] = v; any = true; }
    });
    if (typeof J.walking === "boolean") J.walking = false;
    return any;
  }

  function encode(o) { return FIELDS.map(function (k) { return o[k]; }).join(","); }

  function decode(s) {
    var p = String(s || "").split(",");
    if (p.length !== FIELDS.length) return null;
    var o = {};
    for (var i = 0; i < FIELDS.length; i++) {
      var v = Number(p[i]);
      if (!isFinite(v)) return null;
      o[FIELDS[i]] = v;
    }
    return o;
  }

  /* ------------------------------ the buttons ----------------------------- */
  function mk(label, title, fn) {
    var b = document.createElement("button");
    b.className = "lbtn";
    b.type = "button";
    b.textContent = label;
    b.title = title;
    b.addEventListener("click", fn);
    tools.appendChild(b);
    return b;
  }

  /* on a phone the column is already tall, so the three pose buttons wait
     behind one toggle there and stand open on a wide screen */
  var poseToggle = mk("🎛 الوضع", "يفتح أزرار الوضع", function () {
    tools.classList.toggle("showpose");
  });
  poseToggle.classList.add("posetoggle");

  var saveBtn = mk("💾 احفظ الوضع", "يحفظ الوضع الحالي ويرجّعه في أي وقت", function () {
    try {
      localStorage.setItem(KEY, JSON.stringify(grab()));
      say("الوضع اتحفظ · ارجعه بزر الاسترجاع");
    } catch (e) { say("المتصفح رافض يحفظ · جرّب لينك المشاركة"); }
  });

  var backBtn = mk("↩ استرجع الوضع", "يرجّع آخر وضع محفوظ", function () {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) { say("مفيش وضع محفوظ لسه · اضغط احفظ الوضع الأول"); return; }
    var o = null;
    try { o = JSON.parse(raw); } catch (e) { o = null; }
    if (!apply(o)) { say("الوضع المحفوظ تالف · احفظه من جديد"); return; }
    say("رجع الوضع المحفوظ");
  });

  var linkBtn = mk("🔗 لينك الوضع", "ينسخ لينك يفتح نفس الوضع", function () {
    var url = location.origin + location.pathname + "#p=" + encode(grab());
    function done() { say("اتنسخ لينك الوضع · افتحه يرجّع نفس الوقفة"); }
    function fallback(u) {
      var ta = document.createElement("textarea");
      ta.value = u; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { say(u); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { fallback(url); });
    } else fallback(url);
  });

  /* a link that carries a pose is applied once the scene is up, so it lands on
     top of the intro rather than under it */
  var m = /(?:^|[#&])p=([-\d.,]+)/.exec(location.hash || "");
  if (m) {
    var o = decode(m[1]);
    if (o) setTimeout(function () {
      if (apply(o)) say("الوضع اللي في اللينك اتطبّق");
    }, 900);
  }

  /* nine buttons in one column now reach up into the panel on a wide screen,
     so on anything wider than a phone the column moves to the free right edge */
  [saveBtn, backBtn, linkBtn].forEach(function (b) { b.classList.add("posebtn"); });

  var css = document.createElement("style");
  css.textContent =
    "@media (min-width:900px){#ltools{left:auto;right:14px;top:50%;transform:translateY(-50%);align-items:flex-end}}" +
    "@media (max-width:899px){#ltools .posetoggle{display:block}#ltools .posebtn{display:none}" +
    "#ltools.showpose .posebtn{display:block}}";
  document.head.appendChild(css);

  window.lumiPose = { save: grab, apply: apply, encode: encode, decode: decode };
})();

/* ==========================================================================
   Lumi - which movements have been run
   The checklist panel lists every graded movement. This block counts the ones
   already run, keeps the ticks between visits, and shows the count in the
   panel header so a demo knows how much is left.
   ========================================================================== */
(function () {
  "use strict";

  var exam = document.getElementById("lexam");
  if (!exam) return;

  var KEY = "lumi.checklist.v1";
  var AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  var rows = [].slice.call(exam.querySelectorAll(".xrow"));
  if (!rows.length) return;

  var done = {};
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (Object.prototype.toString.call(raw) === "[object Array]") {
      raw.forEach(function (i) { if (typeof i === "number") done[i] = 1; });
    }
  } catch (e) { done = {}; }

  var css = document.createElement("style");
  css.textContent = [
    "#lexam .xcount{float:left;font:600 10px/1 Consolas,monospace;color:#6ee7ff;letter-spacing:.5px}",
    "#lexam .xreset{float:right;margin-left:8px;padding:3px 7px;border-radius:7px;cursor:pointer;font:600 10px/1 'Segoe UI',Tahoma,Arial,sans-serif;color:#9fc4e8;background:rgba(28,50,92,.9);border:1px solid rgba(96,214,255,.3)}",
    "#lexam .xreset:hover{color:#04121f;background:#8ef3ff}",
    "#lexam .xtime{float:left;margin-right:8px;font:600 10px/1 Consolas,monospace;color:#9fc4e8;letter-spacing:.5px}",
    "#lexam .xrow.done b{color:#5dffa0}",
    "#lexam .xrow.done i{color:#4e7f66}",
    "#lexam .xrow.done .xgo{opacity:.55}",
    "#lexam .xrow.done b::after{content:' ✓';color:#5dffa0;font-weight:700}"
  ].join("");
  document.head.appendChild(css);

  var head = exam.querySelector("h2");
  var count = document.createElement("span");
  count.className = "xcount";
  if (head) head.appendChild(count);
  /* ---- 70: a reset for the count, for a fresh demo ----------------------
     window.lumiChecklist.reset() has been there since the count was added,
     but nothing on the page called it: a visitor who ran six movements and
     came back to demo the list again had no way to clear the ticks except
     emptying localStorage by hand. */
  var resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "xreset";
  resetBtn.textContent = "صفّر";
  resetBtn.title = "يرجّع العدّاد لأول مرة قبل العرض";
  resetBtn.setAttribute("aria-label", "تصفير عدّاد المتطلبات");
  resetBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    window.lumiChecklist.reset();
    if (typeof toast === "function") toast("العدّاد اتصفّر · جاهز للعرض");
  });
  if (head) head.appendChild(resetBtn);

  /* ---- 71: how long a full run through the list takes -------------------
     A demo runs the eleven rows in front of an examiner; the panel counted
     them but never said how long it took. The clock starts on the first row
     run, stops when the last one is ticked, and survives a reload; صفّر
     clears it with the ticks. */
  var T0KEY = "lumi.checklist.t0", TOTALKEY = "lumi.checklist.total";
  var timerEl = document.createElement("span");
  timerEl.className = "xtime";
  if (head) head.insertBefore(timerEl, count);
  var startedAt = 0, finishedMs = 0;
  try { startedAt = +localStorage.getItem(T0KEY) || 0; } catch (e) {}
  try { finishedMs = +localStorage.getItem(TOTALKEY) || 0; } catch (e) {}
  function mmss(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }
  function paintTime() {
    var all = Object.keys(done).length >= rows.length;
    if (all && startedAt && !finishedMs) {
      finishedMs = Date.now() - startedAt;
      try { localStorage.setItem(TOTALKEY, String(finishedMs)); } catch (e) {}
    }
    if (all && finishedMs) {
      timerEl.textContent = "⏱ " + mmss(finishedMs);
      timerEl.title = "زمن الجولة الكاملة · المسافة من أول حركة لآخرها";
    } else if (startedAt) {
      timerEl.textContent = "⏱ " + mmss(Date.now() - startedAt);
      timerEl.title = "الوقت من أول حركة · بيتوقف لما تخلص القايمة";
    } else {
      timerEl.textContent = "";
      timerEl.title = "";
    }
  }
  setInterval(function () { if (startedAt && !finishedMs) paintTime(); }, 1000);

  function paint() {
    var n = 0;
    rows.forEach(function (row, i) {
      var on = !!done[i];
      if (on) n++;
      row.classList.toggle("done", on);
    });
    count.textContent = num(n) + " / " + num(rows.length);
    paintTime();
  }

  function store() {
    var list = [];
    rows.forEach(function (row, i) { if (done[i]) list.push(i); });
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* private mode */ }
  }

  exam.addEventListener("click", function (e) {
    var go = e.target && e.target.closest ? e.target.closest(".xgo") : null;
    if (!go || !exam.contains(go)) return;
    var row = go.closest(".xrow");
    var i = rows.indexOf(row);
    if (i < 0) return;
    if (!done[i]) {
      if (!startedAt) { startedAt = Date.now(); finishedMs = 0; try { localStorage.setItem(T0KEY, String(startedAt)); localStorage.removeItem(TOTALKEY); } catch (e) {} }
      done[i] = 1; store(); paint();
    }
  }, true);

  paint();
  window.lumiChecklist = { done: function () { return Object.keys(done).length; }, reset: function () {
    done = {}; startedAt = 0; finishedMs = 0;
    try { localStorage.removeItem(T0KEY); localStorage.removeItem(TOTALKEY); } catch (e) {}
    store(); paint();
  } };
})();

/* ==========================================================================
   A second extras block: the camera remembers where you left it, a double
   tap sends Lumi back to the middle, and a pair of buttons turns her in
   place without walking.
   ========================================================================== */
(function () {
  "use strict";
  var L = window.lumiState;
  if (!L) return;
  var KEY = "lumi.cam.v1", urlCam = null;

  /* ---- 4: a double tap (or double click) on the canvas centres Lumi ---- */
  var lastTap = 0;
  function centre() {
    L.x = 0; L.z = 0; L.heading = 0; L.speed = 0; L.spin = 0;
    if (typeof toast === "function") toast("لومي رجعت للنص");
  }
  var cv = document.getElementById("glcanvas");
  if (cv) {
    cv.addEventListener("dblclick", centre);
    cv.addEventListener("touchend", function () {
      var now = Date.now();
      if (now - lastTap < 330) centre();
      lastTap = now;
    }, { passive: true });
  }

  /* ---- 29/30: the camera is kept between visits, and can be shared ---- */
  function camNow() { return [+L.camYaw.toFixed(3), +L.camPitch.toFixed(3), +L.camDist.toFixed(2)]; }
  function saveCam() { try { localStorage.setItem(KEY, JSON.stringify(camNow())); } catch (e) {} }
  function applyCam(v) {
    if (!v || v.length !== 3) return false;
    L.camYaw = v[0]; L.camPitch = v[1]; L.camDist = v[2];
    return true;
  }
  (function readUrl() {
    var m = /[?&]cam=([-\d.]+),([-\d.]+),([-\d.]+)/.exec(location.search || "");
    if (m) urlCam = [+m[1], +m[2], +m[3]];
  })();
  function restore() {
    if (urlCam) return applyCam(urlCam);
    try { return applyCam(JSON.parse(localStorage.getItem(KEY) || "null")); } catch (e) { return false; }
  }
  /* the opening animation drives the camera for its first seconds and would
     overwrite the saved view, so the chosen view is held for a while: it is
     re-applied every quarter second until the visitor touches the camera
     (or twenty seconds pass), then the visitor owns it. */
  var settled = false;
  function release() { settled = true; }
  addEventListener("pointerdown", release, true);
  addEventListener("wheel", release, true);
  addEventListener("keydown", release, true);
  var wanted = null;
  (function pickWanted() {
    if (urlCam) { wanted = urlCam; return; }
    try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && v.length === 3) wanted = v; } catch (e) {}
  })();
  var holdUntil = Date.now() + 45000;   // the opening animation owns the camera for a while
  var hold = setInterval(function () {
    if (settled || !wanted || Date.now() > holdUntil) { clearInterval(hold); return; }
    applyCam(wanted);
  }, 250);
  addEventListener("pointerup", function () { if (settled) saveCam(); });
  addEventListener("wheel", function () { if (settled) saveCam(); }, { passive: true });

  var shareBtn = document.createElement("button");
  shareBtn.type = "button";
  shareBtn.className = "lbtn";
  shareBtn.id = "lcamshare";
  shareBtn.textContent = "🔗 الكاميرا";
  shareBtn.title = "انسخ لينك بيفتح على نفس زاوية الكاميرا";
  shareBtn.addEventListener("click", function () {
    var c = camNow();
    var url = location.origin + location.pathname + "?cam=" + c[0] + "," + c[1] + "," + c[2];
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    if (typeof toast === "function") toast("لينك الكاميرا اتنسخ");
    return url;
  });
  var tools = document.getElementById("ltools");
  if (tools) tools.appendChild(shareBtn);

  /* ---- 22: turn in place, without walking ---- */
  function turnButton(dir, label, aria) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "lbtn";
    b.textContent = label;
    b.setAttribute("aria-label", aria);
    var timer = null;
    function start(e) {
      if (e) e.preventDefault();
      if (timer) return;
      timer = setInterval(function () { L.heading += dir * 0.085; }, 40);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    b.addEventListener("pointerdown", start);
    b.addEventListener("pointerup", stop);
    b.addEventListener("pointercancel", stop);
    b.addEventListener("pointerleave", stop);
    return b;
  }
  if (tools) {
    tools.appendChild(turnButton(-1, "⟲", "لف لومي في مكانها لشمال"));
    tools.appendChild(turnButton(1, "⟳", "لف لومي في مكانها ليمين"));
  }

  window.lumiExtras2 = {
    centre: centre,
    cam: camNow,
    save: saveCam,
    restore: restore,
    turn: function (d) { L.heading += d; return +L.heading.toFixed(2); },
    urlCam: function () { return urlCam; }
  };
})();

/* ==========================================================================
   A third extras block: an eye view, a plan view, a slow orbit after a
   minute of no input, and a short list of the touch gestures.
   ========================================================================== */
(function () {
  "use strict";
  var L = window.lumiState;
  if (!L) return;
  var tools = document.getElementById("ltools");

  function say(msg) { if (typeof toast === "function") toast(msg); }

  var saved = null, view = "free";
  function remember() { if (!saved) saved = [L.camYaw, L.camPitch, L.camDist]; }
  function eyeView() {
    if (view === "eye") { freeView(); return; }
    remember();
    L.camDist = 0.6; L.camPitch = 0.05;
    view = "eye";
    say("من عين لومي");
  }
  function planView() {
    if (view === "plan") { freeView(); return; }
    remember();
    L.camPitch = 1.22; L.camDist = 16;
    view = "plan";
    say("مسقط من فوق");
  }
  function freeView() {
    if (saved) { L.camYaw = saved[0]; L.camPitch = saved[1]; L.camDist = saved[2]; }
    saved = null; view = "free";
    say("كاميرا حرة");
  }

  function btn(label, aria, fn) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "lbtn"; b.textContent = label;
    b.setAttribute("aria-label", aria);
    b.addEventListener("click", fn);
    if (tools) tools.appendChild(b);
    return b;
  }
  var eyeBtn = btn("👁", "شوف من عين لومي", eyeView);
  var planBtn = btn("⬒", "شوف المسقط من فوق", planView);
  eyeBtn.id = "leye"; planBtn.id = "lplan";

  var idle = 0, orbiting = false;
  setInterval(function () {
    idle++;
    if (idle >= 60) orbiting = true;
    if (orbiting && view === "free") L.camYaw += 0.004;
  }, 1000);
  ["pointerdown", "wheel", "keydown", "touchstart"].forEach(function (ev) {
    addEventListener(ev, function () { idle = 0; orbiting = false; }, true);
  });

  var list = document.createElement("details");
  list.id = "lgestures";
  list.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:9;max-width:230px;font:12px/1.6 system-ui,sans-serif;" +
    "background:rgba(6,12,20,.86);color:#cfe6ff;border:1px solid #24405e;border-radius:10px;padding:6px 10px";
  list.innerHTML = "<summary style='cursor:pointer'>إيماءات اللمس</summary>" +
    "<div>دوسة على لومي: تسلّم · دبل تاتش على الشاشة: ترجع للنص · " +
    "سحب بإصبع: تلف الكاميرا · عجلة الماوس أو إصبعين: زووم · " +
    "السهم في الباد: تقدّم/ترجع/تتعدى · ⟲ ⟳: تلف في مكانها</div>";
  document.body.appendChild(list);

  window.lumiExtras3 = {
    view: function () { return view; },
    eye: eyeView, plan: planView, free: freeView,
    idle: function () { return idle; },
    orbiting: function () { return orbiting; }
  };
})();

/* ==========================================================================
   A fourth extras block: one round stick that walks and turns at the same
   time (the pad's four buttons can only do one at a time).
   ========================================================================== */
(function () {
  "use strict";
  var stick = document.createElement("div");
  stick.id = "lstick";
  stick.style.cssText = "position:fixed;left:16px;bottom:16px;width:112px;height:112px;border-radius:50%;" +
    "background:rgba(8,16,26,.72);border:1px solid #24405e;z-index:10;touch-action:none;display:none";
  var knob = document.createElement("i");
  knob.style.cssText = "position:absolute;left:36px;top:36px;width:40px;height:40px;border-radius:50%;" +
    "background:rgba(90,220,255,.85);pointer-events:none";
  stick.appendChild(knob);
  document.body.appendChild(stick);

  var held = {}, active = false;
  function setKey(code, on) {
    if (held[code] === on) return;
    held[code] = on;
    window.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code: code, bubbles: true }));
  }
  function clearAll() { ["KeyW", "KeyS", "KeyA", "KeyD"].forEach(function (k) { setKey(k, false); }); }

  function move(ev) {
    if (!active) return;
    var r = stick.getBoundingClientRect();
    var dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
    var len = Math.hypot(dx, dy), max = 40;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    knob.style.left = (36 + dx) + "px";
    knob.style.top = (36 + dy) + "px";
    setKey("KeyW", dy < -12);
    setKey("KeyS", dy > 12);
    setKey("KeyA", dx < -12);
    setKey("KeyD", dx > 12);
  }
  stick.addEventListener("pointerdown", function (ev) {
    active = true;
    if (stick.setPointerCapture) stick.setPointerCapture(ev.pointerId);
    move(ev);
  });
  stick.addEventListener("pointermove", move);
  function end() {
    active = false;
    knob.style.left = "36px"; knob.style.top = "36px";
    clearAll();
  }
  stick.addEventListener("pointerup", end);
  stick.addEventListener("pointercancel", end);

  if (("ontouchstart" in window) || navigator.maxTouchPoints > 0) stick.style.display = "block";

  var toggle = document.createElement("button");
  toggle.type = "button"; toggle.className = "lbtn"; toggle.id = "lstickbtn"; toggle.textContent = "🕹";
  toggle.setAttribute("aria-label", "اظهر أو اخفي عصا التحكم");
  toggle.addEventListener("click", function () {
    stick.style.display = stick.style.display === "none" ? "block" : "none";
  });
  var tools = document.getElementById("ltools");
  if (tools) tools.appendChild(toggle);

  window.lumiStick = {
    visible: function () { return stick.style.display !== "none"; },
    keys: function () { return Object.keys(held).filter(function (k) { return held[k]; }); },
    show: function (on) { stick.style.display = on ? "block" : "none"; }
  };
})();

/* ==========================================================================
   FIFTH BLOCK - time and light: a pause that leaves the camera free, a single
   step, a speed slider, a sprint toggle, the key map inside the page, a
   camera that stays behind Lumi, and two panel themes.
   ========================================================================== */
(function () {
  "use strict";
  if (typeof update !== "function" || typeof L === "undefined") return;
  var tools = document.getElementById("ltools");
  var MOVE = ["KeyW", "KeyS", "KeyA", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

  var paused = false, speedMul = 1, sprint = false, followOn = false, upBase = update;

  /* ---- 6: pause freezes the robot, the camera still moves ------------- */
  /* ---- 5: one step at a time while paused ---------------------------- */
  /* ---- 16: a speed slider for the whole scene ------------------------ */
  /* ---- 23: a sprint toggle ------------------------------------------ */
  update = function (dt) {
    if (paused) {
      var saved = {};
      MOVE.forEach(function (k) { saved[k] = keys[k]; keys[k] = false; });
      upBase(dt);
      MOVE.forEach(function (k) { keys[k] = saved[k]; });
    } else {
      upBase(dt * speedMul * (sprint ? 1.8 : 1));
    }
    /* ---- 34: the camera keeps itself behind Lumi --------------------- */
    if (followOn) {
      var want = L.heading, d = want - L.camYaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      L.camYaw += d * 0.08;
    }
  };

  function btn(text, id, label) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "lbtn"; b.textContent = text;
    if (id) b.id = id;
    if (label) b.setAttribute("aria-label", label);
    if (tools) tools.appendChild(b);
    return b;
  }

  var pauseBtn = btn("⏸", "lpause", "وقّف الحركة");
  pauseBtn.addEventListener("click", function () {
    paused = !paused;
    pauseBtn.textContent = paused ? "▶" : "⏸";
    pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
  });
  var stepBtn = btn("⏭", "lstep", "خطوة واحدة");
  stepBtn.addEventListener("click", function () {
    var saved = {};
    MOVE.forEach(function (k) { saved[k] = keys[k]; keys[k] = false; });
    upBase(1 / 60);
    MOVE.forEach(function (k) { keys[k] = saved[k]; });
  });

  var spd = document.createElement("input");
  spd.type = "range"; spd.id = "lspeed"; spd.min = "0.25"; spd.max = "2"; spd.step = "0.05"; spd.value = "1";
  spd.style.cssText = "width:88px;vertical-align:middle";
  spd.setAttribute("aria-label", "سرعة المشهد");
  if (tools) tools.appendChild(spd);
  spd.addEventListener("input", function () { speedMul = parseFloat(spd.value) || 1; });

  var sprintBtn = btn("🏃", "lsprint", "جري");
  sprintBtn.addEventListener("click", function () {
    sprint = !sprint;
    sprintBtn.setAttribute("aria-pressed", sprint ? "true" : "false");
    sprintBtn.style.outline = sprint ? "2px solid #4fd1c5" : "";
  });

  var followBtn = btn("🎥", "lfollow", "كاميرا تتبع");
  followBtn.addEventListener("click", function () {
    followOn = !followOn;
    followBtn.setAttribute("aria-pressed", followOn ? "true" : "false");
    followBtn.style.outline = followOn ? "2px solid #4fd1c5" : "";
  });

  /* ---- 17: the key map drawn inside the page ------------------------- */
  var keyBtn = btn("⌨", "lkeymap", "خريطة المفاتيح");
  var map = document.createElement("div");
  map.id = "lkeymapbox";
  map.style.cssText = "display:none;position:fixed;right:12px;bottom:72px;z-index:60;background:rgba(8,14,22,.95);" +
    "color:#d6e8ff;border:1px solid #24405e;border-radius:10px;padding:10px 12px;font:12px/1.7 ui-monospace,monospace;max-width:260px";
  map.innerHTML = "<b>المفاتيح</b><br>" +
    "W A S D · يمشي<br>↑ ↓ ← → · نفس الحركة<br>Q / E · يلف الكاميرا<br>Shift · جري<br>" +
    "Space · وقفة<br>1 2 3 4 · زوايا الكاميرا<br>R · يرجع للراحة<br>F · يتبع المؤشر<br>" +
    "M · مصفوفة المشهد<br>K · قائمة الإنجاز<br>H · يخفي اللوحات";
  document.body.appendChild(map);
  keyBtn.addEventListener("click", function () {
    map.style.display = map.style.display === "none" ? "block" : "none";
  });

  /* ---- 75 / 76: two panel themes ------------------------------------ */
  var themeCss = document.createElement("style");
  themeCss.id = "lumi-theme-css";
  themeCss.textContent =
    "html.lumi-night #ltools,html.lumi-night #lread,html.lumi-night #lexam,html.lumi-night #lsheet{background:rgba(4,8,14,.96)!important;color:#c9dbf0!important;border-color:#16283c!important}" +
    "html.lumi-light #ltools,html.lumi-light #lread,html.lumi-light #lexam,html.lumi-light #lsheet{background:rgba(248,250,252,.97)!important;color:#16202c!important;border-color:#c8d4e0!important}" +
    "html.lumi-light #ltools .lbtn,html.lumi-light #lread button,html.lumi-light #lexam button{background:#eef3f8!important;color:#16202c!important}" +
    "html.lumi-light #lkeymapbox{background:rgba(250,252,255,.97)!important;color:#16202c!important;border-color:#c8d4e0!important}";
  document.head.appendChild(themeCss);
  var themeBtn = btn("🌓", "ltheme", "ثيم اللوحات");
  var themeState = 0; /* 0 default, 1 night, 2 light */
  themeBtn.addEventListener("click", function () {
    themeState = (themeState + 1) % 3;
    document.documentElement.classList.toggle("lumi-night", themeState === 1);
    document.documentElement.classList.toggle("lumi-light", themeState === 2);
  });

  window.lumiTime = {
    paused: function () { return paused; },
    pause: function (on) { paused = !!on; pauseBtn.textContent = on ? "▶" : "⏸"; },
    step: function (n) { var i; for (i = 0; i < (n || 1); i++) { var s = {}; MOVE.forEach(function (k) { s[k] = keys[k]; keys[k] = false; }); upBase(1 / 60); MOVE.forEach(function (k) { keys[k] = s[k]; }); } },
    speed: function () { return speedMul; },
    setSpeed: function (v) { speedMul = v; spd.value = String(v); },
    sprint: function (on) { sprint = !!on; },
    follow: function (on) { followOn = !!on; },
    theme: function () { return themeState; },
    keymap: function () { return map.style.display !== "none"; }
  };
})();

/* ==========================================================================
   SIXTH BLOCK - poses you can name and bring back, a randomise button that
   stays inside the joint limits, the limits themselves, a cinematic mode that
   hides every panel, a hint on the first visit, and a printable command sheet.
   ========================================================================== */
(function () {
  "use strict";
  if (typeof J === "undefined") return;
  var tools = document.getElementById("ltools");

  /* ---- 53: the limits every joint is kept inside --------------------- */
  var LIM = { headYaw: [-1.2, 1.2], armR: [-0.3, 2.4], armL: [-0.3, 2.4], elbowR: [0, 2.2], elbowL: [0, 2.2],
              legR: [-1.1, 1.1], legL: [-1.1, 1.1], kneeR: [0, 1.8], kneeL: [0, 1.8] };
  function clampAll() {
    var k, r;
    for (k in LIM) {
      if (!LIM.hasOwnProperty(k)) continue;
      r = LIM[k];
      if (typeof J[k] === "number") J[k] = Math.max(r[0], Math.min(r[1], J[k]));
    }
  }
  setInterval(clampAll, 200);

  function snapshot() {
    var o = {};
    for (var k in LIM) if (LIM.hasOwnProperty(k)) o[k] = J[k];
    return o;
  }
  function restore(o) {
    for (var k in LIM) if (LIM.hasOwnProperty(k) && typeof o[k] === "number") J[k] = o[k];
    clampAll();
  }

  function btn(text, id, label) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "lbtn"; b.textContent = text;
    if (id) b.id = id;
    if (label) b.setAttribute("aria-label", label);
    if (tools) tools.appendChild(b);
    return b;
  }

  /* ---- 51: a pose library, saved by name ---------------------------- */
  var store = {};
  try { store = JSON.parse(localStorage.getItem("lumi-poses") || "{}") || {}; } catch (e) { store = {}; }
  var nameIn = document.createElement("input");
  nameIn.id = "lposename"; nameIn.type = "text"; nameIn.placeholder = "اسم الوقفة";
  nameIn.style.cssText = "width:92px;background:#0b1420;color:#cfe6ff;border:1px solid #24405e;border-radius:6px;padding:2px 5px;font:11px system-ui";
  if (tools) tools.appendChild(nameIn);
  var saveBtn = btn("💾", "lposesave", "احفظ الوقفة");
  var pick = document.createElement("select");
  pick.id = "lposepick";
  pick.style.cssText = "background:#0b1420;color:#cfe6ff;border:1px solid #24405e;border-radius:6px;padding:2px 4px;font:11px system-ui";
  if (tools) tools.appendChild(pick);
  function paintPick() {
    pick.innerHTML = "";
    var k, first = document.createElement("option");
    first.value = ""; first.textContent = "وقفة محفوظة";
    pick.appendChild(first);
    for (k in store) if (store.hasOwnProperty(k)) {
      var o = document.createElement("option"); o.value = k; o.textContent = k; pick.appendChild(o);
    }
  }
  paintPick();
  saveBtn.addEventListener("click", function () {
    var n = (nameIn.value || "").trim() || ("وقفة " + (Object.keys(store).length + 1));
    store[n] = snapshot();
    try { localStorage.setItem("lumi-poses", JSON.stringify(store)); } catch (e) {}
    paintPick(); pick.value = n;
  });
  pick.addEventListener("change", function () {
    if (pick.value && store[pick.value]) restore(store[pick.value]);
  });

  /* ---- 52: a randomise button that stays safe ----------------------- */
  var rndBtn = btn("🎲", "lrandpose", "وقفة عشوائية");
  rndBtn.addEventListener("click", function () {
    var k, r;
    for (k in LIM) if (LIM.hasOwnProperty(k)) {
      r = LIM[k];
      J[k] = r[0] + Math.random() * (r[1] - r[0]) * 0.8;
    }
    clampAll();
  });

  /* ---- 38: a cinematic mode that hides every panel ------------------ */
  var css = document.createElement("style");
  css.id = "lumi-cine-css";
  css.textContent = "html.lumi-cine #ltools,html.lumi-cine #lread,html.lumi-cine #lexam,html.lumi-cine #lpad," +
    "html.lumi-cine header,html.lumi-cine footer{display:none!important}" +
    "html.lumi-cine #lumi-cine-exit{display:block!important}";
  document.head.appendChild(css);
  var cineBtn = btn("🎬", "lcine", "وضع سينمائي");
  var cineExit = document.createElement("button");
  cineExit.type = "button"; cineExit.id = "lumi-cine-exit"; cineExit.textContent = "اخرج من الوضع السينمائي";
  cineExit.style.cssText = "display:none;position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:80;" +
    "background:rgba(10,16,24,.9);color:#d6e8ff;border:1px solid #24405e;border-radius:20px;padding:6px 14px;font:12px system-ui";
  document.body.appendChild(cineExit);
  function cine(on) { document.documentElement.classList.toggle("lumi-cine", !!on); }
  cineBtn.addEventListener("click", function () { cine(true); });
  cineExit.addEventListener("click", function () { cine(false); });

  /* ---- 82: a hint on the first visit only --------------------------- */
  var hint = document.createElement("div");
  hint.id = "lumihint";
  hint.style.cssText = "position:fixed;left:14px;bottom:76px;z-index:70;max-width:250px;background:rgba(8,14,22,.95);" +
    "color:#d6e8ff;border:1px solid #24405e;border-radius:10px;padding:10px 12px;font:12px/1.6 system-ui";
  hint.innerHTML = "اسحب بالماوس تلف حوالين لومي · بعّد بالعجلة · W A S D يمشي" +
    "<br><button type='button' id='lumihintclose' style='margin-top:6px;background:#16283c;color:#d6e8ff;border:0;border-radius:6px;padding:3px 8px'>تمام</button>";
  var seen = "1";
  try { seen = localStorage.getItem("lumi-hint") || ""; } catch (e) {}
  if (!seen) {
    document.body.appendChild(hint);
    var hc = document.getElementById("lumihintclose");
    if (hc) hc.addEventListener("click", function () {
      hint.remove();
      try { localStorage.setItem("lumi-hint", "1"); } catch (e) {}
    });
  }

  /* ---- 62: a printable sheet of every command ----------------------- */
  var printBtn = btn("🖨", "lprint", "ورقة الأوامر");
  printBtn.addEventListener("click", function () {
    var rows = [["W A S D", "يمشي لقدام وورا وشمال ويمين"], ["↑ ↓ ← →", "نفس الحركة"],
      ["Q / E", "يلف الكاميرا حوالين لومي"], ["عجلة الماوس", "تقرّب وتبعّد"],
      ["1 2 3 4", "أربع زوايا كاميرا جاهزة"], ["R", "يرجع لوقفة الراحة"],
      ["Shift", "جري"], ["Space", "وقفة"], ["F", "يتبع المؤشر"], ["M", "مصفوفة المشهد"]];
    var html = "<!doctype html><meta charset=utf-8><title>Lumi - command sheet</title>" +
      "<style>body{font:14px/1.7 system-ui;margin:28px;color:#111}h1{font-size:20px}" +
      "table{border-collapse:collapse;width:100%}td{border-bottom:1px solid #ccc;padding:6px 8px}" +
      "td:first-child{font-family:ui-monospace,monospace;white-space:nowrap;width:150px}</style>" +
      "<h1>Lumi - every command</h1><table>" +
      rows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; }).join("") +
      "</table>";
    var w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); w.focus(); w.print(); }
  });

  window.lumiPoses = {
    names: function () { return Object.keys(store); },
    save: function (n) { store[n] = snapshot(); try { localStorage.setItem("lumi-poses", JSON.stringify(store)); } catch (e) {} paintPick(); return n; },
    load: function (n) { if (store[n]) restore(store[n]); return !!store[n]; },
    random: function () { rndBtn.click(); },
    limits: function () { return JSON.parse(JSON.stringify(LIM)); },
    cinematic: function (on) { cine(on); return document.documentElement.classList.contains("lumi-cine"); },
    hintShown: function () { return !!document.getElementById("lumihint"); }
  };
})();
