# Pennybrook Farm 3D

[Play the farm prototype](https://noflow.github.io/Pennybrook-Farm-3D/) · [Play the original Pennybrook Farm](https://noflow.github.io/Pennybrook-Farm/)

A third-person 3D farm for touch screens and desktop browsers. Start with six garden plots, a tiny watering can and Biscuit the puppy. Tap the hat to design your farmer.

## Getting around

- Tap the ground to walk, or steer with the left stick. The boot toggles running.
- Drag the view to orbit. Pinch to zoom and tap the compass to face the garden.
- Tap a plot, a floating marker or the green task at the top. Your farmer walks over and interacts. The big round button uses the nearest action.
- On a computer use WASD or arrows, Shift to run, E or space to interact, B for the bag and C for the camera. Drag and use the mouse wheel to look around.

## Your first week

1. Tap a plus sign. Carrots are free to plant. Tomatoes and corn cost coins.
2. Water a planted plot once each day. The starter can holds three pours. Tap the can to find the river landing.
3. Visit the cottage to sleep or wait for bedtime at 10 PM. Watered plants grow one stage overnight. Dry plants wait. Carrots, tomatoes and corn need three, four and five watered nights respectively.
4. Pick ripe crops and take them to the striped stand. Sell the basket for coins and save up for a larger can and irrigation. Feed the animals at the barn once a day for extra coins.

## Running the game

Open the play link in a WebGL-enabled browser. The clock pauses during menus and when the page is hidden. Saves use a separate local storage key, `pennybrook.3d.farm.v1`, in each browser on each device. Clearing site data removes local progress.

This prototype uses static HTML, CSS and JavaScript. Serve the project root with any static web server. No build step or external asset requests are needed. The farm, plants and characters are built in code. Three.js r160 is bundled under its [MIT license](THREE-LICENSE.txt).
