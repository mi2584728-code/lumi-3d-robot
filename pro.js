/* ==========================================================================
   Lumi — the presentation layer
   Ten additions on top of the scene, none of which the renderer needs:
     1. a six-step guided tour that explains the computer-graphics ideas
     2. four camera presets with a smooth move
     3. a presentation mode that hides everything but the robot
     4. a video recorder that saves the canvas as a .webm file
     5. an automatic patrol path so Lumi walks on his own
     6. a share link that reopens the exact camera angle
     7. a light-colour picker by name
     8. a framed PNG with the project title on it
     9. a live frames-per-second readout
    10. one button that puts everything back to the start
   ========================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("glcanvas");
  var L = window.lumiState;
  if (!canvas || !L) return;

  var LANG = "ar";
  var T = {
    ar: {
      tour: "جولة تعليمية", cam: "كاميرات", present: "وضع العرض", record: "تسجيل فيديو", stop: "إيقاف التسجيل",
      patrol: "مشي تلقائي", share: "رابط المشهد", light: "لون الإضاءة", photo: "صورة بشعار", fps: "عدّاد الأداء",
      reset: "إعادة ضبط", next: "التالي", prev: "السابق", close: "إغلاق", copied: "اتنسخ الرابط",
      recording: "بنسجل… ", saved: "اتحفظ الفيديو", tourDone: "خلصت الجولة", frame: "COMPUTER GRAPHICS · RAW WEBGL"
    },
    en: {
      tour: "Guided tour", cam: "Cameras", present: "Presentation", record: "Record video", stop: "Stop recording",
      patrol: "Auto patrol", share: "Share view", light: "Light colour", photo: "Framed photo", fps: "FPS",
      reset: "Reset all", next: "Next", prev: "Back", close: "Close", copied: "Link copied",
      recording: "Recording… ", saved: "Video saved", tourDone: "Tour finished", frame: "COMPUTER GRAPHICS · RAW WEBGL"
    }
  }[LANG];
  var t = function (key) { return T[key] || key; };

  /* ---------------------------------------------------------------- styles */
  var css = document.createElement("style");
  css.textContent = [
    "#lpro { position: fixed; left: 12px; top: 50%; transform: translateY(-50%); z-index: 20; display: flex; flex-direction: column; gap: 6px; }",
    "#lpro .pb { font: 600 12px/1 'Segoe UI', Tahoma, Arial, sans-serif; color: #d6ecff; cursor: pointer; padding: 9px 11px; border-radius: 10px;",
    "  background: linear-gradient(180deg, rgba(28, 48, 88, .95), rgba(14, 24, 48, .95)); border: 1px solid rgba(96, 214, 255, .3); text-align: right; white-space: nowrap; }",
    "#lpro .pb.on { background: linear-gradient(180deg, rgba(70, 200, 255, .95), rgba(30, 120, 190, .95)); color: #04121f; border-color: #8ef3ff; }",
    "#lpro .pb small { display: block; font-size: 10px; opacity: .7; font-weight: 500; }",
    "#lcap { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 21; max-width: min(680px, 92vw);",
    "  background: rgba(6, 14, 30, .92); border: 1px solid rgba(96, 214, 255, .38); border-radius: 16px; padding: 14px 18px; color: #eaf4ff; display: none; }",
    "#lcap.on { display: block; }",
    "#lcap b { display: block; font-size: 15px; margin-bottom: 4px; color: #8ef3ff; }",
    "#lcap p { margin: 0; font-size: 13px; line-height: 1.7; color: #cfe3f7; }",
    "#lcap .step { font-size: 11px; color: #7fa8cc; margin-bottom: 6px; letter-spacing: 1px; }",
    "#lcap .row { display: flex; gap: 8px; margin-top: 10px; }",
    "#lcap button { font: 600 12px/1 'Segoe UI', Tahoma, Arial, sans-serif; padding: 8px 12px; border-radius: 9px; cursor: pointer; color: #04121f; background: #8ef3ff; border: 0; }",
    "#lcap button.ghost { background: transparent; color: #8ef3ff; border: 1px solid rgba(142, 243, 255, .45); }",
    "#lpro-fps { position: fixed; left: 50%; transform: translateX(-50%); top: 10px; z-index: 20; font: 600 11px/1.4 'Segoe UI', monospace; color: #9fe3ff;",
    "  background: rgba(6, 14, 30, .8); border: 1px solid rgba(96, 214, 255, .25); border-radius: 8px; padding: 6px 8px; display: none; }",
    "#lpro-fps.on { display: block; }",
    "#lpro-light { position: fixed; left: 150px; top: 50%; transform: translateY(-50%); z-index: 22; display: none; flex-direction: column; gap: 6px;",
    "  background: rgba(6, 14, 30, .95); border: 1px solid rgba(96, 214, 255, .3); border-radius: 12px; padding: 10px; }",
    "#lpro-light.on { display: flex; }",
    "#lpro-light button { font: 600 11px/1 'Segoe UI', Tahoma, Arial, sans-serif; padding: 7px 10px; border-radius: 8px; cursor: pointer; color: #d6ecff; background: rgba(255,255,255,.06); border: 1px solid rgba(96, 214, 255, .25); }",
    /* Measured 25 Dec at 390x844: the studio column and the tools column shared
       the same left edge and the same vertical centre, so the studio ten buttons
       sat on top of the tools twenty-nine and the whole tools rail was unreachable
       on a phone. On a compact screen the studio buttons become a strip above the
       dock button instead of a second column. */
    "@media (max-width:759px),(max-height:520px){",
    "#lpro{left:8px;right:8px;top:auto;bottom:58px;transform:none;flex-direction:row;gap:6px;overflow-x:auto;overflow-y:hidden;padding:4px 2px;-webkit-overflow-scrolling:touch}",
    "#lpro .pb{flex:0 0 auto;padding:7px 9px}",
    "#lpro .pb small{display:none}",
    "#lpad{bottom:118px}",
    "}",
    /* Measured 25 Dec at 390x844: #lcap is pinned with left:50% only, so on a
       phone it is shrink-to-fit in the right half - 195 wide and 432 tall - and
       it lay over the lab, the rail, the pad and the demo panel. A tour is a
       guided walkthrough, so on a compact screen the caption takes the width and
       the working panels step out of it. */
    "@media (max-width:759px),(max-height:520px){",
    "#lcap{left:8px;right:8px;transform:none;bottom:100px;max-width:none;max-height:44vh;overflow:auto}",
    "body:has(#lcap.on) #ltools, body:has(#lcap.on) #lpad, body:has(#lcap.on) #lab, body:has(#lcap.on) #lpro{display:none}",
    "}",
    "body.lpro-present #dock, body.lpro-present #credit, body.lpro-present #ltools, body.lpro-present #lpad,",
    "body.lpro-present #hud, body.lpro-present #lpro, body.lpro-present #lpro-fps { display: none !important; }",
    "body.lpro-present #lpro-exit { display: flex !important; }",
    "#lpro-exit { display: none; position: fixed; top: 14px; right: 14px; z-index: 24; font: 600 12px/1 'Segoe UI', Tahoma, Arial, sans-serif;",
    "  padding: 10px 14px; border-radius: 10px; cursor: pointer; color: #04121f; background: #8ef3ff; border: 0; }"
  ].join("\n");
  document.head.appendChild(css);

  /* ------------------------------------------------------------- toolbar */
  var bar = document.createElement("div");
  bar.id = "lpro";
  document.body.appendChild(bar);

  function button(id, label, hint, onClick) {
    var el = document.createElement("button");
    el.className = "pb";
    el.type = "button";
    el.id = id;
    el.innerHTML = label + (hint ? "<small>" + hint + "</small>" : "");
    el.addEventListener("click", onClick);
    bar.appendChild(el);
    return el;
  }

  /* ------------------------------------------------------ camera helpers */
  var tween = null;

  function moveCamera(yaw, pitch, dist, ms) {
    tween = {
      from: { yaw: L.camYaw, pitch: L.camPitch, dist: L.camDist },
      to: { yaw: yaw, pitch: pitch, dist: dist },
      start: performance.now(),
      ms: ms || 900
    };
  }

  function stepTween() {
    if (!tween) return;
    var k = Math.min(1, (performance.now() - tween.start) / tween.ms);
    var ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    L.camYaw = tween.from.yaw + (tween.to.yaw - tween.from.yaw) * ease;
    L.camPitch = tween.from.pitch + (tween.to.pitch - tween.from.pitch) * ease;
    L.camDist = tween.from.dist + (tween.to.dist - tween.from.dist) * ease;
    if (k >= 1) tween = null;
    requestAnimationFrame(stepTween);
  }

  var PRESETS = [
    { key: "front", ar: "أمامي", en: "Front", yaw: 0, pitch: 0.22, dist: 6.4 },
    { key: "three", ar: "ثلاثة أرباع", en: "Three-quarter", yaw: 0.85, pitch: 0.34, dist: 7.4 },
    { key: "high", ar: "من فوق", en: "High angle", yaw: 0.55, pitch: 0.95, dist: 8.6 },
    { key: "face", ar: "قريب من الوش", en: "Close-up", yaw: 0.2, pitch: 0.5, dist: 4.7 }
  ];
  var presetIndex = 0;

  function cycleCamera() {
    var preset = PRESETS[presetIndex % PRESETS.length];
    presetIndex += 1;
    moveCamera(preset.yaw, preset.pitch, preset.dist, 850);
    caption("كاميرا: " + preset.ar, "بندوّر الكاميرا حوالين لومي بزاوية " + preset.ar +
      ' — نفس الدوران اللي بيتحسب في الـ view matrix كل فريم.<br><span style="opacity:.72;font-size:12px">The camera swings to the ' +
      preset.en + " angle — the same orbit that fills the view matrix every frame.</span>", 2600);
  }

  /* --------------------------------------------------------- caption card */
  var cap = document.createElement("div");
  cap.id = "lcap";
  document.body.appendChild(cap);
  var capTimer = null;

  function caption(title, body, autoHide, extra) {
    if (capTimer) clearTimeout(capTimer);
    cap.innerHTML = (extra ? '<div class="step">' + extra.step + "</div>" : "") +
      "<b>" + title + "</b><p>" + body + "</p>" +
      (extra && extra.buttons ? '<div class="row">' + extra.buttons + "</div>" : "");
    cap.classList.add("on");
    if (autoHide) capTimer = setTimeout(function () { cap.classList.remove("on"); }, autoHide);
    if (extra && extra.wire) extra.wire();
    return cap;
  }

  function hideCaption() {
    cap.classList.remove("on");
  }

  /* --------------------------------------------------------- guided tour */
  var TOUR = [
    {
      ar: ["الكاميرا والـ view matrix", "لومي مرسوم بكاميرا بتلف حواليه. كل فريم بنحسب مصفوفة العرض من زاوية الكاميرا ومسافتها، وبها بنحوّل إحداثيات العالم لمساحة الكاميرا."],
      en: ["The camera and the view matrix", "Lumi is drawn from an orbiting camera. Every frame the view matrix is rebuilt from the camera's yaw, pitch and distance, which is how world coordinates become camera coordinates."],
      run: function () { moveCamera(0.85, 0.34, 7.4, 900); }
    },
    {
      ar: ["المربع = مثلثين", "أي مربع في WebGL لازم يتحول لمثلثين. اضغط M وشوف الضلع المشترك بينهم، وهو اللي بيقسّم المربع."],
      en: ["A square is two triangles", "Every square in WebGL has to become two triangles. Press M and watch the shared diagonal split the quad."],
      run: function () { key("KeyM"); }
    },
    {
      ar: ["تحويلات: إزاحة ودوران وتحجيم", "نفس المصفوفة 4×4 بتعمل الإزاحة والدوران والتحجيم. T بيشغّل العرض ده وبيوريك الأرقام بتتغير إزاي."],
      en: ["Translation, rotation, scaling", "One 4x4 matrix carries translation, rotation and scale. T plays the demo and shows the numbers changing."],
      run: function () { key("KeyT"); }
    },
    {
      ar: ["الإضاءة والظل", "اللون بيتحسب من اتجاه العمود على سطح كل جزء ومن اتجاه الضوء. جرّب تغيّر لون الإضاءة وشوف اللمعة بتتحرك."],
      en: ["Light and shading", "Each surface is coloured from its normal against the light direction. Change the light colour and watch the highlight travel."],
      run: function () { moveCamera(0.4, 0.55, 6.2, 800); window.lumiLight && window.lumiLight.set(2); }
    },
    {
      ar: ["الوايرفريم والنورمالز", "وضع الوايرفريم بيرسم حدود كل مثلث، ووضع النورمالز بيلوّن كل سطح حسب اتجاهه — أسرع طريقة نتأكد إن المجسم مبني صح."],
      en: ["Wireframe and normals", "Wireframe draws every triangle's edges; normals colour each face by the direction it points — the quickest way to prove the mesh is built right."],
      run: function () { window.lumiView && window.lumiView(1); moveCamera(0.9, 0.4, 7.0, 800); }
    },
    {
      ar: ["المفاصل والحركة", "كل مفصل (رأس، كتف، كوع، ركبة) ليه مصفوفة لوحده، وبيتضاعف مع مصفوفة الجسم — عشان كده تقدر تحرّك الرأس لوحده من غير ما الجسم يتأثر."],
      en: ["Joints and motion", "Every joint (head, shoulder, elbow, knee) owns its matrix, multiplied down from the body — which is why the head can turn without moving the rest."],
      run: function () { window.lumiView && window.lumiView(0); moveCamera(0.3, 0.3, 6.0, 800); key("Space"); }
    }
  ];
  var tourAt = -1;

  function key(code) {
    window.dispatchEvent(new KeyboardEvent("keydown", { code: code, bubbles: true }));
    window.dispatchEvent(new KeyboardEvent("keyup", { code: code, bubbles: true }));
  }

  function showTour(index) {
    tourAt = Math.max(0, Math.min(TOUR.length - 1, index));
    var step = TOUR[tourAt];
    if (step.run) step.run();
    caption(step.ar[0] + " · " + step.en[0],
      step.ar[1] + '<br><span style="opacity:.72;font-size:12px">' + step.en[1] + "</span>", 0, {
      step: (LANG === "ar" ? "خطوة " : "Step ") + (tourAt + 1) + " / " + TOUR.length,
      buttons: '<button type="button" id="ltour-next">' + (tourAt === TOUR.length - 1 ? t("close") : t("next")) + "</button>" +
        '<button type="button" class="ghost" id="ltour-prev">' + t("prev") + "</button>",
      wire: function () {
        document.getElementById("ltour-next").addEventListener("click", function () {
          if (tourAt === TOUR.length - 1) { hideCaption(); tourAt = -1; return; }
          showTour(tourAt + 1);
        });
        document.getElementById("ltour-prev").addEventListener("click", function () {
          showTour(Math.max(0, tourAt - 1));
        });
      }
    });
  }

  /* ------------------------------------------------------ presentation */
  var presenting = false;

  function togglePresentation() {
    presenting = !presenting;
    document.body.classList.toggle("lpro-present", presenting);
    var exit = document.getElementById("lpro-exit");
    if (exit) exit.style.display = presenting ? "block" : "none";
    if (presenting) {
      moveCamera(0.55, 0.3, 8.4, 1200);
      caption(LANG === "ar" ? "وضع العرض" : "Presentation mode",
        LANG === "ar" ? "كل اللوحات اتخفت. استخدم ← و → للتنقل بين خطوات الجولة، و Esc للخروج." : "Every panel is hidden. Use the arrow keys to walk the tour and Esc to leave.",
        3500);
    } else {
      hideCaption();
    }
  }

  var exitButton = document.createElement("button");
  exitButton.id = "lpro-exit";
  exitButton.type = "button";
  exitButton.textContent = LANG === "ar" ? "خروج من العرض" : "Exit presentation";
  exitButton.addEventListener("click", togglePresentation);
  document.body.appendChild(exitButton);

  document.addEventListener("keydown", function (event) {
    if (!presenting) return;
    if (event.key === "ArrowRight") { showTour(tourAt < 0 ? 0 : tourAt + 1); }
    if (event.key === "ArrowLeft") { showTour(tourAt < 0 ? 0 : tourAt - 1); }
    if (event.key === "Escape") togglePresentation();
  });

  /* ------------------------------------------------------------ recorder */
  var recorder = null;
  var chunks = [];
  var recordButton = null;
  var recordStarted = 0;

  function toggleRecording() {
    if (recorder && recorder.state === "recording") {
      recorder.stop();
      return;
    }
    if (!canvas.captureStream || typeof MediaRecorder === "undefined") {
      caption(LANG === "ar" ? "التسجيل مش مدعوم" : "Recording not supported",
        LANG === "ar" ? "المتصفح ده مش بيدعم MediaRecorder على الكانفس." : "This browser cannot record the canvas.", 3000);
      return;
    }
    var stream = canvas.captureStream(30);
    chunks = [];
    recorder = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm" });
    recorder.ondataavailable = function (event) { if (event.data && event.data.size) chunks.push(event.data); };
    recorder.onstop = function () {
      var blob = new Blob(chunks, { type: "video/webm" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "lumi-" + new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-") + ".webm";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      if (recordButton) { recordButton.classList.remove("on"); recordButton.innerHTML = t("record"); }
      caption(t("saved"), LANG === "ar" ? "الفيديو اتنزّل على جهازك بصيغة webm." : "The clip downloaded as a webm file.", 3000);
      recorder = null;
    };
    recorder.start();
    recordStarted = performance.now();
    if (recordButton) { recordButton.classList.add("on"); recordButton.innerHTML = t("stop"); }
    caption(LANG === "ar" ? "بنسجل" : "Recording", LANG === "ar" ? "التسجيل شغال من الكانفس — دوس إيقاف لما تخلص. أقصى مدة ٤٥ ثانية." : "Recording straight off the canvas — press stop when done. Capped at 45 seconds.", 0);
    setTimeout(function () { if (recorder && recorder.state === "recording") recorder.stop(); }, 45000);
  }

  /* -------------------------------------------------------------- patrol */
  var patrol = false;
  var patrolTimer = null;

  function togglePatrol() {
    patrol = !patrol;
    var button = document.getElementById("lpro-patrol");
    if (button) button.classList.toggle("on", patrol);
    if (patrol) {
      window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyW", bubbles: true }));
      patrolTimer = setInterval(function () {
        L.heading += Math.PI / 2;
        if (L.heading > Math.PI) L.heading -= Math.PI * 2;
      }, 2600);
      caption(LANG === "ar" ? "مشي تلقائي" : "Auto patrol",
        LANG === "ar" ? "لومي بيمشي في مسار مربع ويلف ربع لفة كل شوية. دوس الزر تاني عشان يوقف." : "Lumi walks a square, turning a quarter every few seconds. Press the button again to stop.", 3000);
    } else {
      clearInterval(patrolTimer);
      window.dispatchEvent(new KeyboardEvent("keyup", { code: "KeyW", bubbles: true }));
    }
  }

  /* ---------------------------------------------------------- share link */
  function shareView() {
    var state = [L.camYaw.toFixed(3), L.camPitch.toFixed(3), L.camDist.toFixed(2)].join(",");
    var url = location.origin + location.pathname + "#cam=" + state;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url);
    caption(t("copied"), '<span dir="ltr" style="word-break:break-all;font-size:12px">' + url + "</span>", 5000);
    history.replaceState(null, "", "#cam=" + state);
  }

  function readSharedView() {
    var match = /#cam=([-\d.,]+)/.exec(location.hash || "");
    if (!match) return;
    var parts = match[1].split(",").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return;
    moveCamera(parts[0], parts[1], parts[2], 600);
    caption(LANG === "ar" ? "اتفتح على نفس زاوية الكاميرا" : "Opened at the shared angle",
      LANG === "ar" ? "الرابط ده بيحفظ زاوية الكاميرا عشان تبعته لحد يشوف نفس المشهد." : "The link stores the camera angle, so anyone who opens it sees the same frame.", 3500);
  }

  /* --------------------------------------------------------------- light */
  function lightPicker() {
    var panel = document.getElementById("lpro-light");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "lpro-light";
      var names = (window.lumiLight && window.lumiLight.list()) || [];
      names.forEach(function (name, index) {
        var item = document.createElement("button");
        item.type = "button";
        item.textContent = name;
        item.addEventListener("click", function () {
          if (window.lumiLight) window.lumiLight.set(index);
          panel.classList.remove("on");
        });
        panel.appendChild(item);
      });
      document.body.appendChild(panel);
    }
    panel.classList.toggle("on");
  }

  /* -------------------------------------------------------- framed photo */
  function framedPhoto() {
    var shot = document.createElement("canvas");
    shot.width = canvas.width;
    shot.height = canvas.height;
    var ctx = shot.getContext("2d");
    ctx.drawImage(canvas, 0, 0);
    var band = Math.round(shot.height * 0.11);
    ctx.fillStyle = "rgba(5, 11, 28, .92)";
    ctx.fillRect(0, shot.height - band, shot.width, band);
    ctx.fillStyle = "#8ef3ff";
    ctx.font = "700 " + Math.round(band * 0.34) + "px 'Segoe UI', Tahoma, Arial";
    ctx.textAlign = "left";
    ctx.fillText("LUMI", Math.round(shot.width * 0.04), shot.height - band * 0.55);
    ctx.fillStyle = "#cfe3f7";
    ctx.font = "500 " + Math.round(band * 0.2) + "px 'Segoe UI', Tahoma, Arial";
    ctx.fillText(t("frame") + " · Mohamed Ibrahem", Math.round(shot.width * 0.04), shot.height - band * 0.22);
    var url = shot.toDataURL("image/png");
    var link = document.createElement("a");
    link.href = url;
    link.download = "lumi-framed.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    caption(LANG === "ar" ? "الصورة اتنزّلت" : "Photo saved", LANG === "ar" ? "صورة PNG بشريط العنوان جاهزة للنشر." : "A PNG with the title band, ready to post.", 3000);
  }

  /* ----------------------------------------------------------------- fps */
  var frames = 0;
  var fpsStart = performance.now();
  var fpsBox = document.createElement("div");
  fpsBox.id = "lpro-fps";
  fpsBox.textContent = "FPS";
  document.body.appendChild(fpsBox);

  function tickFps() {
    frames += 1;
    var now = performance.now();
    if (now - fpsStart >= 1000) {
      var fps = Math.round((frames * 1000) / (now - fpsStart));
      fpsBox.textContent = fps + " FPS · " + (canvas.width) + "×" + (canvas.height);
      frames = 0;
      fpsStart = now;
    }
    requestAnimationFrame(tickFps);
  }

  function toggleFps() {
    fpsBox.classList.toggle("on");
    document.getElementById("lpro-fps-btn").classList.toggle("on", fpsBox.classList.contains("on"));
  }

  /* ---------------------------------------------------------------- reset */
  function resetAll() {
    moveCamera(0.55, 0.34, 7.2, 700);
    if (window.lumiView) window.lumiView(0);
    if (window.lumiLight) window.lumiLight.set(0);
    if (patrol) togglePatrol();
    hideCaption();
    caption(LANG === "ar" ? "اتعاد الضبط" : "Back to the start",
      LANG === "ar" ? "الكاميرا والإضاءة ووضع الرسم رجعوا لحالتهم الأصلية." : "Camera, light and view mode are back to how the page opens.", 2600);
  }

  /* --------------------------------------------------------------- build */
  button("lpro-tour", t("tour"), "6 steps", function () { showTour(0); });
  button("lpro-cam", t("cam"), "4 angles", cycleCamera);
  button("lpro-present", t("present"), "clean screen", togglePresentation);
  recordButton = button("lpro-record", t("record"), "webm", toggleRecording);
  button("lpro-patrol", t("patrol"), "square path", togglePatrol);
  button("lpro-share", t("share"), "copy link", shareView);
  button("lpro-light-btn", t("light"), "6 colours", lightPicker);
  button("lpro-photo", t("photo"), "PNG", framedPhoto);

  /* ---- 89: photo mode - the scene alone --------------------------------
     The photo button saves a framed PNG, but there was no way to look at the
     scene without the interface over it: on a phone that is most of the
     screen. This hides every panel, lifts the exposure a little, and leaves
     one small way out for a touch screen (Esc works too). */
  var photoMode = false, photoSaved = [];
  var PHOTO_HIDE = ["hud","ltools","lpro","lab","lpad","dock","lcap","lread","lexam","brand","mdockbtn","lpro-fps","lpro-exit","lpro-light","lumihint","lgestures"];
  /* the canvas is sized to leave room for the dock, so hiding the dock alone
     left a black band across the bottom of a photo. It takes the screen while
     the mode is on, and a resize event makes script.js resize the drawing
     buffer to match, so the picture is not stretched. */
  var pmCss = document.createElement("style");
  pmCss.textContent = "body.photo-mode #glcanvas{height:100vh !important;top:0 !important;bottom:0 !important}";
  document.head.appendChild(pmCss);
  var pmExit = document.createElement("button");
  pmExit.id = "lpro-photo-exit";
  pmExit.type = "button";
  pmExit.textContent = "✕ خروج من وضع الصورة";
  pmExit.style.cssText = "display:none;position:fixed;top:14px;right:14px;z-index:60;padding:9px 13px;border-radius:10px;cursor:pointer;font:600 12px/1 'Segoe UI',Tahoma,Arial,sans-serif;color:#04121f;background:#8ef3ff;border:0";
  document.body.appendChild(pmExit);
  function setPhotoMode(on) {
    photoMode = !!on;
    var cv = document.getElementById("glcanvas");
    if (photoMode) {
      photoSaved = [];
      PHOTO_HIDE.forEach(function (id) {
        var e = document.getElementById(id);
        if (!e || e.style.display === "none") return;
        photoSaved.push([e, e.style.display]);
        e.style.display = "none";
      });
      if (cv) cv.style.filter = "brightness(1.12) contrast(1.06) saturate(1.04)";
      pmExit.style.display = "block";
      document.body.classList.add("photo-mode");
      dispatchEvent(new Event("resize"));
      if (typeof toast === "function") toast("وضع الصورة · Esc أو الزر للخروج");
    } else {
      photoSaved.forEach(function (p) { p[0].style.display = p[1] || ""; });
      photoSaved = [];
      if (cv) cv.style.filter = "";
      pmExit.style.display = "none";
      document.body.classList.remove("photo-mode");
      dispatchEvent(new Event("resize"));
    }
  }
  pmExit.addEventListener("click", function () { setPhotoMode(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && photoMode) setPhotoMode(false); });
  button("lpro-photomode", "وضع الصورة", "UI off", function () { setPhotoMode(!photoMode); });
  button("lpro-fps-btn", t("fps"), "render speed", toggleFps);
  button("lpro-reset", t("reset"), "back to start", resetAll);

  readSharedView();
  requestAnimationFrame(tickFps);
})();
