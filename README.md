# Pennybrook Farm 3D

[Play the farm prototype](https://noflow.github.io/Pennybrook-Farm-3D/) · [Play the original Pennybrook Farm](https://noflow.github.io/Pennybrook-Farm/)

A third-person farm for touch screens and desktop browsers. Start with six garden plots, a small watering can, a few seed packets and Biscuit the puppy. Tap the portrait in the top left to design your farmer. The bar under the water count shows how much is left in your can.

## Getting around

- Tap the ground to walk, or steer with the left stick. The boot toggles running. Touch the arrow to jump, including while you move.
- Drag to orbit outdoors. Pinch to zoom. Use the compass to face the garden or the shops.
- Head past the barn and cross the bridge to reach Pennybrook Square. Tap **Town** to follow the path automatically and **Farm** to walk back.
- Tap a marker or approach a door and choose **Enter**. Move around inside and use **Exit** or the doormat to leave.
- On a computer use WASD or arrows, Shift to run, Space to jump, E to interact, B for the bag and C for the camera. Drag and use the mouse wheel to look around.

## Town guide

Meet five neighbours, including three shopkeepers. Talk to the two locals by the fountain to learn what they would like from your farm. The guide remembers introductions and completed requests.

| Shop | What to do |
| --- | --- |
| Clover Seeds | Buy carrot, tomato and corn seeds for 1, 3 and 5 coins respectively. Hazel gives you a carrot seed if you run out of both seeds and money. |
| Harvest Market | Sell one crop at a time or your whole basket. Rosie pays three extra coins per vegetable compared with your farm stand. |
| Copper Tools | Buy boots to run faster and jump higher. Upgrade your watering can to eight pours, then add automatic irrigation. |

## Your first week

1. Tap a plus sign to pick from the seeds in your bag. Existing farms also get a starter pack of five carrot, two tomato and one corn seed.
2. Water each planted plot once a day. The starter can holds three pours. Tap the can to find the river landing.
3. Enter the farmhouse, walk to the bed and sleep, or wait for bedtime at 10 PM. Watered plants grow one stage overnight. Dry plants wait. Carrots, tomatoes and corn need three, four and five watered nights respectively.
4. Pick crops and take them to market. Follow the main path through the yard, past Sunny Barn and across the bridge.

## Animal Life

Tap an animal in the pasture or use **Backpack → Visit the barn → Animal care**. The cow and hen come inside for the night at 7 PM. A barn visit calls them into their stalls during the day too.

- Fill the feeders for free once each day. Feed unlocks both chores. It gives no instant payout.
- Milk the cow by tapping **Squeeze** five times while the pointer is in the green band. Misses make the next try easier.
- Drag each egg to the basket or tap an egg and then the basket. Leave the nesting hen alone.
- Finish each game once per day to add its produce to your bag. A jug sells for 14 coins and an egg for 4. Each earns 3 more in town.
- Brush, pet, play fetch or finish a chore to build friendship. Each activity gives half a heart once per day. Three hearts unlock a fourth egg or a golden fetch ball. Five cow hearts unlock a second jug. Missing a day never costs hearts.
- Tap **Backpack → My animals** for today's progress. Tap the puppy to play. Choose **Change name** on an animal's page to give it a nickname. Nicknames stay with this browser's save.

## A year in the valley

Tap the clock for weather and the village calendar. Each season lasts seven days. Clover Seeds offers spring radishes, summer strawberries, autumn pumpkins and winter cabbages alongside year-round crops. You keep unused seeds. Rain and storms water crops automatically. Snow still needs watering.

- **Fishing**. Use the watering can menu or backpack to walk to Willow Bend. Cast, tap Hook when the float dips, then hold to lift the net and release to lower it. Keep the fish in the net to fill the bar. Copper Tools has two rod upgrades. The star rod can attract one legend per season before 10 AM, after 6 PM or in rain, storms or snow.
- **Farm projects**. In the backpack, choose free farmhouse colours, add a barn wing for 135 coins or walk to West Orchard. The wing earns another jug and egg when you complete the respective games. Orchard land costs 85 coins including an apple sapling. Choose two more trees for 18 coins each. Trees grow for four nights and produce two fruits every other day. Tap the orchard sign to harvest.
- **Village life**. Each neighbour has an annual birthday and a new request each season. Check the calendar to find them and bring the requested item to earn coins and friendship. On the seventh day visit the fountain in town and play the lantern memory game to earn a ribbon and 25 coins.

## Motion and sound

- Tap the watering can and walk to the river with a partly empty can. The farmer dips it at the end of the dock. The meter updates when the scoop is complete. Walking away early cancels the scoop.
- Tap to start sound. Open the top-right menu and choose **Valley sounds** to switch between On, Quiet and Off. Your choice stays on this device. Preview any sound in that menu, even at bedtime. Recording credits appear below the previews, along with a retry button if any recordings fail to load.
- The sounds change near water, in the barn, at dusk and during storms. Shorter door transitions and a steady refill camera follow your device’s reduced motion setting.

## Running the game

Open the play link in a WebGL-enabled browser. The clock pauses during menus and when the page is hidden. Saves use a separate local storage key, `pennybrook.3d.farm.v1`, in each browser on each device. Clearing site data removes local progress.

This prototype uses static HTML, CSS and JavaScript. Serve the project root with any static web server. No build step is needed. Environmental recordings load separately from Wikimedia Commons. The game remains playable if they are unavailable. The farm, plants and characters are built in code. Three.js r160 is bundled under its [MIT license](THREE-LICENSE.txt).
