# Lumi - development list

Working list for this repository. Every item is numbered so a session can stop
and resume without losing its place. `[x]` means done and seen on the live site
at 1440 and 390; `[ ]` means still to do; `[!]` means it needs something this
machine cannot give (a real handset, a recorded video, or the owner's decision).


## Controls and input

[x] 1. A movement pad for phones instead of only the keyboard
[ ] 2. Arrow keys move the robot, not only WASD
[ ] 3. A joystick that steers and turns at the same time
[ ] 4. Double tap the canvas to send Lumi back to the centre
[ ] 5. A step-one-frame button that works while the scene is paused
[ ] 6. A pause that freezes the robot but keeps the camera free
[ ] 7. A reset that puts every joint back to its rest angle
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
[ ] 18. A wheel-over-canvas guard so the page does not scroll while zooming
[ ] 19. A drag threshold so a click on Lumi is not read as an orbit
[ ] 20. A 'hold to walk' button that keeps moving while the finger stays down
[ ] 21. Left and right strafe buttons on the pad
[ ] 22. A turn-in-place pair of buttons separate from walking
[ ] 23. A sprint toggle for the walk speed
[ ] 24. A gesture list on the page for touch users
[!] 25. Confirm the pad and the sliders behave on a real handset, not only in a resized window
[!] 26. Check the page in Firefox and Safari, which draw WebGL differently from Chrome


## Camera and views

[x] 27. Six named camera presets
[x] 28. A guided tour that walks the camera around the scene
[ ] 29. Save the visitor's last camera position between visits
[ ] 30. A share link that carries the camera in the URL
[ ] 31. A slow orbit that starts again after a minute of no input
[ ] 32. A first-person view from Lumi's eyes
[ ] 33. A top-down plan view for the arena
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
[ ] 60. A progress count in the checklist header
[ ] 61. Tick marks that persist between visits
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
[ ] 106. A share link that carries the current pose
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
