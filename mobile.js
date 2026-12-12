/* ==========================================================================
   Lumi - phone and small-window layout
   Loaded after script.js. It adds a stylesheet and two small buttons, and it
   only changes anything when the window is narrow (under 760px) or short.
   The desktop layout is exactly as it was.
   ========================================================================== */
(function () {
  "use strict";

  var COMPACT = "(max-width: 759px), (max-height: 520px)";
  var compact = window.matchMedia(COMPACT);

  var css = `
/* the two small-screen buttons exist only when compact */
#mdockbtn, #mhudbtn { display: none; }

/* the canvas is a replaced element: with height:auto it keeps its intrinsic
   2:1 ratio, so on a tall window it stopped short of the dock and left a
   black band. Give it an explicit height. */
#glcanvas { height: calc(100vh - var(--dock-h, 170px)); }

/* ---------------------------- compact layout ---------------------------- */
@media (max-width: 759px), (max-height: 520px) {

  /* the canvas fills the viewport: the controls float on top of it */
  #glcanvas { top: 0; bottom: 0; height: 100%; }

  /* info box: just the title until it is tapped */
  #hud {
    top: 8px; left: 8px; right: 8px; padding: 9px 84px 9px 12px;
    font-size: 12px; z-index: 7;
  }
  #hud h1 { font-size: 15px; letter-spacing: 3px; margin: 0; }
  #hud h1 span { display: none; }
  #hud ul { display: none; margin-top: 8px; max-height: 40vh; overflow-y: auto; }
  /* the credit stays on a phone: it is the only place a visitor can see who
     built the robot and where the code is. One compact line under the title. */
  #credit { display: block; margin-top: 6px; padding-top: 6px; font-size: 10px; line-height: 1.5; }
  /* The project line stays on a phone too: a visitor who has never seen the
     page needs to know what it is, not only who built it. */
  #credit > span { display: block; margin-top: 2px; font-size: 9.5px; letter-spacing: .2px; opacity: .75; }
  #credit b { display: inline; font-size: 11px; letter-spacing: .3px; }
  #credit a { font-size: 10px; margin-left: 10px; }
  #hud.open ul { display: block; }

  #mhudbtn {
    display: block; position: absolute; top: 7px; right: 8px;
    padding: 8px 12px; border-radius: 999px;
    font: 600 11px/1 "Segoe UI", Tahoma, Arial, sans-serif; letter-spacing: .5px;
    color: #d6ecff; background: rgba(24, 44, 84, .95);
    border: 1px solid rgba(96, 214, 255, .40); cursor: pointer;
  }
  #mhudbtn.on { color: #04121f; background: rgba(90, 210, 255, .92); }

  /* the demo read-outs: full width, above the dock button */
  #tpanel, #spanel {
    top: auto; bottom: 64px; left: 8px; right: 8px; width: auto;
    max-height: 44vh; overflow-y: auto;
  }

  /* the joint buttons become a sheet that slides up from the bottom.
     nowrap matters: the desktop rule wraps, and a wrapping column stacks its
     groups sideways, so the last four groups (knees, robot, size, modes) end
     up in a second column parked off the left edge where nobody can reach
     them. One column, scrolling downwards only. */
  #dock {
    bottom: 56px; max-height: 56vh; overflow-y: auto; overflow-x: hidden;
    flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 9px;
    padding: 10px 12px 14px;
    transform: translateY(calc(100% + 160px));
    transition: transform .3s ease;
    z-index: 8;
  }
  #dock.open { transform: none; }

  .dgroup { width: 100%; }
  .drow { flex-wrap: wrap; gap: 6px; }
  .btn { flex: 1 1 44%; min-height: 44px; font-size: 13px; padding: 11px 12px; }
  .sel { flex: 1 1 100%; min-height: 44px; font-size: 13px; padding: 10px; }

  #mdockbtn {
    display: flex; align-items: center; justify-content: center;
    position: fixed; left: 12px; right: 12px; bottom: 8px; height: 42px;
    z-index: 9; border-radius: 12px;
    font: 600 13px/1 "Segoe UI", Tahoma, Arial, sans-serif;
    color: #d6ecff; background: linear-gradient(180deg, rgba(32, 58, 104, .98), rgba(18, 32, 62, .98));
    border: 1px solid rgba(96, 214, 255, .42);
    box-shadow: 0 6px 22px rgba(0, 0, 0, .55);
    cursor: pointer;
  }
  #mdockbtn.on {
    color: #04121f;
    background: linear-gradient(180deg, rgba(70, 200, 255, .95), rgba(30, 120, 190, .95));
    border-color: #8ef3ff;
  }

  /* With the sheet open the scene shrinks to the part of the screen the sheet
     does not cover, so Lumi stays in view while you press the joint buttons.
     Before this the sheet sat over the middle of the canvas and the robot was
     hidden at the exact moment you were driving it.
     Portrait: the sheet is a bottom panel. Landscape: it becomes a right-hand
     panel, because a bottom panel on a 390px-tall screen leaves a 90px sliver
     of scene with the robot out of frame. */
  body.dock-open #glcanvas { transition: height .3s ease, width .3s ease; }

  @media (orientation: portrait) {
    body.dock-open #glcanvas {
      bottom: calc(var(--m-dock-h, 300px) + 56px);
      height: calc(100% - var(--m-dock-h, 300px) - 56px);
    }
  }

  @media (orientation: landscape) {
    #dock {
      left: auto; right: 0; top: 0; bottom: 0;
      width: 46vw; max-height: none;
      border-top: 0; border-left: 1px solid rgba(96, 214, 255, .28);
      transform: translateX(105%);
    }
    #dock.open { transform: none; }
    #mdockbtn { left: 8px; right: auto; width: 168px; }
    body.dock-open #glcanvas {
      right: var(--m-dock-w, 46vw);
      width: calc(100% - var(--m-dock-w, 46vw));
    }
  }

  #toast {
    bottom: 108px; max-width: 90vw; white-space: normal; text-align: center;
    font-size: 12px; padding: 8px 14px;
  }
  #brand { display: none; }
  #bars i.bot { bottom: 0; }
}

/* on a touch screen there is no keyboard, so the key hints are pointless */
@media (hover: none) and (pointer: coarse) {
  #hud li { display: none; }
  #hud ul { margin-top: 0; }
  #mhudbtn { display: none; }
  /* the canvas handles the finger itself, so the page must not pan or zoom */
  #glcanvas { touch-action: none; }
}

/* The robot row comes first in the sheet: Walk, Stop and Reset are the buttons
   people reach for, and they should not need a scroll to find them. */
@media (max-width: 759px), (max-height: 520px) {
  #dock .dgroup:nth-child(6) { order: -1; }
}

`;

  var style = document.createElement("style");
  style.id = "mobile-css";
  style.textContent = css;
  document.head.appendChild(style);

  var dock = document.getElementById("dock");
  var hud = document.getElementById("hud");
  if (!dock || !hud) return;

  function button(id, text, parent) {
    var b = document.createElement("button");
    b.id = id;
    b.type = "button";
    b.textContent = text;
    b.setAttribute("aria-expanded", "false");
    parent.appendChild(b);
    return b;
  }

  var hudBtn = button("mhudbtn", "Keys", hud);
  var dockBtn = button("mdockbtn", "Robot controls", document.body);

  function setHud(open) {
    hud.classList.toggle("open", open);
    hudBtn.classList.toggle("on", open);
    hudBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  /* the CSS needs the real height (portrait) and width (landscape) of the
     sheet to know how much of the canvas to leave visible */
  function measureDock() {
    var r = dock.getBoundingClientRect();
    var root = document.documentElement.style;
    root.setProperty("--m-dock-h", Math.round(r.height) + "px");
    root.setProperty("--m-dock-w", Math.round(r.width) + "px");
  }

  function setDock(open) {
    if (open) measureDock();
    dock.classList.toggle("open", open);
    document.body.classList.toggle("dock-open", open);
    dockBtn.classList.toggle("on", open);
    dockBtn.setAttribute("aria-expanded", open ? "true" : "false");
    dockBtn.textContent = open ? "Close controls" : "Robot controls";
  }

  hudBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    setHud(!hud.classList.contains("open"));
  });

  dockBtn.addEventListener("click", function () {
    setDock(!dock.classList.contains("open"));
  });

  /* ------------------------- camera by finger -------------------------
     On a phone there is no mouse, so without this the scene is a fixed
     picture: one finger drags the camera round, two fingers pinch to zoom,
     exactly the two things the wheel and the mouse do on a desktop. */
  var stage = document.getElementById("glcanvas");
  var cam = { x: 0, y: 0, down: false, pinch: 0 };
  var tap = { x: 0, y: 0, t: 0, moved: true };

  function spread(t) {
    var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  if (stage && typeof L !== "undefined") {
    stage.addEventListener("touchstart", function (e) {
      endIntro();
      if (e.touches.length === 1) {
        cam.down = true; cam.pinch = 0;
        cam.x = e.touches[0].clientX; cam.y = e.touches[0].clientY;
        tap.x = cam.x; tap.y = cam.y; tap.t = Date.now(); tap.moved = false;
      } else if (e.touches.length === 2) {
        cam.down = false; cam.pinch = spread(e.touches);
        tap.moved = true;
      }
    }, { passive: true });

    stage.addEventListener("touchmove", function (e) {
      if (e.touches.length === 1 && cam.down && mode === "play") {
        var t = e.touches[0];
        L.camYaw -= (t.clientX - cam.x) * 0.007;
        L.camPitch = Math.max(0.05, Math.min(1.25, L.camPitch + (t.clientY - cam.y) * 0.006));
        cam.x = t.clientX; cam.y = t.clientY;
        if (Math.abs(t.clientX - tap.x) + Math.abs(t.clientY - tap.y) > 10) tap.moved = true;
        e.preventDefault();
      } else if (e.touches.length === 2) {
        var d = spread(e.touches);
        if (cam.pinch) {
          L.camDist = Math.max(4.5, Math.min(17, L.camDist + (cam.pinch - d) * 0.022));
        }
        cam.pinch = d;
        e.preventDefault();
      }
    }, { passive: false });

    stage.addEventListener("touchend", function (e) {
      /* a tap that did not drag the camera is a tap on the robot: say hi */
      if (e.touches.length === 0 && !tap.moved && Date.now() - tap.t < 500 &&
          typeof window.lumiGreet === "function") {
        var last = e.changedTouches && e.changedTouches[0];
        if (last) window.lumiGreet(last.clientX, last.clientY);
      }
      if (e.touches.length === 0) { cam.down = false; cam.pinch = 0; }
      else if (e.touches.length === 1) {
        cam.down = true; cam.pinch = 0;
        cam.x = e.touches[0].clientX; cam.y = e.touches[0].clientY;
      }
    }, { passive: true });
  }

  /* one short hint, once, for someone who has never seen the scene before */
  var coarse = window.matchMedia("(hover: none) and (pointer: coarse)");
  if (coarse.matches) {
    var hinted = false;
    setTimeout(function () {
      if (hinted || !document.body.contains(stage)) return;
      hinted = true;
      if (typeof toast === "function") toast("اسحب بإصبعك لتدوير المشهد · إصبعين للتقريب");
    }, 2600);
    stage.addEventListener("touchstart", function () { hinted = true; }, { passive: true, once: true });
  }

  /* a rotated phone or a resized window changes the sheet's size */
  addEventListener("resize", function () {
    if (dock.classList.contains("open")) measureDock();
  });

  /* leaving compact mode puts the desktop interface back as it was */
  function onChange() {
    if (!compact.matches) { setDock(false); setHud(false); }
  }
  if (compact.addEventListener) compact.addEventListener("change", onChange);
  else if (compact.addListener) compact.addListener(onChange);
})();
