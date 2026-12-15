# Lumi — the hover robot

Live demo: **https://mi2584728-code.github.io/lumi-3d-robot/**

![Lumi standing in its arena](https://mi2584728-code.github.io/assets/shots/lumi.jpg)

A 3D robot built from scratch in **raw WebGL** (no three.js, no libraries) for a Computer Graphics course project.

- The whole scene — robot, ground plane, skyline, shadows and the glowing light — is drawn with hand-written shaders and matrices.
- The robot is built from separate parts (head, body, upper arms, forearms, thighs, shins, feet), and each joint has its own transformation matrix: head turn, arms up/down, elbows, legs, knees, whole-robot turn.
- A square is drawn the way WebGL requires it: **two triangles** sharing a diagonal.
- **T** runs the transformation demo (translation / rotation / scaling, with the live 4x4 matrix), **M** shows the square built from two triangles, **V** plays the cinematic camera, **3** cycles the view between lit, wireframe (the edges of every triangle) and normals (each surface coloured by the direction it faces).
- Size controls scale the head, arms, legs, body or the whole robot at runtime.
- Click Lumi (or tap him on a phone) and he waves, his eyes brighten and a speech bubble says hello. Left alone, the camera drifts slowly round him.
- He watches the pointer: his head turns and tilts towards wherever the mouse is in the scene.

Controls: WASD to move, mouse drag to orbit, wheel to zoom, Q/E to turn the camera, Space to dance, C to change the light colour, P to save the frame as a PNG, H to hide the panel.

Open `index.html` in Chrome (or any WebGL-capable browser). No server or build step needed.

## التشغيل / Run it

افتح `index.html` في أي متصفح — مفيش تثبيت، ومفيش build، ومفيش خادم.
Open `index.html` in a browser. Nothing to install, nothing to build, no server.
