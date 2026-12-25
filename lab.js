/* ==========================================================================
   Lumi — مختبر الحركة (movement lab)
   A separate panel that works on the joint numbers the scene already uses.
   Nothing here is needed for the scene to run; if the joint object is missing
   the whole block switches itself off.
     1. a live readout of every joint's angle in degrees
     2. a limits bar that shows each joint's allowed range and where it stands
     3. a double click on a joint row puts that one joint back to its rest angle
     4. a copy button that puts every angle on the clipboard as JSON
     5. a paste box that takes that JSON back and clamps it to the limits
     6. a mirror button that swaps the left and right sides
     7. a slow-motion slider for the gestures
     8. a wave gesture
     9. a sit-down gesture
    10. a spin-the-base toggle
    11. a head-follows-the-mouse toggle
    12. a pose library of eight named poses kept on this device
   ========================================================================== */
(function () {
  "use strict";

  var J = window.lumiJoints;
  var L = window.lumiState;
  if (!J || !L) return;

  // joint key, Arabic label, allowed range, rest angle
  var JOINTS = [
    ["headYaw", "لفة الرأس", -1.40, 1.40, 0],
    ["armR", "كتف يمين", -0.45, 1.95, 0],
    ["armL", "كتف شمال", -0.45, 1.95, 0],
    ["elbowR", "كوع يمين", 0, 2.40, 0.35],
    ["elbowL", "كوع شمال", 0, 2.40, 0.35],
    ["legR", "حوض يمين", -1.20, 1.50, 0],
    ["legL", "حوض شمال", -1.20, 1.50, 0],
    ["kneeR", "ركبة يمين", 0, 2.20, 0],
    ["kneeL", "ركبة شمال", 0, 2.20, 0]
  ];
  var PAIRS = [["armR", "armL"], ["elbowR", "elbowL"], ["legR", "legL"], ["kneeR", "kneeL"]];

  var css = document.createElement("style");
  css.textContent = [
    "#lab{position:fixed;left:12px;top:64px;z-index:10;width:236px;max-height:calc(100vh - 150px);overflow:auto;",
    "font:600 12px/1.5 'Segoe UI',Tahoma,Arial,sans-serif;color:#d6ecff;direction:rtl;",
    "background:linear-gradient(180deg,rgba(14,26,48,.96),rgba(9,16,32,.96));",
    "border:1px solid rgba(96,214,255,.28);border-radius:12px;box-shadow:0 8px 26px rgba(0,0,0,.5)}",
    "#lab.collapsed{width:auto}",
    "#lab h4{margin:0;padding:9px 11px;font-size:12px;letter-spacing:.4px;display:flex;justify-content:space-between;",
    "align-items:center;cursor:pointer;border-bottom:1px solid rgba(96,214,255,.18);color:#8ef3ff}",
    "#lab .body{padding:8px 10px 10px}",
    "#lab.collapsed .body{display:none}",
    "#lab .row{display:grid;grid-template-columns:64px 34px 1fr;gap:6px;align-items:center;margin:3px 0;cursor:pointer}",
    "#lab .row b{font-weight:600;font-size:11px;color:#bcd6ee;white-space:nowrap}",
    "#lab .row i{font-style:normal;font-size:10px;color:#7fe6ff;text-align:left;direction:ltr}",
    "#lab .bar{position:relative;height:7px;border-radius:4px;background:rgba(255,255,255,.10)}",
    "#lab .bar span{position:absolute;top:-2px;width:3px;height:11px;border-radius:2px;background:#8ef3ff;",
    "box-shadow:0 0 6px #46c8ff;transform:translateX(-1px)}",
    "#lab .bar em{position:absolute;top:0;height:7px;border-radius:4px;background:rgba(70,200,255,.35)}",
    "#lab .btns{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:7px 0 4px}",
    "#lab button{font:600 11px/1.2 'Segoe UI',Tahoma,Arial,sans-serif;color:#d6ecff;cursor:pointer;padding:7px 6px;",
    "border-radius:8px;background:linear-gradient(180deg,rgba(32,58,104,.95),rgba(18,32,62,.95));",
    "border:1px solid rgba(96,214,255,.30)}",
    "#lab button:active,#lab button.on{background:linear-gradient(180deg,rgba(70,200,255,.95),rgba(30,120,190,.95));",
    "color:#04121f;border-color:#8ef3ff}",
    "#lab .wide{grid-column:1 / -1}",
    "#lab label{display:block;font-size:11px;color:#bcd6ee;margin:6px 0 2px}",
    "#lab input[type=range]{width:100%;accent-color:#46c8ff}",
    /* measured at 390 wide: the pose grid was 12px wider than the panel, so the
       panel grew a horizontal scrollbar it never needed. min-width:0 lets the
       two columns shrink and the name button ellipsis instead of pushing out. */
    "#lab .slots{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:4px;min-width:0}",
    "#lab .slot{display:flex;gap:3px;min-width:0}",
    "#lab .slot button{padding:5px 4px;font-size:10px}",
    "#lab .slot .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right}",
    "#lab .hint{font-size:10px;color:#7f9bb8;margin-top:6px;line-height:1.45}",
    "@media (max-width:820px){#lab{top:auto;bottom:calc(100% - 100vh + 96px);left:8px;width:200px;max-height:52vh}}"
  ].join("");
  document.head.appendChild(css);

  var box = document.createElement("div");
  box.id = "lab";
  box.innerHTML =
    '<h4><span>مختبر الحركة</span><span id="labmin">−</span></h4>' +
    '<div class="body">' +
    '<div id="labrows"></div>' +
    '<div class="btns">' +
    '<button id="labcopy">نسخ الزوايا</button>' +
    '<button id="labpaste">لصق الزوايا</button>' +
    '<button id="labmirror">اعكس الوضع</button>' +
    '<button id="labrest">وضع الراحة</button>' +
    "</div>" +
    '<label>إبطاء الحركة <i id="labslowout" style="font-style:normal;color:#7fe6ff">×1.00</i></label>' +
    '<input id="labslow" type="range" min="0.2" max="1.6" step="0.05" value="1">' +
    '<div class="btns">' +
    '<button id="labwave">تلويح</button>' +
    '<button id="labsit">قعود</button>' +
    '<button id="labspin">دوران القاعدة</button>' +
    '<button id="labhead">الرأس يتبع الفأرة</button>' +
    "</div>" +
    '<label>مكتبة الأوضاع <i style="font-style:normal;color:#7f9bb8;font-size:10px">(محفوظة على الجهاز)</i></label>' +
    '<div class="slots" id="labslots"></div>' +
    '<div class="hint">دبل كليك على أي مفصل يرجّعه لوضع الراحة.</div>' +
    "</div>";
  document.body.appendChild(box);

  /* ---- the lab panel was drawn on top of the info panel -------------------
     Measured 24 Dec at 1440x900: #lab sits at left 12, top 64, 236 wide, and
     the info panel is 18..424 by 18..441 - they overlapped by 232x377, so the
     shortcut list and the credit line were behind the sliders. On a wide window
     with room for both, the lab now starts to the right of the info panel and
     stops above the dock; on a narrow one the phone layout is untouched. */
  function placeLab() {
    var hud = document.getElementById("hud");
    if (!hud) return;
    var wide = innerWidth >= 760 && innerHeight >= 521;
    var h = hud.getBoundingClientRect();
    var labW = box.offsetWidth || 236;
    if (wide && h.right + 12 + labW <= innerWidth - 12) {
      box.style.left = Math.round(h.right + 12) + "px";
    } else {
      box.style.left = "";
    }
    var dock = document.getElementById("dock");
    var dockTop = dock ? dock.getBoundingClientRect().top : innerHeight;
    if (wide && dockTop > 200) {
      box.style.maxHeight = Math.max(200, Math.round(dockTop - 12 - 64)) + "px";
      box.style.top = "";
    } else if (!wide) {
      /* On a phone the tools rail is a column down the left edge, and the lab was
         drawn straight over it - measured 390x844: rail 12..131, lab 8..210, an
         overlap of 119x441 that covered half of every pill. Beside the rail
         instead, in the band above the dock button. */
      var rail = document.getElementById("ltools");
      var md = document.getElementById("mdockbtn");
      var rr = rail ? rail.getBoundingClientRect() : null;
      var floorY = md ? md.getBoundingClientRect().top - 8 : innerHeight - 70;
      var strip = document.getElementById("lpro");
      if (strip) { var sr = strip.getBoundingClientRect(); if (sr.height > 10 && sr.height < 120 && sr.top > 200) floorY = Math.min(floorY, sr.top - 8); }
      var hudEl = document.getElementById("hud");
      var topC = hudEl ? Math.round(hudEl.getBoundingClientRect().bottom) + 8 : 84;
      var padEl = document.getElementById("lpad");
      var pr = padEl ? padEl.getBoundingClientRect() : null;
      var leftEdge = rr ? rr.right : 131;
      if (pr && pr.width > 10) leftEdge = Math.max(leftEdge, pr.right);   /* the thumb pad reaches further right than the rail */
      if (rr && rr.width > 40 && leftEdge + 8 + 180 <= innerWidth) {
        box.style.left = Math.round(leftEdge + 8) + "px";
        box.style.top = topC + "px";
        box.style.maxHeight = Math.max(200, Math.round(floorY - topC)) + "px";
      } else {
        box.style.left = "";
        box.style.top = "";
        box.style.maxHeight = "";
      }
    } else {
      box.style.maxHeight = "";
      box.style.top = "";
    }
  }
  placeLab();
  addEventListener("resize", placeLab);
  setTimeout(placeLab, 400);
  setTimeout(placeLab, 1200);
  setTimeout(placeLab, 2500);

  var rowsEl = document.getElementById("labrows");
  var slotsEl = document.getElementById("labslots");
  var slowEl = document.getElementById("labslow");
  var slowOut = document.getElementById("labslowout");
  var byKey = {};

  JOINTS.forEach(function (j) {
    var key = j[0], name = j[1], lo = j[2], hi = j[3], rest = j[4];
    var row = document.createElement("div");
    row.className = "row";
    row.title = key + "  " + lo + " … " + hi;
    row.innerHTML =
      "<b>" + name + "</b><i>0°</i>" +
      '<div class="bar"><em></em><span></span></div>';
    row.addEventListener("dblclick", function () {
      J[key] = rest;
      paint();
    });
    rowsEl.appendChild(row);
    byKey[key] = { row: row, val: row.querySelector("i"), mark: row.querySelector("span"), fill: row.querySelector("em"), lo: lo, hi: hi };
  });

  function paint() {
    JOINTS.forEach(function (j) {
      var key = j[0], lo = j[2], hi = j[3];
      var v = Number(J[key]) || 0;
      var o = byKey[key];
      o.val.textContent = Math.round((v * 180) / Math.PI) + "°";
      var t = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
      o.mark.style.right = "calc(" + (t * 100).toFixed(1) + "% - 1px)";
      o.fill.style.right = "0";
      o.fill.style.width = (t * 100).toFixed(1) + "%";
    });
  }

  // ---- gestures: one small tween runner, the scene reads the joint numbers ----
  var run = null;
  var speed = 1;

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function play(seconds, fn, then) {
    run = { t: 0, dur: seconds, fn: fn, then: then || null };
  }

  function stopRun() { run = null; }

  var last = performance.now();
  function loop(now) {
    // real elapsed time, not a clamped frame step: on a slow machine the
    // gesture still takes the same number of seconds it says it does
    var dt = (now - last) / 1000;
    last = now;
    if (!isFinite(dt) || dt < 0) dt = 0;
    if (dt > 0.25) dt = 0.25;
    if (run) {
      run.t += dt * speed;
      var k = Math.min(1, run.t / run.dur);
      try { run.fn(k, dt); } catch (e) { run = null; }
      if (k >= 1) {
        var then = run.then;
        run = null;
        if (then) then();
      }
    }
    if (spinOn) L.spin = (L.spin + dt * 2.6) % (Math.PI * 2);
    paint();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  var rest = { headYaw: 0, armR: 0, armL: 0, elbowR: 0.35, elbowL: 0.35, legR: 0, legL: 0, kneeR: 0, kneeL: 0 };

  document.getElementById("labwave").addEventListener("click", function () {
    var from = { armR: J.armR, elbowR: J.elbowR, headYaw: J.headYaw };
    play(2.6, function (k) {
      var up = ease(Math.min(1, k / 0.25));
      J.armR = from.armR + (1.55 - from.armR) * up;
      J.elbowR = 0.55 + Math.sin(k * Math.PI * 6) * 0.45 * up;
      J.headYaw = from.headYaw + Math.sin(k * Math.PI * 2) * 0.18;
    }, function () {
      J.armR = rest.armR; J.elbowR = rest.elbowR; J.headYaw = rest.headYaw;
    });
  });

  document.getElementById("labsit").addEventListener("click", function () {
    play(1.4, function (k) {
      var e = ease(k);
      J.kneeR = rest.kneeR + (1.55 - rest.kneeR) * e;
      J.kneeL = rest.kneeL + (1.55 - rest.kneeL) * e;
      J.legR = rest.legR + (1.05 - rest.legR) * e;
      J.legL = rest.legL + (1.05 - rest.legL) * e;
      J.armR = rest.armR + (0.35 - rest.armR) * e;
      J.armL = rest.armL + (0.35 - rest.armL) * e;
    });
  });

  var spinOn = false;
  var spinBtn = document.getElementById("labspin");
  spinBtn.addEventListener("click", function () {
    spinOn = !spinOn;
    spinBtn.classList.toggle("on", spinOn);
    if (!spinOn) L.spin = 0;
  });

  // ---- head follows the mouse ----
  var headOn = false;
  var headBtn = document.getElementById("labhead");
  headBtn.addEventListener("click", function () {
    headOn = !headOn;
    headBtn.classList.toggle("on", headOn);
    if (!headOn) J.headYaw = 0;
  });
  document.getElementById("glcanvas").addEventListener("pointermove", function (ev) {
    if (!headOn) return;
    var r = this.getBoundingClientRect();
    var t = (ev.clientX - r.left) / Math.max(1, r.width);
    J.headYaw = Math.max(-1.4, Math.min(1.4, (t * 2 - 1) * 1.4));
  });

  // ---- slow motion ----
  slowEl.addEventListener("input", function () {
    speed = Number(slowEl.value) || 1;
    slowOut.textContent = "×" + speed.toFixed(2);
  });

  // ---- copy / paste ----
  function angles() {
    var o = {};
    JOINTS.forEach(function (j) { o[j[0]] = Math.round((Number(J[j[0]]) || 0) * 1000) / 1000; });
    return o;
  }

  document.getElementById("labcopy").addEventListener("click", function () {
    var txt = JSON.stringify(angles());
    var done = function () { this.textContent = "اتنسخت ✓"; var b = this; setTimeout(function () { b.textContent = "نسخ الزوايا"; }, 1200); }.bind(this);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { window.prompt("انسخ الزوايا:", txt); });
    else window.prompt("انسخ الزوايا:", txt);
  });

  document.getElementById("labpaste").addEventListener("click", function () {
    var txt = window.prompt("الصق الزوايا (JSON):", JSON.stringify(angles()));
    if (!txt) return;
    var o;
    try { o = JSON.parse(txt); } catch (e) { window.alert("النص مش JSON صحيح"); return; }
    var n = 0;
    JOINTS.forEach(function (j) {
      var key = j[0];
      if (typeof o[key] === "number" && isFinite(o[key])) {
        J[key] = Math.max(j[2], Math.min(j[3], o[key]));
        n++;
      }
    });
    window.alert(n ? "اتطبق " + n + " مفصل" : "مفيش مفاصل في النص");
  });

  document.getElementById("labmirror").addEventListener("click", function () {
    PAIRS.forEach(function (p) {
      var a = J[p[0]], b = J[p[1]];
      J[p[0]] = b; J[p[1]] = a;
    });
    J.headYaw = -J.headYaw;
  });

  document.getElementById("labrest").addEventListener("click", function () {
    stopRun();
    JOINTS.forEach(function (j) { J[j[0]] = j[4]; });
  });

  // ---- pose library: eight slots on this device ----
  var KEY = "lumi.poses.v1";
  var store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { store = {}; }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  for (var i = 1; i <= 8; i++) {
    (function (n) {
      var slot = document.createElement("div");
      slot.className = "slot";
      slot.innerHTML = '<button class="nm" title="تحميل الوضع">' + n + " · فارغ</button><button title=\"حفظ الوضع الحالي\">حفظ</button>";
      var loadBtn = slot.querySelector(".nm");
      var saveBtn = slot.querySelector("button:last-child");
      loadBtn.addEventListener("click", function () {
        var p = store[n];
        if (!p) return;
        JOINTS.forEach(function (j) { if (typeof p[j[0]] === "number") J[j[0]] = Math.max(j[2], Math.min(j[3], p[j[0]])); });
      });
      saveBtn.addEventListener("click", function () {
        store[n] = angles();
        save();
        loadBtn.textContent = n + " · محفوظ";
      });
      if (store[n]) loadBtn.textContent = n + " · محفوظ";
      slotsEl.appendChild(slot);
    })(i);
  }

  // ---- collapse ----
  var head = box.querySelector("h4");
  head.addEventListener("click", function () {
    box.classList.toggle("collapsed");
    document.getElementById("labmin").textContent = box.classList.contains("collapsed") ? "+" : "−";
  });

  paint();
  window.lumiLab = { angles: angles, joints: JOINTS };
})();
