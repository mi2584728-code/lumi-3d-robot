# Lumi - development list

Working list for this repository. Every item is numbered so a session can stop
and resume without losing its place. `[x]` means done and seen on the live site
at 1440 and 390; `[ ]` means still to do; `[!]` means it needs something this
machine cannot give (a real handset, a recorded video, or the owner's decision).


## Controls and input

[x] 1. A movement pad for phones instead of only the keyboard
[x] 2. Arrow keys move the robot, not only WASD
[ ] 3. A joystick that steers and turns at the same time
[x] 4. Double tap the canvas to send Lumi back to the centre
[ ] 5. A step-one-frame button that works while the scene is paused
[ ] 6. A pause that freezes the robot but keeps the camera free
[x] 7. A reset that puts every joint back to its rest angle
[x] 8. Camera presets with a single tap
[x] 9. Pose presets (stand, wave, sit, arms up) with a single tap
[x] 10. A colour palette that recolours the shell at runtime
[x] 11. A day and night switch for the arena lighting
[x] 12. A sound switch, muted by default
[x] 13. An action row (wave, dance, jump, look around)
[x] 14. Full screen for the canvas
[x] 15. A camera and frame-rate readout pill
[ ] 16. A speed slider for the whole scene
[ ] 17. A key map drawn inside the page rather than the panel text
[x] 18. A wheel-over-canvas guard so the page does not scroll while zooming
[x] 19. A drag threshold so a click on Lumi is not read as an orbit
[x] 20. A 'hold to walk' button that keeps moving while the finger stays down
[x] 21. Left and right strafe buttons on the pad
[x] 22. A turn-in-place pair of buttons separate from walking
[ ] 23. A sprint toggle for the walk speed
[x] 24. A gesture list on the page for touch users
[!] 25. Confirm the pad and the sliders behave on a real handset, not only in a resized window
[!] 26. Check the page in Firefox and Safari, which draw WebGL differently from Chrome


## Camera and views

[x] 27. Six named camera presets
[x] 28. A guided tour that walks the camera around the scene
[x] 29. Save the visitor's last camera position between visits
[ ] 30. A share link that carries the camera in the URL
[x] 31. A slow orbit that starts again after a minute of no input
[x] 32. A first-person view from Lumi's eyes
[x] 33. A top-down plan view for the arena
[ ] 34. A camera that follows Lumi while he walks
[ ] 35. A zoom limit so the camera cannot enter the robot's body
[ ] 36. A field-of-view slider
[ ] 37. A screenshot button that captures the canvas, not the screen
[ ] 38. A 'cinematic' toggle that hides every panel while it flies
[!] 39. Check the framing on a 1366x768 projector, the size of the hall screen


## Robot and poses

[x] 40. Joint sliders for the head, arms, elbows, legs, knees and the whole body
[x] 41. A size control that scales each part separately
[x] 42. Eleven graded movements with a run button for each
[ ] 43. A walk cycle that plants the feet instead of sliding
[ ] 44. An idle loop that breathes and shifts weight
[ ] 45. A blink on a random timer
[ ] 46. Eyes that follow the pointer in three dimensions
[ ] 47. A wave that uses the elbow as well as the shoulder
[ ] 48. A dance that is a real sequence, not a loop of one joint
[ ] 49. A jump with a take-off and a landing squash
[ ] 50. A 'look at the pointer' toggle so the head can be freed
[ ] 51. A pose library that can be saved and restored by name
[ ] 52. A randomise button that builds a safe pose
[ ] 53. Limits on every joint so a slider cannot break the mesh
[ ] 54. A skeleton overlay that draws the joint axes
[ ] 55. A trail behind the hand during a wave
[ ] 56. A shadow that follows the light colour
[ ] 57. A 'carry an object' demo that shows the hand matrix at work


## Teaching and the checklist

[x] 58. A checklist panel of the graded movements with run buttons and key hints
[x] 59. Defence mode that hides the teaching panels during a presentation
[x] 60. A progress count in the checklist header
[x] 61. Tick marks that persist between visits
[ ] 62. A print sheet of every command, for handing out in the hall
[!] 63. Deliver the printed sheet to the hall, which needs the owner
[ ] 64. A step-by-step mode that explains one transformation at a time
[ ] 65. A live matrix readout next to the robot while a joint moves
[ ] 66. A comparison view that shows the same pose with and without a matrix
[ ] 67. A quiz mode that asks which joint moved
[ ] 68. A short caption under each movement explaining the maths
[ ] 69. A link from each checklist item to the code that implements it
[ ] 70. A 'reset the checklist' button for a fresh demo
[ ] 71. A timer that shows how long a full run through the list takes
[ ] 72. A two-column layout in the checklist on wide screens
[!] 73. Write the one-page explanation of the transformations for the report


## Look and feel

[x] 74. English sub-labels under the Arabic dock labels
[ ] 75. A darker panel theme that matches the night arena
[ ] 76. A light theme for a bright room
[ ] 77. Rounded, softer shadows on the robot's materials
[ ] 78. A ground reflection under Lumi
[ ] 79. Rain in the arena, matching the garage scene
[ ] 80. A skyline that changes with the time of day
[ ] 81. A loading panel that reports real progress, not a fixed delay
[ ] 82. A hint bubble on the first visit only
[ ] 83. A 'reduce motion' switch that calms the tour and the drift
[ ] 84. A colour-blind safe palette for the joint highlight colours
[ ] 85. A subtle vignette so the robot stands out from the arena
[ ] 86. A caption strip naming the shader in use
[ ] 87. A wireframe colour that can be changed
[ ] 88. A bloom strength slider
[ ] 89. A 'photo mode' that hides the UI and lifts the exposure
[ ] 90. Consistent icon style across the dock buttons


## Performance and robustness

[x] 91. A first-paint loading panel so the page is never a white rectangle
[ ] 92. A device-pixel-ratio cap so phones do not render at three times the pixels
[ ] 93. A lower shadow resolution on small screens
[ ] 94. A graceful message when WebGL is missing
[ ] 95. A guard so the scene stops rendering when the tab is hidden
[ ] 96. A memory check that the shaders and buffers are freed on reload
[ ] 97. A frame-time graph behind the frame-rate pill
[ ] 98. A quality switch (high, medium, low) that changes the shadow and bloom cost
[ ] 99. A check that every file loads from a plain file:// path with no server
[ ] 100. A console with zero warnings, checked file by file
[ ] 101. A fallback image for browsers that block WebGL
[ ] 102. A cap on the tour animation cost so it never drops below 30 fps
[!] 103. Measure the real frame rate on a mid-range phone; the test browser paints too slowly to judge


## Sharing and export

[ ] 104. A PNG export of the canvas at double resolution
[ ] 105. A short video export of a movement
[x] 106. A share link that carries the current pose
[ ] 107. An embed snippet for the report page
[ ] 108. A caption under the canvas naming the project and the author
[ ] 109. A link to the garage project from the robot page
[x] 110. A credit block with the author, the source and the other projects
[!] 111. Record the 30-second video of the robot for the portfolio entry
[!] 112. Decide whether the video lives in the repository or on another host


## Phone and touch

[x] 113. A separate touch layout that replaces the keyboard hints
[x] 114. A bottom strip of large buttons for the main actions
[ ] 115. A landscape layout that keeps the canvas clear of the panels
[ ] 116. A safe-area inset so the strip clears the home bar
[ ] 117. A one-hand reach check for the most used three buttons
[ ] 118. A vibration tick on each button press where the browser allows it
[ ] 119. A drag that does not scroll the page on iOS
[ ] 120. A tablet layout between the phone and the desktop widths
[!] 121. Test the touch strip on a real phone with a thumb, not a mouse


## Docs and meta

[x] 122. A README that names the live link and the controls
[ ] 123. A section in the README for each file and what it owns
[ ] 124. A screenshot in the README taken from the live site
[ ] 125. A short 'how the matrices work' note in the repository
[ ] 126. A changelog of what each round added
[ ] 127. A link from the README to the course report
[!] 128. Write the paragraphs that describe the project for the portfolio, in the owner's voice
[!] 129. Approve the public description before it goes on the site
[ ] 130. A favicon that matches the robot
[ ] 131. A page title and description that read well when shared
[ ] 132. An Open Graph image taken from the live scene

## The dock and the panels

[ ] 133. A dock that remembers whether it was open between visits
[ ] 134. A search box in the dock that filters the controls by name
[ ] 135. Group headings that can be collapsed one by one
[ ] 136. A 'show only what the checklist needs' filter in the dock
[ ] 137. A keyboard shortcut for every dock group
[ ] 138. A tooltip on each dock label that says what the joint does
[ ] 139. A reset for one group of joints only
[ ] 140. A lock on a joint so a preset cannot move it
[ ] 141. A numeric readout next to each slider
[ ] 142. A way to type an exact angle instead of dragging
[ ] 143. A step of one degree per arrow key press on a slider
[ ] 144. A double click on a slider that returns it to rest
[ ] 145. A 'copy this pose' button that puts the numbers on the clipboard
[ ] 146. A 'paste a pose' box that accepts those numbers back
[ ] 147. A dock that stays open while the camera moves
[ ] 148. A panel that can be dragged out of the way
[ ] 149. A smaller dock on a tablet
[ ] 150. A full-height dock on a tall screen
[ ] 151. A dock scroll that does not move the page behind it
[ ] 152. A dock that closes itself when the tour starts
[ ] 153. A legend of the colour palette buttons
[ ] 154. A 'random but safe' pose button
[ ] 155. A preview of the pose on a small outline before it applies
[ ] 156. A joint limit warning when a slider reaches its end
[ ] 157. A 'why is this disabled' hint on any control that cannot be used yet
[ ] 158. A dock section for the scene, separate from the robot
[ ] 159. A dock section for the camera
[ ] 160. A dock section for the teaching steps
[ ] 161. A dock section for the sound
[ ] 162. A dock section for the export buttons
[ ] 163. A dock section for the quality switches
[ ] 164. A dock section for the accessibility switches
[ ] 165. A way to reorder the dock sections and keep the order
[ ] 166. A 'restore the default dock' button
[ ] 167. A dock that shows the current mode (lit, wireframe, normals) as a chip
[ ] 168. A chip row that shows the active pose and camera presets
[ ] 169. A status line that says what changed last
[ ] 170. A 'what does this do' link on every section that opens a one-line note
[ ] 171. A print view of the dock that lists every control and its keys
[ ] 172. A dock that never covers Lumi at any width
[ ] 173. A check that the dock fits on a 320 wide screen
[ ] 174. A check that the dock fits under 500 pixels of height
[ ] 175. A quiet mode that hides the dock for a screenshot


## Robot movement and animation

[ ] 176. A walk that plants each foot instead of sliding
[ ] 177. A turn in place that shifts the weight first
[ ] 178. A stop that settles instead of freezing
[ ] 179. An idle that breathes and shifts once every few seconds
[ ] 180. A blink on a random timer
[ ] 181. Eyes that follow the pointer in three dimensions
[ ] 182. A head that turns before the body does
[ ] 183. A wave that uses the elbow as well as the shoulder
[ ] 184. A dance that is a real sequence of poses with timing
[ ] 185. A jump with a take-off, a hang and a landing squash
[ ] 186. A crouch that bends the knees and lowers the body together
[ ] 187. A reach that stops when the hand meets an object
[ ] 188. A carry pose that holds an object in front
[ ] 189. A throw that follows through
[ ] 190. A clap that brings both hands together at the same moment
[ ] 191. A shrug that lifts the shoulders and tilts the head
[ ] 192. A nod and a shake that read clearly at a distance
[ ] 193. A sit that folds the knees without clipping the body
[ ] 194. A lie down that ends flat on the floor
[ ] 195. A spin that keeps the head steady for a moment
[ ] 196. A stagger that shows the weight moving side to side
[ ] 197. A run that is a faster walk with a longer stride
[ ] 198. A sneak that lowers the body and slows the arms
[ ] 199. A look over the shoulder that uses the head and the body
[ ] 200. A pointing pose that holds for a few seconds
[ ] 201. A salute that snaps and holds
[ ] 202. A thinking pose with a hand near the head
[ ] 203. A sleeping pose with a slow breathing loop
[ ] 204. A wake-up that stretches
[ ] 205. A celebration that jumps twice
[ ] 206. A face that changes expression with the action
[ ] 207. A speech bubble that can carry a line of text
[ ] 208. A way to queue three actions in a row
[ ] 209. A way to stop the queue mid-action
[ ] 210. A speed control for every action
[ ] 211. A loop toggle for any action
[ ] 212. An action that follows a path of waypoints
[ ] 213. A way to draw that path on the floor with the mouse
[ ] 214. A record of the last action, so it can be replayed
[ ] 215. A blend between two poses over a chosen time
[ ] 216. A check that no pose pushes a joint past its limit
[ ] 217. A check that the feet never sink into the floor
[ ] 218. A check that the arms never pass through the body
[ ] 219. A shadow that follows the action, not only the position
[ ] 220. A trail on the hand during a fast action


## Shaders and the scene

[ ] 221. A sun that can be moved with a slider
[ ] 222. A light colour wheel instead of a cycle of presets
[ ] 223. A second light from behind, for a rim
[ ] 224. Shadows that soften with distance from the light
[ ] 225. A floor that reflects the robot, even roughly
[ ] 226. A wet floor mode with ripples
[ ] 227. A grid on the floor that fades with distance
[ ] 228. A horizon that hides the edge of the ground plane
[ ] 229. A skyline that changes with the time of day
[ ] 230. Stars that appear at night
[ ] 231. A moon that moves slowly
[ ] 232. Fog that thickens at night
[ ] 233. A bloom strength slider
[ ] 234. A bloom threshold slider, with a note on what it does
[ ] 235. A wireframe mode that shows every triangle edge
[ ] 236. A normals mode that colours each face by its direction
[ ] 237. A depth mode, useful in a graphics class
[ ] 238. A UV mode that shows the texture coordinates
[ ] 239. A texture toggle that shows the raw material texture
[ ] 240. A mipmap toggle, to show what it changes
[ ] 241. A frustum drawing for the current camera
[ ] 242. A light helper that shows where the light is
[ ] 243. A shadow map viewer as a small inset
[ ] 244. A draw-call counter
[ ] 245. A triangle counter
[ ] 246. A frame-time graph
[ ] 247. A resolution scale slider
[ ] 248. A quality switch that changes shadows and bloom together
[ ] 249. A 'photo mode' that lifts the exposure and hides the UI
[ ] 250. A colour grading switch (warm, cold, neutral)
[ ] 251. A vignette that can be turned off
[ ] 252. A grain effect that can be turned off
[ ] 253. A slight camera shake on a heavy landing
[ ] 254. A dust motes effect in the light beam
[ ] 255. A reflection of the light colour on the robot's shell
[ ] 256. A second material for the joints, so they read separately
[ ] 257. A highlight on the joints that are selected in the dock
[ ] 258. An outline on the selected part
[ ] 259. A 'show the axes' overlay at each joint
[ ] 260. A 'show the pivot' dot at each joint


## Teaching and the course story

[ ] 261. A guided mode that walks through one idea at a time
[ ] 262. A step that shows a single triangle before the robot
[ ] 263. A step that shows the square as two triangles
[ ] 264. A step that shows translation with the matrix on screen
[ ] 265. A step that shows rotation with the matrix on screen
[ ] 266. A step that shows scaling with the matrix on screen
[ ] 267. A step that composes the three and shows the order matters
[ ] 268. A step that shows a joint hierarchy as a chain of matrices
[ ] 269. A step that shows the view matrix moving the world
[ ] 270. A step that shows the projection changing the field of view
[ ] 271. A step that shows perspective next to orthographic
[ ] 272. A step that shows a texture being sampled
[ ] 273. A step that shows the light calculation on one face
[ ] 274. A step that shows the shadow map as a texture
[ ] 275. A step that shows the bloom pass as three images
[ ] 276. A caption under each step, one sentence long
[ ] 277. A 'next' and 'back' pair that never leaves the scene broken
[ ] 278. A resume point, so a demo can stop and pick up later
[ ] 279. A presenter view with the notes for each step
[ ] 280. A timer that shows how long the demo has been running
[ ] 281. A checklist of what to show in the five-minute demo
[ ] 282. A print sheet of the demo steps
[ ] 283. A matrix readout that follows the joint being moved
[ ] 284. A comparison of the same pose with and without a matrix
[ ] 285. A quiz that asks which joint moved
[ ] 286. A link from each checklist item to the code that implements it
[ ] 287. A 'reset the checklist' button for a fresh demo
[ ] 288. A count of how many checklist items were run
[ ] 289. A tick that persists between visits
[ ] 290. A note under each movement saying what maths it uses
[ ] 291. A diagram of the joint hierarchy on the page
[ ] 292. A diagram of the shader pipeline on the page
[ ] 293. A glossary of the graphics terms used on the page
[ ] 294. A page that answers the ten questions a marker usually asks
[ ] 295. A short 'how it was built' page with three diagrams
[ ] 296. A one-page PDF generated from the README
[ ] 297. A section of the README that maps each screen to the requirement it answers
[ ] 298. A note in the README about what is drawn in each shader
[ ] 299. A note in the README about the frame budget
[ ] 300. A note in the README about what was cut and why


## Audio

[ ] 301. A footstep sound tied to the walk
[ ] 302. A servo hum that follows the joint speed
[ ] 303. A greeting sound when he waves
[ ] 304. A landing thud when he jumps
[ ] 305. A rain layer that can be muted
[ ] 306. A room tone that fades in
[ ] 307. A volume slider rather than a mute button
[ ] 308. A mute that remembers the choice
[ ] 309. A note in the README about which sounds are original
[ ] 310. A check that no sound plays before the visitor touches the page

## Code, structure and tests

[ ] 311. Split script.js into the files it already implies (shaders, meshes, robot, camera, loop)
[ ] 312. One config object for every tunable number
[ ] 313. A comment at the top of each file saying what it owns
[ ] 314. A guard so each extras file can be removed without breaking the page
[ ] 315. A test page that runs the matrix helpers and prints pass or fail
[ ] 316. A test for the joint limits
[ ] 317. A test for the pose save and restore
[ ] 318. A test that the dock sliders and the keyboard agree
[ ] 319. A lint pass with no unused variables
[ ] 320. Strict mode on every file
[ ] 321. A note in the README about the load order of the scripts
[ ] 322. A version stamp in the page, so a cached copy is obvious
[ ] 323. A cache-busting query on the script tags
[ ] 324. One place that knows the joint names, used by the dock and the poses
[ ] 325. A check that no file reads a global another file might not define
[ ] 326. A debug page that draws the joint pivots
[ ] 327. A debug overlay that shows the camera numbers live
[ ] 328. A seed control so the random parts can be reproduced
[ ] 329. A record and replay of an action sequence
[ ] 330. A small harness that plays a recorded sequence back at ten times speed
[ ] 331. A single function that applies a pose object, used by presets, the library and the URL
[ ] 332. A schema for a pose object, written down in the README
[ ] 333. A guard that rejects a pose with a joint it does not know
[ ] 334. A check that the scene stops rendering when the tab is hidden
[ ] 335. A check that buffers and textures are freed on unload
[ ] 336. A graceful message when WebGL is missing
[ ] 337. A fallback image when WebGL is missing
[ ] 338. A note about the device pixel ratio cap
[ ] 339. A single animation clock, so actions cannot drift apart
[ ] 340. A cap on the delta time, so a slow frame cannot jump an action
[ ] 341. A way to run the scene at a fixed step for recording
[ ] 342. A check that the intro can be skipped from the keyboard
[ ] 343. A check that every panel can be closed with Escape
[ ] 344. A check that no handler is added twice on a re-run
[ ] 345. A cleanup path that removes every element extras.js added


## The repository and the docs

[ ] 346. A README section for each file and what it owns
[ ] 347. A screenshot in the README taken from the live site
[ ] 348. A GIF of the wave in the README
[ ] 349. A short changelog per round
[ ] 350. A section on the shaders and what each one does
[ ] 351. A section on the maths: the joint chain, the view, the projection
[ ] 352. A section on the action list and how each one is built
[ ] 353. A section on the dock and why it is shaped that way
[ ] 354. A section on the phone layout
[ ] 355. A note about the texture sizes and why they were chosen
[ ] 356. A note about the draw order and the transparency
[ ] 357. A CONTRIBUTING note saying how to run it
[ ] 358. A licence line
[ ] 359. A link to the live demo at the top of the README
[ ] 360. A link to the garage project from the robot page, which the credit block has
[ ] 361. A page that lists every keyboard shortcut
[ ] 362. A page that explains the dock for a visitor
[ ] 363. An issue template for ideas, matching this file
[ ] 364. A note on the browser versions tested
[ ] 365. A note on what the course asked for and what was added beyond it
[!] 366. A note naming the course, the year and the supervisor, which needs his words
[!] 367. A paragraph about what he learned, in his own words


## Testing and measuring

[ ] 368. The frame rate at 1920 wide
[ ] 369. The frame rate at 1440 wide
[ ] 370. The frame rate at 390 wide
[ ] 371. The time from request to first paint on the live site
[ ] 372. The total download size of the page
[ ] 373. The number of draw calls in a normal frame
[ ] 374. The number of triangles in the robot
[ ] 375. The memory the textures take
[ ] 376. Whether the intro can be skipped, and how quickly
[ ] 377. Whether the dock fits on a 320 wide screen
[ ] 378. Whether the dock fits under 500 pixels of height
[ ] 379. Whether every button can be reached with the keyboard
[ ] 380. Whether the page works with the mouse wheel only
[ ] 381. Whether the page works with touch only
[ ] 382. Whether a joint can be pushed past its limit by a preset
[ ] 383. Whether an action can be left half-finished by a second press
[ ] 384. Whether the page survives a tab left open for an hour
[ ] 385. Whether the page survives a resize while an action runs
[ ] 386. Whether the page survives a reload mid-action
[ ] 387. Whether the saved pose survives a private window
[ ] 388. Whether the share link works when the hash is edited by hand
[ ] 389. Whether the page works with the reduced-motion setting on
[ ] 390. Whether every Arabic string renders without a missing glyph
[ ] 391. Whether the page loads from a plain file path with no server
[ ] 392. Whether the console stays clean for a full minute
[ ] 393. Whether the WebGL context is ever lost, and what the page does then
[ ] 394. Whether a second tab of the same page slows the first
[ ] 395. Whether the robot still runs when one extras file is missing


## Accessibility

[ ] 396. Labels on every icon-only button
[ ] 397. A focus ring that is visible on the dark theme
[ ] 398. Tab order that follows the dock order
[ ] 399. A 'reduce motion' switch that calms the intro and the drift
[ ] 400. A caption that names the current action for screen readers
[ ] 401. Keyboard access to the dock sliders
[ ] 402. A text alternative for the matrix readout
[ ] 403. Colour-blind safe colours for the selected joints
[ ] 404. A larger font option for the dock
[ ] 405. A skip link that jumps to the canvas
[ ] 406. A check that the speech bubble text is readable by a screen reader
[ ] 407. A way to turn off the pointer-following eyes
[ ] 408. A way to turn off the speech bubble
[ ] 409. A high-contrast mode for the panels
[ ] 410. A note in the README about the accessibility switches


## Phone and touch

[ ] 411. A landscape layout that keeps the pad clear of the dock
[ ] 412. A safe-area inset under the pad on iPhones
[ ] 413. A haptic tick on each pad press where the browser allows it
[ ] 414. A swipe on the tools column to reach more buttons
[ ] 415. A 'more' button that opens the rest in a sheet
[ ] 416. A one-hand layout that moves the pad to the right
[ ] 417. A double tap on Lumi that starts the wave
[ ] 418. A pinch guard so the page does not zoom while orbiting
[ ] 419. A drag that does not select text on the page
[ ] 420. A tap target audit on every button under 40 pixels
[ ] 421. A tablet layout between the phone and the desktop widths
[ ] 422. A reduced pad on very small screens, four buttons only
[ ] 423. A first-run hint that shows the pad once and then hides
[ ] 424. A check that the dock scrolls inside itself on a small phone
[ ] 425. A check that the tools column does not cover the robot
[ ] 426. A rotate prompt when the phone is held sideways
[ ] 427. A way to lock the page scroll while dragging the canvas
[ ] 428. A check that the pad works while the dock is open
[ ] 429. A check that the pad does not fire twice on a fast tap
[ ] 430. A note in the README about the phone layout


## Ideas that need him, a device or a video

[!] 431. A real phone test of the pad, the tools column and the dock
[!] 432. A real phone test in landscape
[!] 433. A check on a 1366x768 projector, the size of the hall screen
[!] 434. A check in Firefox, which draws this scene differently
[!] 435. A check in Safari on an iPhone, which has its own WebGL limits
[!] 436. A check on a laptop with no dedicated graphics card
[!] 437. A thirty-second screen recording for the portfolio
[!] 438. A decision on whether the video lives in the repository or elsewhere
[!] 439. The course name, the year and the supervisor's name for the credit block
[!] 440. His approval of the public description of the project
[!] 441. A decision on whether to show the teaching mode on the public page
[!] 442. A decision on the Arabic or English first language for the interface
[!] 443. A decision on whether the sound should be on by default
[!] 444. A decision on the licence for the code
[!] 445. A decision on whether the repository stays public
[!] 446. His own sentence about what he learned, for the README
[!] 447. A photograph of the robot being presented, if one exists
[!] 448. A decision on whether Lumi keeps the current name in public
[!] 449. A decision on whether to publish the pose library as a separate demo
[!] 450. A word on whether the garage cross-link belongs on this page

## Added this round

[x] 451. A save button that keeps the pose the visitor is standing in
[x] 452. A restore button that brings that pose back
[x] 453. A link button that copies a URL carrying the pose, applied on open
[x] 454. The tools column moves to the right edge on a wide screen, clear of the panel
[ ] 455. On a phone, collapse the three pose buttons behind one menu, the column is nine buttons tall
[ ] 456. Show which pose is saved on the restore button itself
[x] 457. A done mark on each checklist row once it has been run


## More ideas, to reach five hundred

[ ] 458. A joint limits overlay that shows each joint's allowed range as an arc
[ ] 459. A slow-motion slider for the animation speed
[ ] 460. A pose-from-a-file helper that reads landmark numbers and snaps the joints
[ ] 461. A compare-two-poses split view
[ ] 462. A pose library with eight named poses saved on the device
[ ] 463. A mirror pose button
[ ] 464. A reset-one-joint on double click
[ ] 465. A joint angle readout next to every slider
[ ] 466. A button that copies the joint angles as JSON
[ ] 467. A box that pastes joint angles back
[ ] 468. A walk cycle preview with a speed slider
[ ] 469. A wave gesture button
[ ] 470. A sit down gesture
[ ] 471. A pick up a box gesture with a prop
[ ] 472. A throw gesture with a simple arc
[ ] 473. A head-tracks-the-mouse toggle
[ ] 474. A look-at-the-camera button
[ ] 475. A blink animation on a random interval
[ ] 476. A mouth open slider for the talking test
[ ] 477. A speak-a-sentence button with the mouth driven by volume
[ ] 478. A footprint decal under each foot while walking
[ ] 479. A shadow toggle for the robot only
[ ] 480. A wireframe view of the robot
[ ] 481. A bone axes view showing each joint's local axes
[ ] 482. A reach envelope sphere for the arm
[ ] 483. A collision check that turns a joint red when it would pass through the body
[ ] 484. A part picker list that highlights one part at a time
[ ] 485. A part info card with that part's vertex count
[ ] 486. A texture swap for the robot's panels
[ ] 487. A colour scheme picker with three presets
[ ] 488. A size slider that keeps the proportions
[ ] 489. A kid mode that scales the robot down and speeds up the gestures
[ ] 490. A poster mode that turns the robot into a titled still
[ ] 491. A screenshot button that saves a clean PNG
[ ] 492. A turnaround of four angles as one image
[ ] 493. A spin-the-base toggle
[ ] 494. A floor grid toggle with a metre ruler
[ ] 495. A stage light toggle with a soft spot from above
[ ] 496. A reflector card on the floor
[ ] 497. A background picker (studio, garage, city)
[ ] 498. A camera dolly that circles the robot once
[ ] 499. A tour that plays six poses with captions
[ ] 500. A handover note inside the page that lists what is unfinished
