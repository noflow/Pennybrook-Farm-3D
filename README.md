# Pennybrook Farm 3D

[Play the farm prototype](https://noflow.github.io/Pennybrook-Farm-3D/) · [Play the original Pennybrook Farm](https://noflow.github.io/Pennybrook-Farm/)

A third-person farm for touch screens and desktop browsers. Grandma left you a cottage, three carrot seeds, a full watering can and Biscuit the puppy. The rest is grass. Dig a garden and turn it into a working farm.

## Sunny Barn and the town market

A newly built barn has six empty spaces. Walk into Harvest Market in town and tap the keeper, then choose **Livestock market**. A hen costs 35 coins, a sheep costs 80 and a Holstein cow costs 100. Name each animal before buying. A hen is needed for the first egg lesson, so the last space stays open for her until she joins you. Farms saved before this change keep their original animals.

The personal shop is beside the farmers’ market at the north end of the plaza. The tent is in the woods west of the farm. Road traffic has been removed. Farm hauling uses tractors and trailers.

Run `node tests/pastures.cjs` for animal purchases and save upgrades. The first two weeks, including the empty barn and first egg lesson, are covered by `node tests/life.cjs`.

## Free roam in the valley

Hold the stick to walk, or use WASD or the arrow keys. Drag the view to turn. Walk to the sprout by the cottage, then tap **Dig**. Stand by a **+** and tap the soil or press **Plant**. If there’s just one kind of ordinary seed, you can plant in one tap. Use **Undo** on the message to get it back. For fishing, walk to the lily pads at Willow Bend and tap **Fish**. On the keyboard use **E** to interact.

## The picture menu

- **My farm** shows the garden. Tap a plot to mark it. Plant, water or harvest when you’re beside the soil.
- **Map** shows landmarks and neighbours. A pin, arrow and trail can help you find a place. You choose where to walk. Tap again when you arrive.
- **My bag** shows what you’re carrying. Tap a picture to learn more.
- **Quest log** (Q) shows hints and progress. Pin a quest, hide the pin or clear a map pin. Reading the log never does a task or collects a reward.

Tap the clock for **My day** and **My first week**. Use **More** for pets or animals, your home, village life and the journal. Other tools are under **More → All tools**. In older notes below, instructions to tap a destination and travel now mean to follow the pin yourself. In walking adventures, drag across the scene to walk or use the arrow keys. Tap a nearby object or the action button. Riding and tractor activities keep their own controls.

Run `node tests/taps.cjs`, `node tests/sunrise.cjs` and `node tests/life.cjs` with Playwright for the controls, touch interactions, pins, purchases, planting, undo and a 14-day playthrough. Tests use temporary browser profiles.

## Life in Pennybrook • Grandma’s map

Look for a rabbit at the entrance to the Forgotten Forest. You can walk there or open **Menu → More → Village life → Adventures → Grandma’s map → Follow the clues**. The gold lights show a way around trees and water. Tap a star or use the large action button. Hold the stick or use the arrow keys to walk.

- **The three pages** lead to a hidden tin. Each piece colours in part of the map. You can stop halfway through the hunt and return later. The mine lift also has a tunnel to Glow Lake.
- **Trails** shows side trips. Pitch a tent and cook by firelight, fish from the lake pier or follow footprints. Your wildlife portraits appear in Grandma’s map. Choose **Use for the fair** to replace the current Valley camera photo as well.
- **Bell Island** has two beach caches. Each holds enough material for one building. Meet Uma and Nico after helping restore their homes and businesses.
- **Farm shop → Reputation** shows stars for crops, livestock, cooking and crafts. Pick a speciality to put its ribbon on your shop. You can collect one parcel each day across all four trades.
- **Riding school → Woodland championship** lends you a pony. Tap early to queue a jump or wait until you reach the rail. Every finish counts toward the cup.
- **Playground → Play with friends** starts tag, hide-and-seek and a bike race with Ollie. Try **Hint** if you get stuck. Finish all three games for a second cup. The trophy shelf lets you choose which cup to display at home.

Run `node tests/secrets.cjs` with Node, Playwright and Chromium from the project root. The test uses its own browser context and a separate farm. It checks the mid-dig reload, campsite, animal photos, fishing, new residents, playground games, races, trophies and daily parcels.

## Market Day in Pennybrook

Follow the path from the kitchen to the farm shop, then head over the bridge to see what’s happening in town.

- **At home**, step onto a coloured mat to change rooms once you have the workshop. Try the sofa in the lounge. At the kitchen stove, choose a recipe and **Cook at the counter**. The stars guide you from the board to the serving plate. You can leave partway through and keep your ingredients.
- **In the garden**, watch the seeds drop and look for the basket when you pick a crop. Find a grazing animal and choose **Walk with** or **Play chase**. Look in the barn during storms. Open a pet’s **Best friends** page to groom them, play fetch or teach them a trick. Have your buddy close by on a walk to show the trick again.
- **At the farm shop**, stock up to three items and set a price for each. Choose **Open for shoppers**. When the first neighbour is ready, tap them or use **Serve** at the stall. You can lower a price if they can’t afford it. The line leaves when you go indoors or leave the area. Unsold goods stay on the shelf. Share your farm news next time you chat.
- **In town**, look for the little stage by the fountain. The morning paper has today’s activity and directions. Check back for Kit’s drums, the seed swap, a visitor with a missing parcel and birthday parties. In the evening, look for Pip and Finn sharing tea on one of their porches.
- **At Clover Seeds**, tap a shelf and choose **Fill a basket**. Carry it to the other shelf, then choose **Take to till**. Check the total before you pay. Use **Undo** at the till if you change your mind. Copper Tools and Harvest Market have their own shelf and counter options.
- **At a building site**, bring the listed supplies and choose **Build here**. Tap the action button to set the stones, lift the frame, fit the walls and add the roof. Each stage saves. **Finish** uses the materials and opens the building.

Run `node tests/market.cjs` from the project root with Playwright and Chromium installed. It uses an isolated farm and checks construction, shopping, cooking, visits, pet care, calendar events and saved progress. Use `node tests/life.cjs` for the first fourteen days starting from a new farm.

## Sunrise in Pennybrook

Start in the garden. With the smart camera on, the farmer faces you across Grandma’s three beds. Tap the plus signs from left to right, or use **Plant** and **Water**. Drag or pinch to frame your own view.

- **Morning on the farm.** Walk through the grass with Biscuit. Blades bend as you pass, shadows turn with the sun, and the animals leave the barn to graze. Stand still near one and watch it turn to look at you. Visit the feeder in the late morning to see the herd drink.
- **Across the valley.** Follow the west trails over the hills. Look for different kinds of trees, branches moving in the breeze and leaves changing with the seasons. Walk down to the river or Lily Lake to see the shallows and fish. Look along the banks for wildlife.
- **Rain and snow.** Watch the water drip from the eaves and look for wet wheel tracks on the road. During a storm you may see lightning. Snow builds through the day and holds boot and paw prints until they fade.
- **After supper.** Look for flowers and glowing windows along the shopfronts, then cross the lantern bridge. On a clear night, tilt the camera towards the sky and watch for a shooting star.

Under **Display & saves**, choose **Detail** for moving reflections of the bridge and trees near the water. **Balanced** and **Battery** use a lighter water effect. Reflections can also step down when the game reduces resolution on a slower device. The device’s reduced motion setting turns off lightning, shooting stars and animated drips.

Run `node tests/sunrise.cjs` with Playwright and Chromium to check the opening garden on a portrait phone, landscape and tablet views, three graphics settings, the changing weather, the herd’s daily trip and the camera near roofs and trees. The test uses a separate browser profile and generated local saves.

## Village life

Dig Grandma’s three beds first. Then tap **Menu → More → Village life**, or look for the news board beside the path, the bright umbrella in town and the blue delivery flag at Finn’s farm. The board has the weather, prices, a weekly seed parcel and a clue about where to go next.

- **A little garden.** Water your first carrot, then step onto open grass south of the garden. Tap **Hoe here** to make a bed. Make up to twelve across the home lawn and west field. Plant a seed from your bag or start with free poppies and daisies. You can undo the planting that day. Let the flowers grow for two watered nights. Cross one of each at the flower bench, grow the Sunrise lilies and tie a bouquet. You can also buy a grazing meadow and an apple row.
- **At the barn.** Take a bundle or a bucket from the supply rack to the trough. Sweep the stalls for compost and carry Poppy to her nest. Watch the herd graze, drink and come home. Find a tabby kitten at the pet centre. Take a tractor or horse cart to Finn’s blue flag with a crop, timber, a hen or a passenger. Open **Cart rides** to get directions or put everything back.
- **A day in town.** Try the shelves at Clover Seeds, then walk to the counter to pay. Share free berry tea with a neighbour or order a hot meal. Make a three-day plan with someone you know. The square hosts a seed swap, picnic, lantern walk or winter parcel hunt depending on the week. Practise the ribbon dash and race for a prize on fair day.
- **Out on the trails.** Walk to a marker, then tap **Go inside** for a short 3D adventure. Ride the Snowbell lift, light Saltwind’s lighthouse, open Bramble castle, explore the Crystal railway or climb High oak. Tap the star for a guided walk. Each badge pays once. Try Grandma’s seasonal clue after that. Pack the tent, lantern and marshmallows for an overnight woodland camp with a friend.
- **Make it yours.** Check the sticker book, catch butterflies, earn garden stars and visit **My rooms** inside the farmhouse. Change the rug and curtains, choose a corner for toys and a chair, and hang a picture. Try town benches, watch for fireflies and look for ducklings on the spring river.

### Keeping a farm safe

Use the gear button and choose **Backups & transfer**. Where browser storage is available, the seven latest bedtime copies stay on that device. Restoring one lets you choose a different slot. Use an empty slot to keep all your other farms.

For another device, save a file to a private cloud folder, then choose **Import** on the other device. On iPad, use the share sheet or download the file to Files. Browsers that allow folder access can write a separate copy after each night for the current session. The game has no account service or automatic merging. Close the earlier game before continuing on a new device.

### Family visits

With an adult, open **More → Village life → Friends → Family visits**. For a live visit, use two devices on the same home network. The host makes an invitation. The guest pastes it, makes a reply and sends it back privately. The host pastes the reply and taps **Start visit**. Connection codes contain network details. Keep them between trusted family members. Invitations time out in five minutes.

Both players can walk and wave in a copy of up to twelve garden beds. No public lobby, chat or access to inventory. Live visits use a WebRTC data channel with no relay. Some networks block local connections. **Garden postcard** works offline and uses only crop types and growth stages. Tap **See mine** for a preview.

### Checking Village life

Run `node tests/porch.cjs` with the same setup as the opening walkthrough below. This separate test uses a later farm chapter to check the new activities, save recovery and two browser peers. The test routes the peers’ local names to loopback on the test computer. Device discovery on a home network still depends on the browser and Wi-Fi setup.

## Life in Pennybrook

**Starting out** — Dig Grandma’s garden, plant a carrot and give it a drink. The big green button favours nearby thirsty plants and ripe vegetables. Tap the small green quest at the top for help. Finish as much as you like before sleeping. You only need one watered carrot for the first night.

- **Menu → My day → More → My first week** has seven invitations. One appears each morning. Earn a sticker and a seed for watering a carrot, fixing the fence, meeting Finn, selling a crop, finding Willow Bend, visiting the square and reaching Pine camp. Discoveries count even if you went early. You can finish later.
- **My quests** pins one job. You can follow your farm, a first-week invitation, the five neighbours, Grandma’s pages or an accepted neighbour quest. During a guided walk, metres and approximate seconds follow the route around obstacles. Tap Stop to stay where you are. Drag the view to take over from the smart camera. System has the camera setting.
- **Undo** can return the last untouched hand planting, buy back a market sale or preview a previous saved room or yard layout. Confirm a layout in the editor. It also returns an unused seed purchase, a starter tool or trail boots at Copper Tools, and eligible purchases from Jun. Receipts end at bedtime or when the page reloads. Save backups remain under System. **All tools** opens the earlier menu.

### Follow the signs

Use **Menu → Explore**, a map marker or the green action beside a sign. The first distance is straight across the map. Follow a route for the walking estimate.

- Find Mina and Ollie by the playground during the day. Swing, climb, slide and kick a ball. Look for Jun’s striped cart every third day and on fair days. Try a seasonal outfit, find a Moon carrot or open the rattling tin. Watch for rabbits in the garden, deer by the river, nests in the trees, morning mist and rainbows after rain.
- Find three missing pages in the Forgotten Forest, the underground lake and on the secret island. The lake is also on the mine lift. Return to the forest with all three pieces to dig by the old oak. Watch for the white stag, golden fox and snowy owl. Rebuild Uma’s cottage and Nico’s bakery with wood and stone.
- After selling your first crop, walk to the farm shop in the north market lane in town. Fill three shelf spaces, choose prices and serve up to three neighbours each day. Turn milk into cheese, fruit into jam or wheat into bread. In the greenhouse, arrange eight tropical beds, water by hand or fit sprinklers. Mango and pineapple take three watered nights. Give animals favourite snacks and watch babies grow up.
- **My home** has the wardrobe, exterior paint, trophy shelf, camera and house rooms. Build the workshop to reach the attic, bunk room and basement aquarium. Display up to three catches and choose the tank colour. The camera saves a small picture of the game on this device. Take a new one to replace it. Bring a seasonal photograph and a dish to the fair every seventh day. Try riding school for jumps and weaving, then the Derby.
- Visit **Help the town** to donate materials or complete the restoration activities by hand. See your reputation for crops, livestock, cooking and crafts. Each 28-day year brings a visit from Grandma. Earn the five letters at your own pace. The last one opens Master Farmer harvest challenges.

### Checking the opening fortnight

Run `node tests/life.cjs` from the project root with Playwright and Chromium installed. Set `CHROME_CHANNEL=chrome` to use a local Chrome installation. This uses a fresh browser context, local files and accelerated game updates. The walkthrough follows farming, the fence, a first sale, tool purchases, barn construction and Poppy’s egg game. It checks the market total after collecting eggs, a seed refund, Finn, fishing, camp, the grotto, bedtime and a day-15 reload. No existing browser profile is used.

## A World of Your Own

After digging the first garden, open **Menu → My journal → My valley**. For a short play session, choose **What should I do?** for a farm goal, a place to explore and a friend to visit. New activities use the current farm save. The farm path, difficulty, Manual and Auto modes still work.

### Walk, ride and explore

- In **Paths & shortcuts**, turn on glowing footprints to follow a route. Smart tools are optional. Tap a ripe tree to pick fruit, or tap a dry bed with an empty can to refill at the river and walk back. Hold a tree to inspect it. In the **Picture bag**, tap an item, choose **Star this item**, then use the Stars pocket. Tap a selected pocket again to see everything.
- Walk through the arches near the mine, Pine Hollow and Fern Falls for Snowbell, Pine camp and Echo grotto. Tap a sign or choose a stop on the map to walk there. The activities open in their own 3D scenes. Follow the star or steer yourself. Use Back to leave. Repair the creek crossing, clear the woodland path or open the old tunnel to travel both ways. Bring your axe or pickaxe where needed.
- Watch a field clear or a frame go up outdoors as you finish real jobs by hand. Neighbours add flowers, benches and buildings as friendship grows. Look for spring flowers, summer shade, pumpkins and winter lights in the square.
- Choose **Ride & play → Bicycle shop** to buy a bike for 35 coins. Pick a paint colour and basket. Use the usual controls to ride. Park from Ride & play or start a chore. Practise sports year-round and earn medals in season. Fly a kite in spring, race the red canoe in summer, and skate or sled in winter. Beat the canoe in 20 seconds. Best times stay in your save.

### Grow something different

- With six beds open, try **Patchwork garden**. Tap squares to shape a garden of up to 16 beds. Mix two ordinary seeds for two packets of Sunset carrot, Honey corn, Berry star or Moon daisy. Tap **Tend the patch**, plant with **+**, water and pick after three watered nights. A planted square stays in place until you pick it.
- Use two wood to build a scarecrow and choose its outfit. It brings a spare carrot seed every third morning. Build the roadside stand for four wood. Put out one crop or flower and collect the coins automatically next morning. You can take it back until bedtime.
- Visit a mature orchard tree and use **Graft fruit** with a different fruit from the crate. The tree keeps its original crop and gives an extra fruit of the new variety at harvest.

### Animals, home and friends

- In **Animal club**, put one collected egg in the incubator. Warm it on two different days and wait two nights. Hatch a chick into your herd when you have room. Teach a pet to spin and jump, then try the obstacle course for a third medal.
- Pick a lawn, rails, shelter and trough for a pen. Pair two animals and play ball together on three days to make them best friends. Follow tracks during a rescue and bring a wanderer home. You can also practise without losing an animal.
- In **Cottage projects**, build the porch and balcony by hand at the usual prices. Add an upstairs library with a fireplace. Choose wallpaper and flooring room by room. Spin wool or cotton, dye the fabric and sew one of five outfits. Wear it again for free.
- Build a swimming pond in **Treehouse club**. Choose a float, dive off the dock and find the ball. Follow the owl at Pine camp to unlock the old oak, then name and decorate a club, invite Mina and Ollie and find the hidden badge.

### Grandma’s railway mystery

With a workshop, choose **The missing railway**. Follow the tracks, solve the signal puzzle and repair the platform at Mothlight Junction. Brush away soil and assemble Sailfin and Sky glider in the fossil field. The stationmaster’s letter points to a brass key.

Use the key to open **Lantern Farm**. Repair the well, cottage and henhouse. Grow carrots, tomatoes or corn in four more beds. Feed the hen a corn or wheat seed for one egg a day. Both farms share the same days, seeds, harvest and save slot. You can return from My valley.

## Living Valley

After digging your first garden, open **My journal → Living Valley**. Pick a picture. Walk with the stick or arrows, tap the ground, or tap the star for a guided walk. The big button changes to the action when you get close. Use Back to leave. These trips use small 3D scenes and leave your farmer at the departure point. There is no extra always-on control.

### Around home

- Bring the usual supplies to the barn, workshop or windmill site. Choose **Build by hand** to carry boards, fit them, hammer the nails and finish the roof. For more beds, choose **Clear by hand** to pull weeds, break a rock and cut a sapling. Each step at a real site saves. Pay the normal materials or coins once at the finish. The original one-tap options still work. Practice from the journal never builds or charges.
- Use **Front gate** for a mailbox and driveway. The sign still follows Gus’s project. After the farm path, use **Farm designer** for a walk-through gate, flower beds and parasol tables alongside paths, fences and furniture.
- Meet your animals in **Play pasture**. Watch them follow you and a favourite neighbour. A bouncy friend chases a ball, a shy one plays peekaboo, a curious one rolls it and a sleepy one rests. Food and care affect their energy. Use the existing Breakfast cart for chores.
- Look for carrot shoulders, tomato flowers and green fruit, strawberry seeds and pumpkin blooms as crops grow. Tool handles and heads change from wooden starter gear through copper, iron, gold, platinum and enchanted Starlight.

### Valley square

- Run **My market stall** near the fountain. Bring a harvested crop, read the customer’s budget, set a price, pack one and serve it. A high offer costs nothing. Three shoppers come each day. The first crop sale counts toward the farm path.
- Restore the bridge, butterfly garden, playground and old tea room. Visit Mina and Ollie at the schoolhouse for four short farm puzzles. Share lunch with neighbours and look for a bigger picnic on fair days.
- Pick a plan in **Friend stories** and return on a later day for a visit, a pennant and up to half a heart. Birthdays follow the village calendar. Throw a surprise with a favourite gift or a free song. Invite a friend to **Star sleepover** after 6 pm to roast a treat and find a shooting star. The trip home opens the usual bedtime choice.

### Wild paths

- Guide a snow hare home in Snowbell. The seed cabin sells carrots for planting and the lantern shop has a light for the treehouse. Pitch a tent at Pine camp, cook soup and follow the owl to the old oak. Repair its ladder, balcony and lookout, then choose deck decorations.
- Ring both crystals by the underground lake in Echo grotto. Find the chamber and take the detector dial. Watch the distance as you search three habitats for antiques.
- Use **Wildlife camera** for a hare, an owl and a bat. Revisit portraits in the album or try a new angle. Only the day and framing are stored. Pictures are drawn again in the game, with no device camera access.

### Grandma’s legacy

Earn five reputation stars for farming, friendship, sales, repairs and family history. Play one letter adventure each season in any year. Missed seasons return. Combine the four letters with all three antiques to discover Grandma’s secret. Earn four golden cups and choose one to show above the cottage fire.

Complete the four repairs and treehouse for the Heartwood axe trial. Finish the wildlife and antiques albums for the Moonstone pickaxe trial. Each needs the matching Starlight tool. The legendary versions collect one extra item per gathering job.

The same farm slots, difficulty, Manual and Auto choices remain in use. Existing farms can try construction in practice mode without resetting buildings. A blocked save or newer copy in another tab stops a transaction. Check **System → Backups & transfer** before continuing. Motion follows the device’s reduced-motion setting. Portrait camera fades leave more room to see the farmer, and water uses the existing single render pass.

## A journal for small hands

Tap **Menu → More → Journal** for a few suggestions you can follow, or **Menu → My bag** for seeds, produce and materials. Tap a picture for details and sorting buttons, or drag its grip over another picture. The bag reads your real stock. Its order and your six **My pins** are saved separately on each farm. After digging your beds, tap **My pins** to mark where you're standing or pick a spot on the map. Find the pictures again under **Places** and walk back. A pin doesn't unlock a building or earn a free ride.

Made a mistake? In this play session, before bedtime, undo your last hand planting while the bed is untouched, or buy back your latest Harvest Market bag sale for the coins you received. Look in the journal or picture bag. Earned chapters stay open. The designer opens again on established farms. If storage is full the draft stays open. In the farm designer, **Redo** brings back an edit until you make another change.

## Follow the silver footprints

After digging your first beds, open **Journal → Adventures → Treasure map** or meet Pip’s challenge at Honey Meadow, Fern Falls or Pine Hollow. Walk to each place to earn the usual ride back. Open the map there and take the scrap. In the little 3D clearings you can drag to steer, tap the ground, use arrow keys or follow the star. Stop and tap again when you're close to take a scrap or sweep the net. Your field guide remembers all eight tiny friends, even though you let them go.

Reassemble the map, solve the picture lock and follow your dog to dig up Grandma’s old chest. The key opens the **Secret Forest** in Pine Hollow. Track the silver fox together. First finds give XP once, with no timer or cost to try again. Scraps, sightings, the key and the fox save as you go.

## The Leafasaur and the six hidden chambers

Find **Mine carts** on the Starfall lift or in **Journal → Adventures** once you have your workshop and pickaxe. Reach a level, turn the rail tiles to join the arrow to the gem and send the cart. Blue shows how far the wheels can go. **Help with one rail** fixes a piece for you. Brush away the dust in the chamber to collect a fossil and look for a stone. Each chamber gives one of each. Keep mining seams and upgrading your pickaxe to reach all six.

Visit **Journal → Town life → Museum** at the fountain. Fit each fossil to make a full Leafasaur skeleton. You can also share copies of your nature sketches and adventure keepsakes and donate a stone from your bag. Check the confirmation before giving away a mineral. Walk through the 3D gallery to see it fill up. New displays and full rooms earn XP.

## A bottle, a beacon and a secret garden

Open **Journal → Adventures → Forgotten lighthouse** and ask Finn about the **Message in a bottle**. Any real catch earns his blue key. For the amber key, bring Gus 3 wood, 1 stone and 1 quartz. You can get quartz from Lily pad hop at Fern Falls. Meet the silver fox for the green key.

At **Pearl Pier → Forgotten lighthouse**, repair the harbour tender, wait for sunset and turn the three marked keys. Sail the short route past the flags to Mystery Island, grow Grandma’s hidden garden and take a copy of its compass to the museum. Your regular Sandpiper and ocean chart stay separate. **After dark** also offers a lantern crab walk each evening, even before you repair the tender. Waiting for 6 pm takes a confirmation and leaves four in-game hours until bed.

## Everyone helps in the square

Choose **Journal → Town life → Community Hall**. Bring supplies for the roof, books, kitchen and party. Review each donation, then step inside to see what changed. On days 2 and 5 of each seven-day season, **Marigold’s cart** brings supplies, seed deals and a new glass chime for the hall. Three helper stamps unlock a free chime when you visit. You keep your stamps.

Pick any of the **Noticeboard** jobs. Carry a parcel to a neighbour, count a new catch for Finn or bring a requested item. Return to report your fish. The board resets each morning. Stamps stay on your farm.

Visit a neighbour and choose **Friend time**. Try a favourite gift or something else they like. You can give one gift per friend per day. At two hearts, choose an ending together and keep the picture in **Journal → Friends & pets → Friendship album**. Friends can remember your Small talk replies on later days.

## Four games for the village fairs

**Journal → Town life → Festival games** takes you to the square. Try the painted egg hunt in spring, play the splash derby in summer, weigh pumpkins in autumn and throw snowballs at three targets in winter. Match the dots over a snow target to the strength of your throw. The derby has a slow option and keeps its own best length. Its fish swim away, leaving your real fishing records and daily limit alone.

Practise any game on any day. On day seven of each season you can win a badge for the featured game. Win the featured game or the original lantern game for the season’s ribbon and 25 coins. You can play both, with one purse per fair day.

## Seed keepers and the giant club

Once the fence is fixed, open **Journal → My farm → Seed keepers**. Grandma saves one packet of each unlocked heirloom per season. Try a Moon carrot first, pick it by hand to unlock Honeydrop tomatoes, grow a giant for Star pumpkins and restore the island garden for Pearl radishes. Plant rare seeds at an empty home plot. Undo returns the right packet until you change the plot. Coloured markers show which beds are special.

Water and tend a vegetable on two different days for a giant. Use the Giant club or the watered plot itself. Pick a ripe heirloom by hand for one rare sample on top of the regular harvest. Sell it at Harvest Market or enter it at the county fair for a 12 kg bonus. The separate ordinary giant still gets its usual 16 kg bonus. The club remembers your heaviest entry. Field machines still gather ordinary produce and the existing crop numbers, seasons and growth rates are unchanged.

## Plant under glass and save water

- After the first crop sale, open **Journal → My farm → Garden sprinkler**. Use 18 coins, one wood and one stone. Fill the tank from your can and put the sprinkler on any row of three garden beds. It sprays only at sunrise, using one pour if any growing crops still need water after the field pumps run. Rain catches a pour. Pause, move it, check the three-morning forecast or upgrade the tank. The forecast starts with your current care and plants. New planting, extra watering or storm damage can change it.
- Once Poppy’s breakfast is complete, try **Journal → My farm → Under glass**. Raise both frames and fit the glass for 30 coins, two wood and one stone. Leave before the last step to keep your supplies. Walk to either bench, plant any ordinary saved seed, check its growth and pick the crop when ripe. The mist waters it through winter too.
- South Plains expands those same saved beds to six, or ten with power. Water plus power keeps the existing alternating-night growth boost. Walk through your expanded greenhouse or use the original planting list. The aquaponic garden has its own nutrient supply as before.

## Paint shed

Open **Journal → My farm → Paint shed** after fixing the garden fence. Each building joins the list as you finish it. Choose a roof, siding, trim and window tint for the farmhouse, Sunny Barn, the workshop or the windmill. Turn the 3D model while you try colours. **Save colours** applies your choices for free. **Original** resets the preview, and closing without saving leaves the farm as it was. Doors and shutters still share the original farmhouse palette. Your colours follow the buildings when you move them or upgrade.

## A place to draw and watch the birds

After building the workshop, open **Journal → My farm → House additions** or the farmhouse **Rooms** menu. Four wood and a wildflower build an art room. Walk up to the easel and paint a six-by-six mosaic. Try a pattern, undo a stroke or choose **Hang it** to keep the picture on the wall. Leaving the easel keeps your last saved picture.

The Garden porch upgrade opens a walkable patio. Use the feeder to identify a different bird each day. Each first sighting earns a wildflower and 3 XP. Discover all four for a flower garland. The Loft cottage adds a balcony with a telescope and three-day outlook. Drag the telescope or use its arrows. Switching between morning and night leaves the clock alone. Sky watch challenges still open with the ranger. Existing upgraded homes get their new spaces automatically.

## A pond to call your own

Open **Journal → My farm → My pond** after caring for Poppy. Start with the water network’s 145-coin farm pond or use your existing Brookside spring pond. Stock a Rainbow trout, Copper carp or Snow char from your bag. Catch records stay in your album. A stocked fish needs two fed nights before Finn can sell it. One ration feeds everyone. Buy five for 15 coins or mill four from one wheat. Feed from the jetty or let Auto feed at sunrise.

The farm pond holds two fish. Brookside expands the same shoal to four, then eight with an aerator. Existing fish, rations, Auto settings, gold breeding and buyers stay together. The hatchery and nutrient cycle still need the Brookside dig.

In **Follow the ducklings**, row to each little duck, call it and lead the whole family back to the hut. The first trip each day earns 5 XP and a bond point for each adult farm duck. Play on three different days to welcome a white peacock to the little island. Tap **Dance** for a fan of feathers. You can visit again from **My pond** or repeat the rescue for free.

## Adoption day

After the first crop sale, open **Journal → Friends & pets → My pets → Adoption centre**. Walk to the square to meet Marmalade the tabby, Pepper the sheepdog, Clover the patch bunny and Pebble the pond turtle. In the garden, say hello, look for the pet’s favourite toy or snack, then bring it back. A wrong pick costs nothing. Play again or come back later to decide.

The first adoption is free. Other pets cost 25 coins each. Rename a friend, **Walk together**, then tap the pet in the world for care and play. Each is worth half a heart once a day. Your first game counts. Three hearts earn a golden tag and bring Inky, a rare black rabbit, to the centre for free.

Choose one walking buddy at a time. **Call Biscuit** on the pet card brings your original puppy back for fetch, photos, bandanas and puppy games. Your pets, names and hearts stay with the farm when you switch.

## Riding school

After your first sale, choose **Journal → Friends & pets → Riding school**. Walk to the fountain, or start at your own stable. Borrow Maple for free while you save up for a horse. Steer to the gold circles or tap **Ride to**. Stop and use **Jump**, **Trot through**, **Leap brook** or **Big jump**. Take a bow at the chequered flags.

Each new course earns one rosette and 5 XP. Finish Meadow rails, Ribbon weave and Brook cup for an extra sprint in every Pennybrook Derby and lessons with Dapple the spotted pony. No timer or missed-jump penalty. You can retry lessons as often as you like.

When you have your own horse, choose **Riding partners** to ride Dapple around the valley. Return there to switch back. Your original horse always keeps their name, feeding, brushing, friendships and Derby results. If a save fails, purchases, care, training and race prizes roll back.

## Rare families in Sunny Barn

After building the workshop, open **Journal → Friends & pets → Family album**. Preview three rare families on the turntable. Tap **Open nursery** and choose a pair of unrelated adults from the same family. Each parent needs one heart and you need one spare space. **Start breeding** keeps the usual pairing, with a chance of a golden coat.

At two hearts each, you can choose a rare baby directly. A rare parent can pass on that look at one heart.

| Parents | Rare choice | Look for |
| --- | --- | --- |
| Two hens | Golden chick | Gold plumage and long tail feathers |
| Two Holsteins, Jerseys or a mix | Highland calf | A shaggy fringe and sweeping horns |
| Two sheep | Rainbow lamb | Curls of colourful wool |

Babies arrive after two sleeps. A family card shows each parent, the trait inherited from each, and the markings they passed on. Turn the animal for a close look. Follow the family links across generations. Rare arrivals stay recorded if a grown animal later finds a new home. The familiar egg, milk and wool chores, quality grades, nursery capacity and growth times stay the same.

## Wildlife clinic

Open **Journal → Friends & pets → Wildlife clinic** after your first crop sale. Meet Pip in town and pick a rescue. Clear wet leaves for a rabbit, mend a robin’s nest, replace lily pads for a frog or light the dusk trail for a fawn. Tap the supplies in the order shown. If you miss, follow the star and try again. The vet looks after the animal while you work.

Watch the return and tap **Sign card**. A new stamp earns 5 XP. Your first completed rescue each day also earns a ticket. Choose **Care check → Use vet ticket** on a farm animal below full health to cover a 15-coin vet visit. The usual paid visits and overnight recovery are still available.

Earn all four stamps to meet Thimble the miniature donkey. Choose **Walk together** from the clinic or **My pets**, and try a carrot hunt in the garden. This friend doesn’t take a stall or use up your first free adoption.

## Two working dogs

After digging your garden, look in **Journal → Friends & pets → Working dog**. Biscuit can take every job. Adopt Pepper and choose **Work with Pepper** to switch your working partner. The pet walking with you keeps that role. Your chosen dog also joins the treasure map and Secret Forest adventures.

Find Finn’s brass compass at Fern Falls, Hazel’s scarf at Pine Hollow and Pip’s picnic tin in Honey Meadow. Travel to the landmark, tap **Track with** your dog and follow their nose. Check the scent twice, then dig. The first find on each trail gives that dog half a heart and earns 5 XP. Recover all three with one partner to earn a brass trail badge for that dog.

**Herding school** opens after Poppy’s breakfast. Use **Open gate** and tap **Whistle** once per animal, steer on the grass or with arrow keys, or tap **Auto**. Bring the herd to pasture, shelter them, find a stray or try for a faster cup time. Both dogs train to level five and build friendship separately. Daily coins and career XP for each herding job are shared, even when you swap dogs.

## Skill trees

Once the garden is dug, open **Journal → Collections → Skill trees**. Pick one of two free perks at level 5, learn the other at 10 and take the specialty at 20. The order is yours. No XP or coins are spent. Your original farm level and 10-coin level rewards still work.

| Tree | Practice needed for levels 5 / 10 / 20 | Perks |
| --- | --- | --- |
| Farming | 5 / 16 / 45 harvests | Extra pour, seed back and bonus crop |
| Fishing | 4 / 11 / 28 landed fish | Extra catch, cooler reel and two pond rations |
| Mining | 4 / 12 / 30 deposits or rocks | Bonus stone, copper and quartz |
| Cooking | 3 / 8 / 16 dishes | Five meal slots, a carrot and a serving to share |
| Animal care | 4 / 14 / 40 product chores | Vet discount, grain mix and faster bonding |
| Exploration | 4 / 10 / 20 different discoveries | Wildflowers, extra forage and a different find |
| Crafting | 3 / 9 / 22 workbench items, tool upgrades or bars | Wood offcuts, seven-bar furnace and faster jobs |

The card explains when each perk works. Daily bonuses reset after sleep. Heirlooms keep their own seed rules. Earlier saves use existing records including mine-floor progress and best animal chores. Digs, bar output and completed chores now have lifetime counts. Existing smelting jobs keep their finish time.

## Beyond Fern Falls

**Journal → Adventures → Lost Valley** appears at Exploration level 5 or when you restore the garden on Mystery Island. Find 10 different places, animals or tiny friends to reach level 10. Grandma’s brass compass from the island now points to Fern Falls. You can still display it at the museum.

- Walk to Fern Falls and choose **Lost Valley**. Turn the three stone rings until the top symbols match. Each seal saves separately.
- Clear three springs to wake the old pear tree. Take three Ember pears each season and grow Crown cabbage at home through **My farm → Seed keepers** after mending the fence.
- Visit Starlight Glade. Call the three lights, then bow to the star stag. Turn its 3D field card in **Collections** or the wildlife journal. This bonus legend leaves the original ten-species challenge intact.

The glade has its own twilight. Visiting never skips the farm clock, changes your ship’s position or uses your day’s fishing allowance.

## First walk

Try **Learn to walk** on Grandma’s welcome page or **First walk** in **Menu → More → Settings**. Walk to the ball with the stick, tap the grass or choose **Walk to ball**. Pick it up, drag to look around or tap **Turn**, jump with the up arrow and roll the ball to your dog. Try the running boot too. On a keyboard use WASD or arrows, C to turn, Space to jump and E to use the big button.

This little yard follows your button positions, handedness and walking speed. There’s no timer. A check mark remembers your first game. Leave at any point without spending a seed, moving your farm clock or losing your place in the valley. The **Dig three beds** button is still there for a quick start.

## Choose your journal cards

After you dig three beds, open **Menu → More → Journal → Choose cards**. Pick one or two favourites, such as Fishing quests or the Treasure map. The star keeps that card there tomorrow, with progress from your actual game. Pick the same activity in the other spot to swap the cards, or choose **Surprise me** to get daily ideas again. Your next farm step always stays first.

Find the **Trail passport** and **Fishing quests** under Adventures, **Meet neighbours** under Friends & pets, or the full **Fish journal** under Collections. A favourite that’s temporarily unavailable waits for you to get back.

The farmer now reappears when leaving a close-up animal view for a walking activity, even if you keep the same outfit.

## Eight rare friends

After digging your first beds, try **Journal → Collections → Rare friends**. Tap a missing portrait for a clue and a way to reach its activity. Come back after meeting the silver fox, three rare barn families, a spotted pony, a miniature donkey, a black rabbit or a white peacock. The book reads your existing discoveries, including nursery portraits of animals that have moved away. Regular pets, horses and animals keep their homes.

Choose **Meadow picture** to pose in 3D with the friends you’ve found so far. Tap **Pose** for a wave, a jump or a little bow. All eight unlock the **Wild crown** in Outfit under Hat. Wearing it is optional. Your three saved outfits, host ribbons and prints still work.

## Save a catch or a barn reward

On a full device, a final reel, egg, squeeze or snip keeps your finished round on screen. Free up storage, then tap **Retry save**. The catch keeps its length, and the barn keeps your score. That button can award the result only once. If you see a newer save warning, keep the newer farm and reopen it through System. A failed cast also leaves the bait in your tackle box. Practice stays free.

## Finn’s Moon Pool

After meeting the star stag, go to **Journal → Adventures → Moon Pool**, or look under **Lost Valley**. Take the trail to Fern Falls. The Lantern koi appears after 6 pm. **Watch the sunset** offers a choice before changing the clock. Check **Bite forecast** for the best hour and weather at the pool. The fish always comes back, and your farm clock waits during play.

Tap **Cast** as the shadow crosses the gold ring. When the float bobs, choose **Hook**, then tap **Reel** on each calm stretch. There’s no race. Wait through a splash and try again. Use the same big button or press E. Gentle and reduced-motion play give extra time to aim. A careful cast and the forecast’s best hour can earn extra stars.

The koi swims free. Its first visit and best length appear in the **Trophy album** as a bonus record, with the day, stars and season. It leaves your regular fish collection, bait, daily limit, weekly cup and aquarium alone. Catch it once per evening. The first visit earns a keepsake and a little XP.

## Read together

In **System → Kids & controls**, turn on **Read together** or Kids mode. Tap a page title with a speaker to see short parts in large type. **Read to end** carries on through that page. **Slower** changes the pace. Step forward or back, stop at any time or return to the very same game page. The controls work with a keyboard too.

Speech uses an installed English voice on the device. When the voice supplies word timing, the current word lights up. If no local voice is ready, the large print and page buttons still work. Closing the reader or hiding the game stops playback.

On small phones, the Outfit mirror and clothing tabs stay together as you scroll. Tap a tab to start at the top of that set of choices.

### Story parade

After a Hall project or your first friendship story, open **Journal → Town life → Story parade**. Find each neighbour, reach two hearts and choose what happens in **Friend time**. At the town fountain, try paper colours with the big arrows and match a picture to your answer. All ten story endings have their own designs. Changing paper is free and keeps the story you chose.

Each finished light hangs in the Community Hall. With five lights and four finished projects, return after 6 pm or choose to wait. Invite Pip, Finn, Hazel, Rosie and Gus in any order, then gather at the fountain star. Wear a tiny copy of a friend’s light on your backpack. Revisit the parade to swap it or put it away. The parade is repeatable and does not use up a seasonal festival.

### Breakfast cart

After Poppy’s first breakfast, tap the little cart beside the hay bales in Sunny Barn, or open **Journal → My farm → Breakfast cart**. A herd meal fills the feeders. An animal with a low belly meter also needs a helping by hand. Choose **Roll the cart** and follow the star, walk or tap a friend. Offer food, brush and cuddle, including little ones. One animal can earn the usual half-heart once a day. Leaving halfway keeps the care you already gave.

For the best milk, try the cart before you fill the feeders and troughs. Use free supplies or, once it opens, the **Feed mixer**. Stars over friends show where a blend still has bonus produce waiting. A vet check stays a separate choice. When everyone is healthy, fed, watered and cuddled, **Ring the bell** once for the day. A bronze bell hangs on the cart after one day, silver after three, gold after seven. The days can be apart.

### The picnic tent

After the farm path, try **Journal → Town life → Open Farm**. Open the gates and visit all three stops. When Gus, Bea and Finn arrive, take their orders in **Picnic tent**. Help each guest choose icing, a pattern and a decoration. Tap a picture, press 1–3 or use **Show me** for a hint. Check the finished treat before you serve. Every order stays in the book, even across years. Replays are free.

The guests bring samples. Serve all three to add that season’s recipe to your farmhouse cookbook. In spring, make Bunny cakes with a carrot and an egg. In summer, freeze Kitten ice with a strawberry and milk. In autumn, bake Owl pie with pumpkin and flour. In winter, make Bear waffles with wheat and milk. Cooking at home uses the usual ingredients, pantry, meal bonuses and market prices.

### Taps for fishing and barn games

Under **System → Kids & controls → Play with taps**, turn on any combination. The fishing menu’s **Tap reeling** switch works here too. Tap once to reel and again before red. For **Tap milking**, tap Start, then Stop when the meter says **Tap now!**. For **Tap shearing**, tap a puff at each end of a straight line. Snip one puff by tapping it twice. Try three lines for three stars.

These choices save separately on each farm. Existing controls and scores stay the same until you opt in. Try them with Finn’s lesson or an animal’s **Practice** button. Opening System or rotating the screen cancels a squeeze or an unfinished line without scoring it.

### Where should we fish?

Open **Journal → Adventures → Fishing quests → Plan a fishing trip** or use **Fish journal**. Compare the river and lake with Pearl Pier, plus offshore grounds if you own a boat. Try **Now**, the later time or **Tomorrow**. Each card picks out a bite, counts different kinds you have yet to catch and points to unfinished fishing spots. Tap the picture to plan a catch or pin it. Open the forecast to check every spot, see your best lengths and visit the trophy album.

The planner uses the current rod, seasons, skies, catch order and sonar rules. It never casts or advances the clock. Travel uses the trail passport. Sail from the pier for offshore fishing. A hooked fish now asks before release. If a save fails, your line stays available to resume.

### Tending a plot and showing a giant

On a full farm, look for the heart and **Tend** in **Crop fields**. Walk to a troubled plant. **Tend one plot by hand** starts with that plot, and **Water with your can** gives that plot first drink. Early varieties show their shorter growing time.

Giant vegetables now enter the bag and county fair with the grade they had at picking, even if harvesting used enough nutrients to lower the soil grade. A failed save leaves the county cup available to claim again.

### When can I pick my carrots?

After digging, try **Journal → My farm → Harvest days**. See which home plots will ripen together. Tap **Wait a day** to see which picking dates would slip if you missed today’s care. **Care today** shows the earliest dates with healthy plants and daily watering. These buttons only change the preview.

Pick a day, then tap a crop. Turn it around or compare **Now** with **Ripe**. The action button walks you to the actual bed to water, weed, tend or pick. You can do a whole row with **Garden rounds** after the fence. Previewing uses no seeds, water or time.

### Battery mode on phones and tablets

Under **Display & saves**, choose **Battery**. The main valley draws up to 30 times per second during movement and eases down to 15 at rest. The 3D fishing scene also draws less often. Movement, touch response, the farm clock and the fishing meter still update each frame. Balanced and Detail keep their existing pace. If a display change can’t be saved, the previous setting stays on.

### Saved controls

If the device runs out of storage or another tab has a newer farm, **System** keeps your current difficulty, clock speed and steering choice. The **Manual** and **Auto** buttons also keep the current pass going until a change can be saved. Reopen a newer save in **Backups & transfer**.

### Sniff out a truffle

After feeding an adult pig, open its animal card and choose **Hunt for truffles**. The golden row is your first clue. A paw marks your dig. Follow the directions from the last paw and find the truffle in three digs for the bonus. Every finished trail earns goods unless you chose **Practice**.

If saving pauses after the winning dig, tap **Retry save**. You keep your score and the winning patch, including on older farms with the truffle already uncovered. Reopening a finished hunt cannot pay twice.

### One last check before sleep

If a fishing line or barn game is still out, **Paused games** at bedtime can take you back before 10 PM. Sleep resets unfinished games. **Collect before bed** appears if you finished but a save failed. Free storage, then collect the same catch or animal prize, even at the 10 PM bedtime screen. It won’t play an extra round or change your score.

### Hide and seek

After digging the first three beds, open **Journal → Friends & pets → Hide and seek**. Play with Biscuit, then try your adopted friends and Thimble when they come home. Look for a pair of ears, a shell or a wagging tail. Read the clue and choose **Hay**, **Flowers** or **Wagon**. Tap the scenery or the picture buttons, or press **1**, **2** or **3**. Walk close and tap **Look here**.

Each find saves separately. There’s no timer and no penalty for trying the wrong place. Find the same pet three times to bring it into your **Paw picture**. Return any time to see everyone you found or play again. Your walking buddy, care hearts and working dog stay the same.

### Grandma’s rare packets

In **Picture bag → Seeds**, look for a purple card with a **★ Rare** label. Tap one to see how many watered nights it needs, then choose **Find an empty plot**. You'll walk to a bed and choose what to plant there. When every plot is busy, **Check my crops** opens the garden instead. Pick a rare vegetable by hand to keep a special sample.

The garden and planting hints count these packets. The drill and greenhouse still use ordinary seeds. Sorting one pocket keeps the other pockets’ pictures in their places.

## Start small

New careers follow a nine-chapter **Farm path**. **Already playing?** Keep your current farm and choose **Menu → System → Start small → an empty farm → Start small**. You can also find the four farm slots in **Display & saves**. Existing farms keep their progress and access. Sandbox still starts with its full equipment and 50,000 coins.

Tap **Dig three beds** in Grandma’s letter. Your farmer walks to the grass and digs a free garden. Tap **Plant** beside a new bed. You can walk across future building sites until you build there. Buildings, field markers, gates and paths appear as you finish projects. Existing crops and buildings stay in place. Older farms keep their access and equipment. Unbuilt workshop and orchard sites stay grassy until you build or buy them.

Tap the green action at the top of **Menu** for help with your next job. Your farmer walks to the spot. Use **Nearby** to pick a bed or **Menu → Garden** to check every plot. Tap the clock for **My day**. Use **Explore** to travel. **Map** is also available indoors and **Places** opens after you fix the fence. **Gather** becomes **Build** when the workshop project opens. Explore, play with Biscuit and change your outfit whenever you like.

| Chapter | What to do | What opens |
| --- | --- | --- |
| First sprouts | Dig three beds, plant a carrot, water it and sleep at home. | Day-one trips after digging, then Grandma’s broken fence after sleep |
| Mend the fence | Fit the three rails beside the cottage. | A second row of beds, five seeds and Clover Seeds |
| First basket | Water each day. After three watered nights, pick a carrot and sell it at Harvest Market. | The barn project and neighbour stories |
| Raise Sunny Barn | Buy your first tools and bring 3 wood and 2 stone to the barn site and tap **Raise Sunny Barn**. | Six empty stalls and the livestock market |
| First eggs | Walk to Harvest Market, buy a hen for 35 coins, then feed her, fill the trough and find the eggs under the straw. | More breeds and the next field project |
| Cottage field | Harvest two kinds of crops. Tap **Add six beds** to walk to the meadow, then prepare the field for 45 coins. Earlier harvests count. | More land, the feed mixer and the workshop project |
| Your workshop | Take 6 wood and 4 stone to the building lot. | The workbench, mine, house rooms, cooking and orchard land |
| Put down roots | Buy West Orchard for 85 coins. Your apple sapling grows on its own. Pick fruit after four nights. Cutting a ripe tree also packs the fruit and earns this sticker. | The full pattern book, tractor showroom and windmill plans |
| Big wheels | Take 4 wood and 2 stone to the windmill site. Build the mill, then buy the Rowan tractor at Copper Tools for 180 coins. | Broad Acres and the full farm menu |

Tap **Farm path → Farm scrapbook** to see the stickers you’ve earned and the day you earned them. After Big wheels, find your scrapbook in **My day**. You can grow extra crops, take breaks or explore between chapters. There’s no deadline. Tap **Quiet mornings** to skip the daily checklist while keeping new chapter messages.

The rest of this guide describes the full farm. The usual career levels, equipment prices and difficulty settings still apply. New and returning farmers can choose Manual or Auto when working at Broad Acres.

## Grandma’s lost pinwheel

The wind scattered six paper blades the year Grandma started her farm. Dig your garden, then tap the clock → **Farm letters**, use **Farm path**, or tap the teal mailbox to the right of the cottage. The red flag means there’s an unfinished letter. A new envelope arrives each morning through day seven. You can leave mail for later, even across seasons. **Quiet mornings** still works.

- Start with a watered seed. Meet Pip and pet your puppy. Show Finn that you’ve caught a fish.
- Meet Hazel and visit Honey Meadow. Say hello to Rosie and pick up a shell at Shell Beach. Meet Gus and get your first axe and pickaxe.
- Open each letter again and pick one of two replies. Your friends write back. Talk with them that day or the next to hear what happened. Each answer chooses one blade colour. Earlier visits and catches count, even if you’ve sold the fish.
- On day seven or later, with all six replies and **First basket** complete, open Grandma’s last letter. Choose **Make the pinwheel**, match the six senders at the mailbox and tap **Put it up**. The finished pinwheel travels with the cottage and stays still with reduced motion.

The letters and pinwheel are free. Your usual tool purchases and farm goals still apply. Old and sandbox farms can play from **My day → Farm letters**. Town seed parcels and your nine farm chapters are separate.

## Explore on your first day

Dig your three beds, then open **Menu → Explore**. You can travel while your crops grow. Plant and water before bedtime so your first garden still gets a growing night.

- **Trails** gives you clues. Tap **Find Willow Bend** or **Find Town square** to start walking, or use the stick and find places yourself. Each of the 11 stops earns a stamp when you get there. Tap a stamp for a free ride back. The little map’s **Trails** tab shows open clues (?) and free rides (✓). Tap a pin or its name. **Home** works from your first trip, even without a stamp. For an ordinary walk use **Places**. On a guided walk, the circle fills as you approach. Tap the boot to run, or tap **Stop** or move the stick to leave the route. **Menu → System → Trail arrows** switches the route markers on or off.
- **Friends** shows where each neighbour is right now. Tap a name to follow them, even to a shop or cottage. Chat, follow their clue and tell them what you did for a trail pin and half a heart, up to five hearts. The five pin pictures are shortcuts to the clues. There’s no time limit. You keep what you find. Open **Outfit** to show or hide pins on your backpack. Each pin also opens a daily job at that neighbour’s farm. Tap an earned pin, choose **Help** and walk to the chore. Your neighbour provides the supplies. Each of the five farms rotates through four jobs. Your first crop sale opens the neighbours’ longer stories.
- **Fishing** tracks 12 quests in Finn’s logbook. Tap a quest for a trip to the water. One catch can help with several quests. Look under **More fishing quests** for longer challenges. After landing a fish, tap **Done → Fishing quests → Claim** for coins. Selling a catch keeps your record.

| Neighbour | Where to look | How to earn a pin |
| --- | --- | --- |
| Pip | Pine Hollow | Match three tracks. |
| Finn | Lily Lake | Land a fish at the woodland pier. |
| Hazel | Honey Meadow | Gather six golden drops and fill the jar. |
| Rosie | Shell Beach | Find a shell in the sand. |
| Gus | Fern Falls | Guide the frog to all three fireflies and back to the spring. |

**The first tool kit.** Go to **Explore → Copper Tools**. A new farmer starts with 15 coins. Buy an axe for 5 and a pickaxe for 7. Both stay in your bag and equip themselves when you gather. Check **My bag → Materials** for wood and stone. The counter works even if Gus is out. Try **Gus’s tool challenge** for 4 coins once, or sell fish and shells at Harvest Market. Only selling a crop counts for **First basket**. Farms saved before this update keep both basic tools and any upgrades they already earned.

**Trail boots.** Earn five trail stamps and buy your axe and pickaxe to see Trail boots at Copper Tools early. They cost 35 coins. Tap the boot while walking or hold Shift to run faster. Jump higher with the yellow arrow. The usual shop unlock after your first orchard fruit still works.

**Make a farm sign.** Meet Gus, mend Grandma’s fence and buy both tools. Open **Farm path → Make a farm sign** or talk to Gus. Bring 1 wood and 1 stone to the fence for this optional project. Choose two words, a picture and a colour. Preview everything for free. Only **Put up my sign** uses supplies. Tap the finished sign to rename or repaint it at no cost. The name appears on the map and in **Farm slots** and **Backups & transfer**. Older and sandbox farms can also start at Copper Tools.

**Your first catch.** The Willow rod is free. At Willow Bend, tap **Lily Cove**, **Deep Water** or **The Reeds**. Cast in green, tap **Hook** at the bite, then hold to reel and let go before the bar turns red. The starting rod allows four catches a day across all waters. For the sunset quest, cast from 6 pm. **Bite forecast** shows local conditions. You can resume a line after reloading on the same farm day.

**Finn’s fishing lesson.** Practise at Willow Bend, Lily Lake or Pearl Pier. The arrow waits on the tick. Cast, tap Hook when the fish bites, then hold to reel. Let go when Finn asks and watch the line cool. Practice fish swim away. Lessons cost no bait, take no daily catch and award no XP, records or quest progress. Finish or release a saved line first. For one-handed play, switch **Tap reeling** on at the water. Tap once to reel, then again to stop. This choice stays with the farm.

**Rods from the logbook.** Claim six fishing quests to unlock the Maple rod at Copper Tools (65 coins, five catches per day). After all twelve, upgrade from Maple to the Star rod (145 coins, six catches per day). The usual route through the first orchard harvest still works. Each upgrade keeps today’s catches on the counter.

**New prints.** Meet all five neighbours for **Best buds** and discover all 11 stops for **Trail blazer**. Claim six fishing quests for **Bobber dots** and all twelve for **Marlin club**. Tap **Collect** on the matching tab. Try earned prints right away under **Outfit → Patterns**. On a full farm, find the travel book in **Menu → Explore → Trail book** or through **Fishing quests** at the water.

**Pip’s wildlife walks.** Say hello to Pip, then open **Explore → Friends → Pip’s wildlife walks**. Follow a clue to the landmark to unlock a free ride. Tap **Look closer** to walk to the lookout. Tap the picture to turn the animal and choose its name. You can try again or record a sighting by tapping an animal outdoors. Tap any ticked species in **Wildlife journal** to see its field card. The first sighting of each species earns 5 XP. Previous sightings count. Collect **Bear hugs** for three species and **Night owl** for all ten.

**Pennybrook picnic.** Earn all five pins and look in **Explore → Friends** for Pip’s invitation. Find the baskets at the Woodland shelter and West Cove in either order. Solve three picture clues at each stop. They use their own supplies and remember every correct choice. Then head to the Garden pavilion and take a photo with all five neighbours. Wave, cheer or jump. Include your puppy if it’s following you. Choose **Keep picture** to save the postcard in **Farm scrapbook**, where you can download a copy. A retake won’t replace anything until you tap **Replace picture**.

**Village calendar.** After digging, open **Explore → Friends → Village calendar** for the next birthdays. Check **My day** for an invitation on the day. Visit a friend on their birthday for seeds and a heart, up to five hearts. After Poppy’s breakfast, neighbours also have seasonal requests. On the seventh day of a season, follow the invitation to the fountain. Match four lantern pictures from left to right. **Show me again** restarts the sequence for free. Win 25 coins and a ribbon once per festival day.

## Cloudbell Ridge

Walk to **Fern Falls** and choose **Cloudbell Ridge → Start hike**. You can go as soon as you dig the first three garden beds. For a ride back to the falls, choose the ridge in **Explore → Trails**.

- Tap the ground, drag to steer or use the arrow keys. Tap the star or **Walk to** for a guided walk. **Stop** lets you explore again.
- Lift the three planks beside the stumps. At the crossing, fit them, tap the pegs and tie the rails. The ranger supplies everything.
- Cross the bridge and call Pipkin, Mallow and Fig. Bring all three baby goats to the red roof and ring the bell. Tap **My prize → Cloud kids** to try on your new shirt print.
- Each find, repair and goat saves separately. Closing the hike returns you to Fern Falls. Your farm clock waits, and the hike doesn’t change your crops, chores or the 11 stamps for Grandma’s quilt.

## Sky watch

Look up after dark to see the moon change shape through the 28-day farm year. On a sunny morning after rain, look away from the sun for a rainbow. On clear winter nights, watch the northern lights over the hills and in the water. Battery mode skips the extra colour effects. Reduced motion keeps the lights still.

After the goat rescue, choose **Sky watch** at the lookout or tap the farm clock. **Look around** turns the telescope. Drag the view or tap the arrows. The morning and night previews use the ranger’s clear sky, even when it’s rainy on the farm.

Each season adds two imaginary star pictures. Connect the stars in number order and name the picture for a story. **Hint** points to the next star. Every step saves. Started pictures stay open after the season changes and missed ones return next year. All eight earn the **Stargazer** clothing print and a gold star above the lookout bell.

## Valley Railway

Finish Big wheels, then open the clock, **Copper Tools** or **Farm career → Valley Railway**. Older full farms and Sandbox can start right away. Gus can help build one part per farm day. Tap **Preview in 3D** and **View** to look around. Only **Review → Build now** spends supplies.

| Project | Supplies |
| --- | --- |
| Four platforms | 4 wood, 2 stone, 55 coins |
| Tracks and trestles | 3 wood, 3 stone, 45 coins |
| Steam engine and wagon | 90 coins |

Choose **Drive the train** and tap **Go**. Change the view as you cross the water. Brake in the last six metres for a star, or the train will stop for you. An early stop is fine. Tap **Go** again. **Skip** and reduced motion take you to the platform right away.

Help Finn, Hazel, Rosie and Gus by matching each clue to a parcel. Your bag stays untouched. You can leave and pick up at your last delivery. Finish one loop to earn **Little engines** for your outfit. Finish a loop in each of the four seasons to turn your engine gold. Use the depot to switch colours for free.

## Grandma’s visit

Put up the pinwheel and complete one Valley Railway delivery loop. Tap **Grandma’s visit** at the depot, on the seventh farm letter or in your Farm scrapbook. **Bring Grandma home** takes you to the cottage and starts a special train ride. You can skip the ride. Your parcel route stays where you left it.

Choose **Walk home together**. Tell Grandma about your garden, puppy or fishing trip. She remembers what you wrote! Try **Pose** for another picture or **Stories** for a different chat. **Photo → Keep photo** saves one family postcard and gives you the **Home colours** print. Your six letters decide its colours. Invite her again in another season or after changing the cottage. The earlier picture stays until you choose **Replace photo**.

## Grandma’s memory quilt

After your first crop sale, look in **Farm path → Farm scrapbook → Grandma’s quilt**. Your farm earns five patches as you sell the first crop, finish Poppy’s breakfast, build the workshop, pick orchard fruit and finish Big wheels. For the other four, make your farm sign, earn all five neighbour pins, claim three fishing quests and collect the 11 trail stamps. Tap a lock to find its task or a finished patch for a memory. Older farms without chapters and sandbox farms can join in from **Farm career**, with the five farm patches ready.

At nine patches, tap **Sew at home**. Turn the squares to join one gold thread from the heart to the cottage through every patch. Tap **Help me sew** for one turn at a time. There’s no clock and you can come back later. **Finish my quilt** puts your blanket on the farmhouse bed and opens Grandma’s letter. Revisit it in **My day → Farm scrapbook** or **Farm career** to save a picture with your farm’s name. You can keep playing, sleep normally and use every farm feature even if you skip the quilt.

## The pattern book

**Pictures with your pup.** On the Postcard trail, put on the requested print and walk to the scene. Tap **Include puppy** before you keep the picture. Your pup must be following you. Once you’ve earned a postcard, choose **Take another picture → Use my outfit** to pose in a different print or a plain shirt. The first picture stays safe until you tap **Replace picture**.

Open a saved postcard or Ribbon rides picture and tap **Download postcard** for a framed PNG with the scene and game date. The picture comes from the game and stays on your device. No camera or account needed.

Tap **Menu → Outfit → Patterns**. **Picnic check** and **Sailor stripe** are free. Try either on, turn around to see the matching satchel and tap **Wear this print**. To go back to solid colours, choose **Plain cloth → Remove print**. The print fits every garment, so you can change clothes without buying it again.

Try **Prev** and **Next** to compare prints on your farmer. The mirror keeps your turn and zoom as you browse. Browsing costs nothing and leaves your outfit alone. The top **Back** arrow returns to the swatch you just viewed. You can also use it to leave a quest, postcard or photo pose without starting over at the farm menu.

**Shop** opens Hazel’s cloth counter from anywhere. You can also find it at Clover Seeds. Preview Daisy patch (6 coins), Cherry pie (12), Honey flight (18) or Starry night (28). Only **Buy print** spends coins. Purchased patterns stay in **My prints** even when you take them off.

Tap the hanging cloth in the right window of Clover Seeds to try this season's special. Clover bunnies in spring, Melon slices in summer, Maple fox in autumn and Snow crystals in winter each cost **8 coins** in their season and **16 coins** otherwise. No print disappears when the season ends.

There are 46 wearable prints. Two are free, eight are for sale, six come from lost spools, six from the Sewing Circle, five from the Postcard trail, four from Ribbon rides, three from the Fetch trail, four from exploring, meeting neighbours and fishing, and two from wildlife walks. Collect four more on Cloudbell Ridge, in Sky watch, on the Ribbon shelf and on the Valley Railway. Grandma brings one more when she visits. Share recipes with the Supper club for Tiny chefs.

### Fetch trail

Tap your puppy → **Fetch trail** or use **Outfit → Patterns → Quests → Fetch trail**. Choose a place. If your dog is waiting at home, tap **Follow me**. Walk there together, tap **Throw the ball** and stand still while your pup brings it back.

| Stop | Matching print and bandana |
| --- | --- |
| Garden gate | Lucky bones |
| Willow Bend | Dragonflies |
| Shell Beach | Beach balls |

Play in any order, even on the same day. A regular game of outdoor fetch at a stop counts too when your pup is following you. Try a print on your farmer, tie it on your dog or take the bandana off. Win all three for **Match my outfit**. Your pup’s bandana will follow any print or plain shirt colour you wear. Replaying fetch keeps the usual daily friendship limit.

### Find the lost spools

Look for six big wooden spools at Willow Bend, Pennybrook Square, Pine Hollow, Fern Falls, Honey Meadow and Shell Beach. Tap one in the world or use **Patterns → Find** to walk to a clue. **Explore the valley → Lost spools** opens the same trail. Solve each riddle for a new print. Retries are free, and you can leave and come back. Check **Find** for each discovery date and **My prints** to wear your rewards.

### Sewing Circle

Open **Patterns → Quests** or **Neighbours → Quests → Sewing Circle**. Start any of the five letters, or all at once. Tap the activity to go there. **Wear** changes just the piece your friend asks for, free of charge. Once both steps are ticked, tap **Find**, talk to that neighbour and open their letter to **Show** your outfit. You keep your items. There’s no deadline, no heart requirement and no change to the original 15 friendship quests.

| Neighbour | Activity | Wear | Print |
| --- | --- | --- | --- |
| Pip | Pet your puppy, including earlier today | Beret | Muddy paws |
| Finn | Catch a new fish | Raincoat | Breezy sails |
| Hazel | Harvest two plots after accepting | Smock | New shoots |
| Rosie | Cook one meal after accepting | Picnic check | Pie day |
| Gus | Solve two lost spools, including past finds | Trail hat | Clockwork |

Finish all five to earn **Valley quilt**. The pattern book remembers your prizes and the day you earned each one.

### Postcard trail

Open **Outfit → Patterns → Quests → Postcard trail**. Choose any picture, wear the matching print, then walk to the view. If you're missing the print, **Find** takes you to a free spool riddle. Tap the postcard title after solving it to return to your quest.

| Postcard | Wear | Picture spot | Prize |
| --- | --- | --- | --- |
| Garden picnic | Picnic check (free) | Garden plots | Berry basket |
| Fins and friends | Silver fins (Willow Bend) | Lily Lake | Lily leapers |
| Into the mist | Evergreen (Pine Hollow) | Fern Falls | Jewel wings |
| Out to sea | Pearl tide (Shell Beach) | Pearl Pier | Orca splash |

Choose **Wave**, **Jump** or **Cheer** and tap **Keep picture**. All four earn the **Northern lights** print. Come back to the same list to see your pictures. **Take another picture** keeps the original until you tap **Replace picture**. The game draws each picture from your 3D farm, with no device camera or uploads. The four compressed pictures together use at most 96,000 characters in your farm save and are included in backups.

## Garden rounds

After mending the fence, open **Garden → Garden rounds**. On a full farm use **Farm → Crop fields → Garden rounds**. You can also use the watering can menu.

- **Plant beds** shows your seeds and suggests beds with good soil or a rotation bonus. Check the expected grade, soil after harvest and earliest picking day with daily watering. Choose your beds before using any seeds.
- **Water beds** shows the number of trips to the river. Your farmer refills the can when it runs out.
- **Pick beds** previews the basket, including any meal bonuses you’ll use. Rounds skip crops with weeds or stress. Use **Help a crop** to take care of those yourself.

Tap a bed to include or skip it. **One stop** does one job, which can be a refill. **Auto** walks the route, one bed at a time. Steer, tap **Stop** or open the menu to pause. Choose **Continue round** the same farm day to check what’s left, even after reloading. Completed work stays done. Starting another round replaces your route. The next morning clears it.

## Compare seeds before planting

**Your first garden.** Before finishing Poppy’s breakfast, tap an empty bed and choose **See it grow**, or tap a watered plant and choose **See growth**. Turn the 3D crop and tap a date to preview it. The watering can means water by hand, rain gives a free drink and the ripe crop marks your earliest picking day. Wet days help a plant grow when you sleep. After mending the fence, **Clover Seeds → Seed preview** lets you compare carrots, tomatoes and corn before buying. Browsing is free. After breakfast, **Compare seeds** adds soil, rotation and yield.

Try **Yield**, **Speed** or **Soil** to sort your choices. Soil compares nutrients left after harvesting, using the lowest score on a field. Tap a seed to see a miniature plot. Turn the plant and step through its growth with the arrows. The last night shows what’s ready to pick, even for early varieties.

Open **Crop guide** to preview all 21 crops, including seeds you don’t own. On a planted plot, choose **See growth** to start at the stage marked **Now**. Browsing uses no seeds, water or coins.

Tap an empty garden plot and choose **Compare seeds**. Tap a crop to see how much you could pick, the earliest harvest date and how soil nutrients change when you plant and pick. Try a different plant family to build up the soil. A rotation bonus and Gold quality each add one crop. Dates assume you water every day and include the shorter growing time of early varieties.

In **Broad Acres**, plow a strip and choose **Seed drill → Compare seeds**. See how many plots you can plant with the next load and whether you need to refill or get more seeds. A harvest range means your route matters when you only have enough for part of the field.

Browsing uses no seeds. Tap **Plant** in the garden or **Load** at the drill when ready. You can also pick a seed directly from the original menu.

### Find an easier watering day

From a seed preview, choose **Watering plan**. Tap a date to see which mornings bring rain, which plots get irrigation and when to water by hand. The plan compares seven planting dates and suggests the earliest one with the fewest hand-watering days. It assumes healthy crops and unchanged equipment, pump settings and orchard use. Check the pump if a field might run short.

You can also choose a crop in **Planting calendar** or open **Field map → a field → Crop planner**. The planner estimates a full planting using current soil quality, rotation and variety bonuses. Choose **Use** to review a different planting date before scheduling a job. Browsing never orders seeds or starts a machine.

The calendar, seed shop, guide and harvest contracts now account for early varieties. Existing plants keep the growing time they had at planting. Contract deadlines stay the same.

## Bite forecast and trophy album

Tap a fish in **Bite forecast** to check its next bite. For a fish that swims in several places, choose **Any spot** or a particular spot, then tap **Pin**. Follow the pin from **My day** or **Angling club**. Pick Willow Bend or Lily Lake for the same freshwater spots. You still need to visit a fishing spot to cast.

In **Trophy album**, tap a portrait to see a ruler for that species. Compare your best lengths, see how many centimetres to aim for next and check which spots still need a record. A dash means there is no known measurement at that spot. Your old personal best still counts.

Choose a portrait in **Fish journal** or **Trophy album**, then **Find this fish → Pin this fish**. Look in **Bite forecast** or **Angling club** for its next spot, weather and hours. The planner checks through the same date next year. It can suggest gear, explain why Starfin gets the next bite or tell you when to cast outside green to avoid a legend. Recheck after landing a fish. Pinning is free and never casts a line.

Try beating your own Rainbow trout, Sunfish or Starfin length at each fishing spot. Their portraits show **Spot bests** separately from the overall record. A known older catch location still counts. Older lengths without a location remain in the album without guessing where they came from.

At Willow Bend, Lily Lake, Pearl Pier or an offshore fishing ground, tap **Bite forecast**. Compare the current bite, an evening time and tomorrow at 7 AM. Gold hints show the next legendary fish and its hours. Cast in green during that window. The fish finder reveals the regular offshore lineup. Forecasts use your current rod and catch history, so check again after landing a fish.

Tap **Now** and choose **Cast at** a spot to play. A saved line or a full daily catch limit keeps new casts locked. You can also plan from **Menu → Farm → Harvest & Waters → Angling club**.

Open **Trophy album** from the forecast or club. Filter by freshwater or ocean, tap a fish and use the arrows to browse your records. New personal bests remember the spot, day, time, weather and stars. Older records keep their original lengths. **Cup** lists the last twelve weekly results.

### A picture above the clock

Once you have a measured catch, try **Explore → Fishing → Fish frames** on land or **Frame this catch** on a measured portrait in **Fish journal** or **Trophy album**. Tap the arrows to choose a fish and try any border. The Oak frame is free. Choose **Walk home to hang it**, then **Hang my picture** in your kitchen. You can replace it or take it down by tapping the picture above the clock. It always shows your best length for that species, even after selling or donating the fish.

Meet each neighbour and complete their fishing challenge in either order. Tap a border marked **?** to visit that friend or walk to the water. Old measurements still count where the record shows the relevant spot or stars.

| Frame | Neighbour | Catch |
| --- | --- | --- |
| Fern | Pip | Fish at The Reeds |
| Waves | Finn | Land a fish at Lily Lake |
| Bloom | Hazel | Fish at Lily Cove |
| Shell | Rosie | Land a fish at Pearl Pier |
| Stars | Gus | Land a three-star catch |

## Open farm ribbons

Ticket prices, opening the gates, admissions, maze turns and tour gifts now check the save before moving on. If storage fills up on the grounds, free some space and tap **Retry save**. Auto stops so you can start it again when ready. If a newer save is open elsewhere, return to **Backups & transfer** to reopen that farm.

Open **Menu → Farm → Harvest & Waters** and choose **Blossom days**, **Berry days**, **Harvest days** or **Snow days**. Pick an admission price before opening the gates. The preview shows how many visitors to expect and how much you can earn if everyone arrives.

Follow the gold markers, tap **Go here** or use **Auto**. Finish all three stops for the usual crop gift. Tap **Guide guests** on the grounds or **Guide visitors** in the gate book. Match each visitor’s clue to a stop. Mistakes are free and you can finish later that game day. Help all three to earn the season’s ribbon and 10 XP the first time. All four ribbons stay in the gate book across years.

You can also choose **Walk with Gus**, **Walk with Bea** or **Walk with Finn** when that guest asks for help. The guest with the yellow ring follows you. Walk to the gold marker and tap **Show stop**, tap **Go here** or use **Auto**. You can mix walks and clue answers. Each guest counts once. If you leave a walk early, return to the guide book to try again that day.

After the tour, choose **Flower cart** in spring or **Ride again** in the other seasons. Invite a visitor for a loop around the tulips, a summer farm tour, an autumn hayride or a winter sleigh ride. Look for people you helped near their stops. Extra rides do not repeat the tour reward.

Tap **Wear** on a ribbon in the gate book or **Menu → Outfit**. See it on your hat, or tap **Take off** to put it away. You keep every award and its original date, including ribbons from older saves.

### Wreath workshop

Earn a visitor ribbon and open **Wreath workshop** at the gates. Earlier ribbons work too, even out of season. Help Gus, Bea and Finn match the left side of a wreath. Pick one decoration at a time for the gold circle on the right. The game remembers each pair, so you can finish later.

Choose a bow, tap **Keep** and **Hang up**. Tap the finished wreath around your round attic window to switch designs or take it down. Use **Remix** to choose all four pairs yourself. Your first design stays until you tap **Replace**. Finish one wreath for each season and tap **Hang porch lights**. The workshop is free and keeps your visitor ribbons.

### Ribbon rides

Earn the season’s ribbon, or use one from an earlier year. After today’s three stops, tap **Flower cart** or **Ride again** and invite Gus, Bea or Finn. Ride the whole loop. Tap **Photo → Keep photo** to save a picture together and unlock a clothing print. Each first picture unlocks one print. Extra laps do not repeat the tour gift or the ribbon XP.

| Season | Ride | Print |
| --- | --- | --- |
| Spring | Flower cart | Tulip parade |
| Summer | Farm tour | Jam jars |
| Autumn | Hayride | Pumpkin patch |
| Winter | Sleigh ride | Sleigh bells |

See **Ribbon rides** at the gates or in **Outfit → Patterns → Quests**. Try your prize on, or take another ride with a different guest. **Replace photo** changes just that season’s picture. Back leaves the previous one alone. All four pictures come from the game and stay in the farm save.

## Barn buddies

After building Sunny Barn, visit Poppy and tap **Barn buddies**. Later, try it from an animal’s page or **Care check**. Babies can play too.

1. Watch your friend. Roll a ball for a playful animal, sit still with a shy one, try soft pats for a gentle one or open a basket for a curious nose.
2. Choose a snack using the clue. Each animal remembers a favourite, and babies can share a parent’s taste. These are play treats. They cost nothing and leave breakfast, crops, water and chores alone.
3. Choose **Call left** or **Call right**. Practise on three different days to teach this friend your call. A trained animal looks up as you approach its stall and comes closer in the pasture. Let sleeping, eating and drinking animals finish first. Little ones still follow a parent.

A visit and the quick personality activity share the same daily half-heart, up to five hearts. You can retry or replay at any time, with no penalty. Reduced motion shows each step as a still pose.

Feed, water and milk from a barn meal now save together. A failed save leaves the ingredients and the milk where they were. When the pump can’t save on the third stroke, try that stroke again after freeing space.

## Show day

Choose **Animal health → Breed championships** and tap an adult. Trained friends also have **Show day** in **Care check** once the feed mixer opens. You can see the score before you use an entry. If it’s close, choose **Care before the show**, help your animal, then come back for a fresh score.

**Walk the parade** is free. Lead your animal through the flower or snow gate, try a trick, then pose together. You can replay and take a picture even after entering. Tap **Photo → Download postcard** to keep a copy on your device.

**Review entry** works with or without the parade. You get one entry per breed each season. The same care scores decide the winner. Beat the rival for 90 coins. New winners wear a blue rosette in the barn and pasture. Tap **Take off ribbon** or **Wear ribbon** on the animal’s show page. Past ribbons still count on the **Ribbon shelf**. Win with all seven breeds to collect the **Show stars** print. The livestock centre’s separate blue ribbon for breeding keeps its usual rules.

## Sunny Barn breakfast

Tap the **blue hand pump** beside the middle stall three times. Watch the basin fill and check the water in all three stalls. The last stroke waters the whole herd. You can still use **Fill water troughs** in Care. With the automatic parlour, finishing breakfast and water starts milking from either the herd book or an animal’s page.

Tap the green mixer and try **Breakfast match**. Read the clue, pick a crop and see what it helps your animals produce. You can play all four rounds for free, even before buying a mixer or owning every animal. Practice uses no crops. With a mixer, choose **Preview** after a match to check the ingredients and serve the real blend.

Tap a **stall sign** in Sunny Barn or open **My herd → Care → Care rounds**. A yellow exclamation mark means someone in the stall needs attention. A green check means everyone there is healthy, fed, watered and cuddled today. Babies count too. You can finish a round in the pasture or after reloading your save.

Choose a friend to see what they need. **Cuddle** counts as that animal’s daily pet or brush. **Next** leads to another friend, starting with anyone who needs extra help. For adults, check the amount and quality of their produce before playing the usual chore. If you own the automatic parlour, cuddle your dairy animals before you finish feeding and watering them.

Tap an animal in its stall or pasture and choose **Care check**. Follow the hint to hand-feed, wash or treat that friend. Hand-feeding tops up one animal’s fullness. Use **Feed & water** for free hay and water for everyone.

Try **Care check → Feed together**. Drag the hay or grain to the ring by your friend’s mouth, tap the food, or press **Offer food**. Watch your friend nibble or peck. One free helping fills that animal’s belly. Use **Quick feed** for the same result in one tap. The herd still needs its shared feeders and water. Replaying is just for fun. You can leave before feeding to cancel.

**My day** points out a hungry, dirty or unwell animal even after all the produce is collected. Tap the name to help. **Breakfast time** means the herd feeders need filling. **Hungry** means that friend’s own fullness is low.

Try **Care check → Brush together** for a close-up of your animal. Tap each numbered circle, slide a finger over it or use the big **Brush** button. Three strokes wash away the foam and count as today’s cuddle. This works for little ones too. Leave early to cancel, or play again for fun. You can only earn the daily half-heart once. Reduced motion keeps the animal still. The quick wash and cuddle buttons remain available.

Open **Feed mixer** from a friend’s checkup to see their matching blend first if they can still earn a bonus. The preview warns you if the recipe will use a Silver or Gold crop. Regular crops work just as well. Tap **Back to recipes** to keep your ingredients.

Tap the green mixer inside Sunny Barn or open **My herd → Care → Feed mixer**. Preview a recipe, pick **Hay** or **Silage**, then tap **Mix & serve**. Only the last tap spends ingredients. The mixer costs 120 coins. Each blend uses one base plus one crop and feeds and waters the herd. Wheat boosts milk, corn boosts eggs, soybeans boost wool and tomatoes boost truffles. Each matching adult with an unfinished chore gets one extra item. The automatic parlour can collect milk right away. Mix once per day.

For hands-on mixing, choose a base and tap **Mix by hand**. Add the base and the crop, then make a circle around the red handle or tap **Stir** three times. Choose **Review** to check the ingredients. Only **Mix & serve** uses stock. You can still mix directly from the recipe.

When the troughs are full, a meadow hay bale, a neighbour filling the feeders or a new Grand Barn can start your automatic milking parlour too. A hand-milking game already in progress stays yours to finish.

## Brookside pond garden

Open **Menu → Farm → Harvest & Waters → Fish farm** after the first two Brookside jobs. Stock eggs and buy or mill feed in Supplies. Tap the pond water or **Feed fish** to toss a ration. One ration covers the whole pond. Feeding by hand adds an extra nutrient overnight. Automatic feeding remains on unless you switch to hand feeding in Supplies. Eggs stay near the bank until they hatch.

After levelling Brookside, build the aquaponic greenhouse and tap **Greenhouse** to choose carrots, radishes, tomatoes, strawberries or cabbage. The nutrient meter previews tomorrow’s harvest. Spare nutrients carry over and crops go to your bag each morning. Carrots remain the default for existing greenhouses.

## Three-day water forecast

Open **Water supply → 3-day water forecast** after building storage or installing drip lines. Compare the river, spring pond or no pump. Tap **Use river pump**, **Use pond pump** or **Turn pump off** to apply the change. The forecast includes rain, drought, the orchard and open field pipes. **My day** shows a shortcut only when something will run short tomorrow. The forecast assumes your fields and valves stay as they are.

## Willow Bistro lunches

In **Fish farm → Willow Bistro**, check today’s lunch and tomorrow’s menu. Match the fish and tap the vegetable twice, then tap **Deliver lunch**. You need one regular adult pond fish and two regular crops from the garden, fields or greenhouse. Gold fish and graded crops stay yours. You can leave before delivery without spending ingredients. Lunch earns coins, two delivery reputation points and a new pennant beside the pond for each of the four recipes. A fish-only Bistro sale uses the same daily order. The Market stays open.

## Harvest & Waters

Open **Menu → Farm → Harvest & Waters** at home, or **Farm map → Manage** in the Farmstead. Return to the original management tools through **Farm hub**. No extra controls stay on screen while you explore.

- **Brookside works** costs 90 coins for the land. Use the loan machines to clear rocks and stumps, dig a pond, haul soil, grade a pad, drain the pasture, gravel the road and finish the bridge. Steer with the stick or arrow keys. Tap a destination, press the activity button or use Auto. Back keeps every finished stop. Resume a job beside the last stop. Follow the short gold trail to your next task, or tap **Go here**. Leaving the browser stops automatic driving until you resume.
- **Water supply** connects the existing reservoir, field pipes and sprinklers to an automatic pump. Choose river or spring pond, collect roof runoff and add drip lines in South Orchard. A pond keeps 20 units for fish. Drought stops river pumping.
- **Fish farm** opens after the pond dig. Stock eggs, feed for three nights, breed two adults of one species for a chance at gold, sell to the market or fill the bistro special. Add an aerator, biofilter and a greenhouse on the level pad.
- **Livestock centre** adds a parlour, poultry house, shearing shed, mixer drive, auto feeder and chilled tanker schedule. Feed and water adults with six bond to enter the show ring. A champion parent passes a production bonus to its offspring.
- **Seasonal visits** open once a day. Set a ticket price before opening. Neighbours visit the displays and pay at the gate. Visit all three stops for a gift.
- **Copper Tools** has an outdoor lot, test circuit, model comparisons, used machines, bidding, restoration and customization. Try a tractor for free. On field jobs, watch the cab mirrors, folding wings, hydraulics, crop movement and cut straw. Rain washes away tracks. Use the wash station for mud.
- **Angling club** is also available through **Tackle & weekly cup** at fishing spots. Equip gear, buy worms, make corn and wheat dough or fit a spinner. Find active species offshore with sonar. Fish through the ice in winter. Cast in green, hook the bite and release before the line goes red. The catch picture stays on the results screen. The trophy album stores personal bests and the last twelve competition results. Enter each seven-day cup before casting. Species-relative size and stars count toward the prize at the next season change.
- Switch between 3D and illustrated fishing at the club. Difficulty, graphics, reduced motion and the existing save slots are preserved.

## Harvest Hills

- On the Farmstead, choose **Menu → Farm map**. From home use **Menu → Farm → Farm map**. Switch between growth, soil and jobs. Tap a field or choose its large matching row below. The dots show animals, the player and machine crews, and a red square marks the tractor. The field list and job board still work.
- Drive with the stick, release to brake, and use **Cab** to steer relative to the machine. Heavy tractors need more room. Rain makes undrained soil slick. Choose **Menu → Machine controls → Engage lock** for temporary traction. Low beams come on after dark or in rain until manually overridden.
- Walk into the garage. Tap a workbench for service, wider tyres or automatic lights. With a tractor parked, tap an implement and choose **Attach** to watch the hookup. Reduced motion skips the animation. Manual field hookups and automatic passes are still available.
- Use **Farm map → Manage → Farm hub → Shape land** to buy South Plains parcels and draw fields. **Join as A** combines sections on that parcel without removing crops. Fences mark letter boundaries and never block a wide implement. Choose **Apply** to commit. Matching letters can be worked together across parcels.
- Under **Animals**, select an animal and its personality for favourite activities, parentage and inherited traits. Use **Nursery** for breeding. The livestock auction includes a temperament preview.
- Under **Orchard**, buy a three-row block for apple, pear, peach, plum, cherry, orange or grape crops. Rows mature in three nights. Prune for a larger harvest and pick once per fruiting season. Drive the orchard tractor through a ripe row manually or choose Auto drive. Produce goes into the same storage as other fruit and grapes.
- Open **Legacy** to check asset value, claim long-term badges and compete for one regional award each season. Three different titles earn a championship trophy. Progress is saved on this device with your farm.

## Home meadow and Sunny Barn

- The home lawn is open for walking and decorating. Use **Menu → Build → Design farm** to place your own paths or furniture.
- Find the herd in **Sunny Barn** or visit the pastures in **Broad Acres**. Choose your cow, sheep or hen in **My animals** to walk to their stall from the valley.
- Look up for owls and robins in mature trees. Tap a perched bird to record it. If a tree is cut down, the bird can settle on another nearby mature tree. Watch for wild ducks swimming on the river and lake.
- The roads are clear of background traffic. You can still drive your own machinery and arrange deliveries.

## Connected valley maps

Walk east over the river bridge to reach Pennybrook Town. You can see the clock tower from the farm and the barn on your way home. Keep steering or let a map route take you across. The local map changes at the crest of the bridge without stopping you.

- Walk between the shops and follow the East Farms sign to Oak Forge. The north gate leads to Clover Hill and Sunseed. The south gate leads to Minnow Pond and Berrybank.
- Explore the garden pavilion behind the shops, the woodland shelter west of Bramble Wood and the sandy cove west of Shell Beach. There are thirteen shells to find each day.
- Tap the mini-map to see the local area. Pick **Valley** for the full map. Tap a pin, a place in the list or an open path to travel.
- Walk north on the wheel tracks immediately to the right of Sunny Barn. Tap the **Fields** sign to follow the lane automatically or keep steering as you cross.

Outdoor district roots share world coordinates. Terrain tiles, roads and scenery are attached ahead of the player and retired beyond the fog. A single clock, walker and save stay active across the valley. Broad Acres keeps its own camera and a small, throttled view through its gate. Interiors and sea voyages retain their own entrance actions.

## Farm hub

Open **Field map → Farm office → Farm hub** in Broad Acres. The new tools stay inside these menus. In a full-screen activity, tap the score to pause and change difficulty, or × to leave. The clock and crew pause while an activity or menu is open.

- **Shape land** lets you buy land in South Plains. Tap or drag across squares to draw A, B or C, build roads or leave turning space. Each crop square holds three plots. Review the price and tap **Apply**. Collect crops and straw before removing a field. **Work across fields** joins matching letters for a crew job. You can also drive on just one letter in a chosen parcel.
- **Machine crew** pays a driver once per job. The crew brings its own machine and uses loose seeds. Hire a combine operator and add a cart driver to bring grain to the silos. Overflow goes to your bag. Return to play to let the crews work. Sleep ends shifts and keeps all completed work.
- **Seed shed** stores bulk seeds. Load a drill by hand or use automatic filling. A mobile tender follows the drill. Trade crops for seeds or breed early and prolific varieties for future plantings.
- **Grain yard** tests grain in your trailer, tank or bag. Build a drying tower, dry a batch overnight and unload to a silo for a premium. A conveyor automates delivery. Any grain that does not fit stays in the dryer. Fold the combine for transport to see the header on its cart.
- **Scout fields** shows nutrients, water, recent yields and muddy wheel ruts. Drive on drained ground, wait for ruts to fade, loosen them here or plow. Fly a survey by dragging over the field or tapping **Survey**. Feed hungry plots and run a GPS route with automatic turns.
- **Herding** sends Biscuit behind the herd. Open the gate and tap the grass or whistle. Move between pastures, put the animals in the barn for the day, rescue a stray or try the timed cup.
- **Local jobs** offers five daily 3D challenges. Bring your own machine or borrow one. Follow the gold markers to plow, harvest, bale and transport hay, clear land or sow. Finishing quickly earns a bonus. Take as long as you need for base pay. Both herding and jobs have an optional **Auto** button.
- **Workshops** opens six South Plains businesses. Make maple syrup, bouquets, mushroom baskets, milled rice, beet sugar or potted fruit trees. Sell at Harvest Market for full price or arrange a wagon pickup. An order pays after 15 seconds of play or at bedtime. The wagon keeps two coins per item.

## Connected farm roads

- Tap **Menu → Farmstead** to follow the lane from home. The **Home** sign beside the garage marks the way back. Follow the tracks on foot or by tractor, or use **Take the home road** for guided travel. **Return home** leaves your equipment on the farmstead.
- Walk the roads between Home Farm, the countryside, Pennybrook Town, the wilderness and Shell Coast. The valley shares the same paths, time and saved game. Broad Acres uses full-scale machinery. The county fields are free of wildlife.
- Hold a crop, orchard tree, animal, building or tractor for a closer look. Drag to look around. **Field map** shows plowed, bare, growing, dry, ripe and at-risk plots. Choose a field to visit, rename, plan a crop or assign a worker.
- **Farm office → Job board** keeps machinery jobs by date. Launch them when ready, or use **My day**. Estimates assume watering every night. Workers follow the start day and wage shown when you hire them. Contracts end with the season.
- Choose **Menu → Drive help** in a tractor to turn on automatic turns, guides and the overhead view. During manual passes, start cruise to follow the current heading and steer to take over. **Save & leave** records unfinished work. Resume it from the map or the job board.
- The garage door rolls up as you approach. Use **Equipment** inside for tools, parking and service. Open the farm office from the field map for reports and yard design.

## A day on the farm

Look back as you walk in the rain, run through winter snow or play fetch on Shell Beach. Your boots, your puppy’s paws and your horse’s hooves leave different tracks that fade away. Battery quality skips tracks and draws fewer raindrops and flakes. Your device’s Reduce Motion setting still shows the seasons and cloud cover while hiding falling weather, fluttering insects and chimney smoke.

The opening screen shows sunrise at the windmill. Visit your farmhouse bed to see the same valley at dusk, tomorrow’s weather and highlights such as new clothing prints, fishing records, ribbons and pets. Tap **plots could ripen** to see a count by crop. The forecast uses current watering, early varieties and crop health. Weather, workers and pests can still affect the harvest. Choose **Check chores** before 10 PM to help dry crops or visit the herd. At 10 PM it’s time to sleep.

**Saving paused?** Tap the gear → **Backups & transfer**. Download your farm before leaving. If the browser is full, free some space and tap **Try saving again**. If a different copy appeared in this slot, refresh after downloading your work and import your file into a separate slot.

If a save won’t open, the game leaves it and its bedtime copy alone. Keep the original file, restore a bedtime or previous copy into an empty slot and tap **Open Farm**. You can also start fresh in a spare slot. Closing the warning lets you play a temporary farm.

- Tap the gear on a menu or go to **Menu → System → Difficulty & controls**. Press **P** on a keyboard. You can switch mid-game, even during a tractor pass. Changing difficulty leaves your Career or Sandbox choice in place.
- **Little Farmer** starts with Grandma’s hints, automatic passes, free fuel and service, slower games, protection from new weather damage and no fee on new loans. **Family Farmer** is the default. **Farm Simulator** starts with manual steering, more crop risks, higher fuel and service costs, faster games and a 12% fee on new loans. You can override steering in the field.
- Choose half, normal or double clock speed. Switch on left-handed controls to swap the stick and actions. **Backups & transfer** downloads your farm as a JSON file. Import it on a second device into another slot, then open that slot under **Display & saves**. Sleeping also keeps a local copy of the previous day.
- **My day** shows the chores and orders that need attention. Tap a row to go there. On a new career, follow **Farm path**. The full menu also has Grandma’s five lessons. You can turn off the morning checklist.
- On Broad Acres, follow the cut stalks, furrows and windblown grain. Watch the engine, exhaust, steering and working rollers. Take a walk to see your animals visit feed racks and troughs, graze, play and rest. Young animals follow a parent.
- Enter the farmhouse and open **Rooms**. Watch TV, change the lights, use the fireplace, take a bath, read a story or sleep upstairs.
- In **Town**, walk to **My market stall**. Tap each shelf to display a product and set its price. Seven visitors come per day. A sale uses one item from your bag. Each customer has different favourites.
- Visit the **County fair** for the tractor pull, precision plowing, giant vegetables and livestock judging. Give a growing vegetable two extra days of care to enter a giant. Keep your best scores and earn at least 260 across all four before the season ends. Claim a cup and 100 coins at the tent.

## Kids & controls

With Kids mode or a custom touch layout, walking hints, the timing bar for tools and the riding shortcut make room for the controls you placed. The horse button can show just the horse picture on a narrow screen. In herding games, look at the top for the gate status and tap **Open gate** or **Whistle** at the bottom to help the animals through.

Open the gear on any menu or tap **Menu → System → Kids & controls**. Each farm remembers its own choices. Kids mode gives you bigger controls, picture menus, easier taps and a gentler walk. It leaves difficulty, the clock, horse speed and Manual or Auto driving alone. Pick **Gentle**, **Normal** or **Brisk** to set your own walking speed.

- **Move buttons & resize stick** lets you drag the four circles or focus one and use the arrow keys. Resize the stick and tap **Save**. Leave a little space between buttons. Tall and wide screens remember different layouts. Left-handed controls mirror both. Use **Restore button positions** to start over.
- **Smart camera** comes closer for garden jobs and animals, then eases back as you walk. Drag or zoom to take over. Reduced motion skips this extra camera movement.
- **Read together** adds a speaker to menu titles. Tap a title for big writing. Use **Next** and **Previous** for one short passage at a time. **Listen** needs an English voice installed on the device. The large text also works without a voice.

**Hands-free refills.** Tap a dry bed with an empty can and choose **Refill and return**. In Kids mode, tapping the bed starts the round trip right away. Your farmer scoops water, walks back and waters only that crop. Tap **Stop**, steer away or open a menu to stop the trip. This shortcut leaves your saved Garden rounds alone.

Tap a tree or rock to walk up and use the right tool. Easy taps reaches farther when you tap the tree itself. The mine button shows the tool for each rock. On guided walks, leave **Trail arrows** on to see the destination picture and metres left along the path.

## Simple screen

- The big button at the bottom right shows a suggested task. Get close to an animal, crop or doorway and the button changes to match. Tap **Nearby** to pick from a list or choose a garden plot.
- Start moving to see the running boot. The watering can appears when you need water. Tap **Menu → Water** to check it any time. Tap your coins to see your bag.
- **Menu** opens picture buttons. The green task at the top takes you to your next chore. Use the back arrow to return to a previous page or **×** to get back to the game.
- On the valley map, choose an area from the top left. **Places** shows destinations. **Neighbours** zooms out to find all five people. Tap a name to visit.
- Each farm remembers **Menu → System → Simple screen**. Turn this off to bring back all the shortcuts. To switch it back on, use the three-line help button. **Easy taps** controls touch assistance separately.

## County guide

Open **Menu → Farm → County guide**. The guide also lives in the farm office and help menu.

- **Career** begins with Grandma’s letter and the Farm path. Earn XP as you grow. Six career levels unlock seeds, equipment, orchards, factories, crews and a gold finish. Returning farms keep their purchases and existing level rules.
- **Display & saves** has four local slots. The original key remains slot 1. Start a new career or a sandbox with 50,000 coins and a fleet in an empty slot. Each browser keeps its own saves. Choose Battery, Balanced or Detail and try the new hats and overalls from the portrait.
- **Town life** has daily parcels, lunch at the café and seasonal gatherings after 4 pm. Look for shoppers and neighbours around the square.
- **County roads** connects the valley's farmstead to Granite Pass, Riverbend and Mariner Bay. Open **Menu → GPS** for a route or a nearby stop's services. The three regional fields add 108 plots for a maximum of 648. Cut and replant pines, saw boards and deliver them to Union freight or Port Penny.
- Open **Menu → Machine controls** to check speed and fuel. Unhitch a tool and return to the yellow marks to couple it. Manual hookups can be enabled separately. Lift during a manual pass, fold wide implements for the road, switch on the lights, reverse, or use the differential lock to get through mud. Cycle the camera to Road for a trailing view with cab steering.
- **Forecast** shows the next seven days. Cover fields before frost, hail or a flood. Tend a damaged crop for free or pay to repair the whole field. **Water network** connects pivots to stored rain and spring water. Install storage and a pump first. Each open field draws one unit per six plots on a dry morning. Check valves before a summer drought.
- **Fruit farms** has six rows. Plant any of six fruits, prune and fertilise before ripening, and use hives for pollination. Pick by hand or drive a harvester past all four trees. Unpack crates or haul them to the mill. Trees fruit again after three nights.
- **Dairy & feed** opens the mixer, milking station, nursery and auction. Tap the green and blue machines inside Sunny Barn. Mix a diet before the first collection. Look for inherited markings and rare golden coats.
- **Industry** has seven production lines. Try wheat → flour → bread, cotton → fabric → shirts, or fruit → jam, juice or sweet cider. Start a batch by hand or wagon. Collect output the next morning. Hired crews start the next batch for 8 coins if ingredients and wages are available. Choose a brand, sell locally or drive exports to the train or ship. Goods stay in stock until the delivery finishes.

## Character and landscape art

In Broad Acres, try the **Cab** camera for a view of the moving sky, textured wheel tracks and painted bonnet. Different finishes on rubber, steel and paint respond to the light and rain. The driving controls, tool widths, difficulty settings and Manual and Auto modes are unchanged.

Water at the river, Lily Lake, Fern Falls and Pearl Sound reflects the changing sky. Watch for foam on the sand, raindrop rings, sunlit shallows and moonlight. In Pine Hollow, look past the spruce branches to see snow on the high ridges. Reduced motion holds the water and waterfall spray still. Battery mode skips cloud reflections and fine surface details.

The barn, pasture and grooming views share more detailed eyes, hooves, feathers and coats. Look for the duck's neck ring, the sheep's fleece and the little tufts on Biscuit's cheeks.

Look closely at the porch for grain in the boards, hinges, glass and nail heads. Follow the wheel tracks to see blades of grass, rough soil, young shoots and leaf veins. Rain adds a sheen and snow gathers on upward-facing surfaces. The farm shares one small detail texture across these materials. Battery mode keeps the simpler surface shading.

Watch shadows shorten towards noon, then stretch the other way as the sun moves west. The sky has layered clouds, a warm horizon at sunset and moonlight through drifting gaps. Storms bring a low grey sky. Reduced motion stops cloud drift, and Battery mode skips the extra light calculation on cloud edges. The sky uses one small shared texture, with no extra cloud meshes or change to saved woodland locations.

![The farmer with Pip, Hazel, Finn, Rosie, Gus and Biscuit in a posed render on the farm](pennybrook-neighbours.webp)

Tap **Menu → Outfit** or your portrait. Pick overalls, a hooded raincoat, a quilt vest, a garden smock, a ribbed sweater, a sun dress or a ranch jacket. All seven are free. Pair them with a straw hat, cap, knit hat, trail hat, beret or daisy crown. Prize ribbons still fit. Tap **Colours** for separate top, trouser, scarf and boot colours, or **Hair & skin** to try five hairstyles and three pairs of glasses. **Turn** shows the back and sides, and **Closer** zooms in on the stitching. Changing your boots here only changes their colour.

In **Outfit → Saved**, tap **Save as Look 1**, **2** or **3**. Use **Wear** to switch back, or **Replace → Yes, replace** to store a new outfit. Looks remember clothes, prints, hats, glasses, hairstyles and clothing colours. Your hair colour, skin tone, ribbon and equipment stay with your farmer.

The farmer, neighbours and seasonal workers share an articulated 3D model with individually coloured eyes, shaped cheeks, layered hair and stitched work clothes. Biscuit’s ears move as he runs. Grass along the trails bends in the breeze, branches catch the light and the unpurchased fields change colour with the seasons. New detail uses a separate random sequence to keep existing woodland locations intact.

## Getting around

- Tap the ground to walk, or steer with the left stick. The boot toggles running. Touch the arrow to jump, including while you move.
- Drag to orbit outdoors. Pinch to zoom. Use the compass to face the garden or the shops.
- Head past the barn and cross the bridge to reach Pennybrook Square. Choose **Menu → Go to town** to follow the path automatically and **Menu → Go home** to walk back.
- Tap a marker or approach a door and choose **Enter**. Move around inside and use **Exit** or the doormat to leave.
- On a computer use WASD or arrows, Shift to run, Space to jump, E to interact, B for the bag and C for the camera. Drag and use the mouse wheel to look around. G opens the designer. M opens the valley map.

### Valley map

- The round map in the upper right turns with your camera. Your blue arrow points the way your farmer faces. Look for pink dots for neighbours, gold stars for landmarks and a blue trail when walking to a destination.
- Tap the round map or press **M** to see the whole valley with north at the top. Indoors, choose **Menu → Map** to see the entrance. The clock pauses while you look.
- Tap a pin, roof, path or clear patch of grass to walk there. Use **Places** for a list of destinations. Reopen the map during a walk to see your route, change your destination or tap **Stop**.
- Choose **Neighbours** to see all five portraits and what everyone is doing. Tap a portrait or a name to follow that neighbour, including when they visit your farm or go indoors. You’ll see each neighbour’s job until you meet them.
- Pinch or use + and − to zoom. Drag to look around. The blue target centres on you. **Valley** restores the full view. **Woods**, **Farm**, **Town** and **Farms** take a closer look at each area.

## Visits and helping hands

- Once you have met someone, a neighbour walks across the bridge once a day. Look near the fields around 12:40 pm. Your visitor heads home at 3 pm, after finishing any job you requested. Open **Menu → Town → Neighbours** to find them or choose **Invite for tomorrow** on a friend's profile.
- Tap your visitor and choose **Ask for help** for one job per day. At two hearts they can water crops with their own can or bring supplies. Three hearts unlocks feeding animals, four unlocks picking ripe crops, and five lets them work on up to six beds. You still play the animal games yourself.
- Look for a conversation at the south bench in the morning, the north garden before lunch or the market lane after 5 pm. Talk to either neighbour and choose **Listen in**.

## Town guide

Open **Menu → Town → Neighbours** or use the town guide. Tap a portrait to see the neighbour’s routine. **Go say hello** or **Find** walks you to them, even if they head back to work on the way. Tap a walker or their speech bubble to talk. The three shops have self-service counters while their owners are outside.

- Chat on a new day for half a heart. Bring a favourite gift once a day for another half. Birthdays and seasonal requests still count. At five hearts you become best friends.
- Each neighbour has three personal quests. Accept one in person and check **Neighbours → Quests** for progress. A star on your bag means you can finish a quest. Visit your friend again to hand it in.
- Quest handovers use items from your bag when you give them. Take stored ingredients out of the pantry first. Fishing, harvesting and cooking tasks count new activities after you accept and let you keep the results.
- Personal quests have no deadline. The next chapter opens on a later day at two hearts, then four hearts. Old carrot and tomato gifts to Pip and Finn count as their first quests.
- Finish all three chapters for a new farmhouse decoration from Pip, Finn or Gus, or a recipe from Hazel or Rosie.

| Shop | What to do |
| --- | --- |
| Clover Seeds | Buy carrot, tomato, corn and wheat seeds year-round, plus two seasonal varieties. Hazel gives you a carrot seed if you run out of both seeds and money. |
| Harvest Market | Visit Rosie to check daily crop prices and sell from your bag or silos. She buys vegetables, fruit, eggs, milk, wool, fish, shells, pearls and finished farm goods. |
| Copper Tools | Buy a tractor, attachments and wider tools, or trade up to larger tractors, combines and grain trailers. Choose a horse for 90 coins or a fishing boat for 150. Buy boots to run faster and jump higher. Upgrade your watering can to eight pours, then add automatic irrigation. |

## Deliveries and contracts

Check **Menu → Town → Deliveries** or walk to the **Delivery board** near the town bridge. Each morning a neighbour, a restaurant and a shop post one offer each. Accept the ones you want before bed. Each ticket shows the goods, due date, coins and reputation you can earn.

1. Tap **Accept order**. On the first morning, try gathering two eggs for Pip. Early delivery pays 50 coins, including a 10-coin bonus.
2. Bring loose items in your bag or tap **Pack available goods** as you collect them. Packed goods are safe from cooking and **Sell all**. Take ingredients out of the pantry first. You can mix grades of crops and animal products in regular orders, flavours of preserves or varieties of orchard fruit. The ticket shows exactly which items will go.
3. Open the **Active** tab, tap your ticket and follow the customer button. Meet neighbours wherever they are, visit a shop counter, or take food to **Clover Café** by the north gate or **Willow Bistro** by the south gate. For a neighbour, choose **Deliver** in the conversation. Tap **Hand over** to finish.
4. Deliver before the due date for **25% extra coins**, rounded up. On the due date you can earn the full base payment and reputation until bedtime at 10 PM. A neighbour also gains half a friendship heart, up to five hearts.
5. Check **History** for your last 12 results. Cancelling or sleeping past a deadline returns the packed goods with their original grades and flavours. You keep your reputation.

| Supplier rank | Reputation needed | Active orders | Extra coins per new order |
| --- | ---: | ---: | ---: |
| New supplier | 0 | 2 | 0 |
| Trusted supplier | 10 | 3 | 5 |
| Town favourite | 25 | 4 | 10 |
| Valley star | 50 | 5 | 20 |

New slots open immediately. Tomorrow’s offers use your new prices. From Town favourite onward, restaurants and shops request larger batches and offer one extra reputation point. Look for seasonal crop requests, honey cakes and special orders when you have fruit trees or an adult pig.

## Horses and stables

- Open **Menu → Animals → Stable & horses** to find wood and stone. In **Design → Buildings → Stable**, tap a blue square, then save. The first build uses 8 wood and 4 stone. Moving your stable is free.
- At **Copper Tools** in town, pick Maple, Pepper or Sunny. You can preview each horse before spending 90 coins. Your stable has room for one.
- Tap **Ride** near the stable or use **Menu → Ride** or **H** outdoors. Steer, tap the ground or choose a destination on the map. Tap the boot to gallop and use Jump to clear low fences. **Hop off** sends your horse back to the stable. You also dismount for chores and when entering buildings.
- Select your horse in **Menu → Animals** to change its name or walk to the stable. Feed once a day with free hay for half a heart, or add one carrot for a full heart. Tap or swipe over all five dusty spots to brush your horse for another half heart. Its name, friendship, times and wins stay with your saved farm.
- Find the checkered flags in town or select **Map → Places → Pennybrook Derby**. Race two other riders over eight hurdles. Jump when the cue turns green and sprint between fences. On a keyboard, use Space to jump and Shift to sprint. Choose Gentle pace for more time to react.
- Start with two sprints. Earn a third at two hearts and a fourth at five. Your first win each day pays 25 coins. Try again for a faster time as often as you like.

## Pennybrook Aquarium

Land your first fish to open **Pennybrook Aquarium** in **Explore → Fishing**. You can donate a catch or keep it to sell. Only a confirmed donation removes a fish from your bag. Cross the town bridge and turn left at the blue dome with the gold fish. You can also choose **Pennybrook Aquarium** under **Places** on the map.

- Open the **Keeper’s wish list** at the desk to fill the seven tanks. It suggests missing fish that can bite now, or tomorrow morning if you used today’s catches. Tap a suggestion to see the forecast and where to cast. Tap a tank to check any species, even one that’s out of season.
- Tap **Donate** or visit the desk on the left. Pick a fish from your bag and confirm to give it a permanent home. The aquarium accepts one of each of the 50 species. You keep your extra fish, journal entries and personal records.
- Tap the freshwater or ocean glass to watch your collection swim. Use the arrows to visit all seven exhibits. Tap a swimmer for its name, donation day and your best catch. **Fish** lists the residents and where to look for missing species.
- The enormous window at the back belongs to the Megalodon. Donate one to see it cruise past the little yellow submarine in **Megalodon Hall**.

### Submarine safari

Donate one fish and return to the **Aquarium desk → Submarine safari**. Finn lends you his underwater camera. Visit **Coral arch**, **Lost ship** and **Midnight rift**. Photograph all three fish at each dive to open the next one. The final dive takes you past a Megalodon.

Drag to look around, tap **Left** or **Right**, or use the arrow keys. **Guide** turns the camera for you. Tap **Photo** when the circle turns green and says **In focus**. Reopen a picture for a downloadable postcard or choose **Find this fish** for its usual bite forecast.

Dives work any time. A photo goes in your dive album. It uses no bait and leaves your bag, aquarium residents, catch limit and fishing records alone. Find all ten for a golden submarine beside the aquarium exit.

## Shell Beach and Pearl Pier

- Head south from Honey Meadow or pick **Shell Beach** under **Map → Places**. Tap a shell or choose **Find a shell** to walk to it. Ten wash up every morning. Each has a 5% chance of containing a pearl. You keep both and can sell them at Harvest Market for 5 coins per shell and 85 per pearl.
- Walk out to **Pearl Pier** to fish. The pier has six common fish, three rares and three legends. Cast in green for a better chance at a rare catch. Check the ocean page in the fish journal for the current conditions.

| Spot | Regular catches | Rare | Legendary |
| --- | --- | --- | --- |
| Coral Reef | Clownfish, blue tang | Parrotfish | Sunrise manta, 7–10 AM |
| Open Sea | Red snapper, mackerel | Swordfish | Royal sailfish, 4–7 PM |
| The Trench | Bluefin tuna, mahi-mahi | Hammerhead | Megalodon, 7–10 PM |

Equip the Star rod from Copper Tools and log three different ocean species to unlock the Megalodon. Aim for the narrow green zone in The Trench. Let go during each of its three pulls and reel in short bursts between them. A slip costs extra progress. A Megalodon sells for 250 coins.

## Sailing on Pearl Sound

**Finn’s sailing quest** opens the boat shop before Big wheels. Meet Finn, catch a fish at Lily Lake and tell him about it to earn his **Lake explorer** pin. Land one fish from Pearl Pier. These steps count in either order. See **Explore → Fishing** for progress. Buying a boat also opens **Tackle & weekly cup**. No boat is required for the farm path or for Finn’s 12 fishing quests.

1. Visit **Copper Tools → Fishing boat** and buy the Sandpiper for 150 coins. Your boat stays with your farm and trips are free.
2. Choose **Go to Pearl Pier** and walk to the end of the dock. Tap **Launch your boat**. Your usual rod works on board.
3. Use the stick or arrow keys to steer. Drag to look, pinch to zoom and tap the speedometer or hold Shift for more speed. Tap open water to cruise there. The stick takes over at any time.
4. Tap the mini-map or press **M** for the **Ocean chart**. Choose a fish to sail to its buoy or an island to land at its jetty. On foot, tap sparkling finds to walk over and collect them. **Board boat** takes you back on board.
5. Tap **Pier** to return straight away, or choose Pearl Pier on the chart to sail back. Reloading during a trip keeps your position. At bedtime your boat returns to the dock.

| Island | Finds each morning | Market price each |
| --- | --- | --- |
| Coconut Cay | 3 coconuts | 9 coins |
| Starfish Key | 3 pieces of sea glass | 12 coins |
| Moonstone Isle | 3 moonstones | 17 coins |

Tap **Island flags** at Pearl Pier or in your boat log. Match a catch from Kelp Banks with the Coconut Cay chest for the Palm flag. Pair Blue Shelf with Starfish Key for the Star flag, and Midnight Rift with Moonstone Isle for the Moon flag. Tap a task to set a course. Once ashore, tap it again to find the chest. Each completed pair adds a flag to the stern. Catches and chests from older saves count too.

Explore each island for a chest worth 20 coins. Each chest opens once. Collect all three for a bonus pearl.

| Offshore waters | Regular catches | Rare | Legendary |
| --- | --- | --- | --- |
| Kelp Banks | Rockfish, lingcod | Wolf eel | — |
| Blue Shelf | Wahoo, albacore | Blue marlin | — |
| Midnight Rift | Lanternfish, anglerfish | Oarfish | Starlight squid, 6–10 PM |

The boat, pier and freshwater spots share a daily limit. If you leave a line out, return to the same fishing ground that day to resume or release the fish for free.

## Visit friends’ farms

Choose **Farms** on the valley map or open **Menu → Town → Neighbours → Farms**. Tap a farm to walk there. All three town gates join the eastern lane. Tap a cottage door to enter. Use the doormat or **Exit** to leave.

| Neighbour | Farm | Jobs in the yard | Jobs at the cottage table |
| --- | --- | --- | --- |
| Pip | Clover Hill | Water flowers, feed Clover | Make a bouquet, pack a picnic |
| Finn | Minnow Pond | Feed fish, stock boats | Rig a sailboat, paint a map |
| Hazel | Sunseed | Sow carrots, water seedlings | Sort seeds, pot a fern |
| Rosie | Berrybank | Pick berries, pack the cart | Mix a fruit bowl, bake muffins |
| Gus | Oak Forge | Stack firewood, oil the sails | Mend a clock, wrap an axe handle |

- Before Big wheels, earn the owner’s pin in **Explore → Friends**. On a full farm, meet the owner first. Tap the farm sign, the cottage table or the green chore button to find today's job. All supplies are provided. At the table, tap the three pictures in the order shown. You can try again if you miss one.
- Each friend offers one job per day. Each one earns supplies and up to half a friendship heart. The four jobs rotate after sleep. A star on the table means you already helped today.
- Check **Daily routine** to catch a neighbour at home in the early morning or evening. The chores are available while they're away. Choose **Small talk** in conversation to ask questions and pick your replies. At a staffed shop, select **Chat** at the counter first.

## Your first week

1. Tap a plus sign to pick from the seeds in your bag. Existing farms also get a starter pack of five carrot, two tomato and one corn seed.
2. Water each planted plot once a day. The starter can holds three pours. Tap the can to find the river landing.
3. Enter the farmhouse, walk to the bed and sleep, or wait for bedtime at 10 PM. Watered plants grow one stage overnight. Dry plants wait. Carrots, tomatoes and corn need three, four and five watered nights respectively.
4. Pick crops and bring them to Rosie in town. Tap **Menu → Town → Harvest Market** to walk there, then use the guide button to visit her counter.

## Soil health and compost

Open **Menu → Farm → Soil health** or use **Inspect soil** in the seed picker. In Broad Acres, tap the field name and choose **Soil health**. Select a field, strip and plot to check moisture, nutrients, crop quality and remaining watered nights. All plots use the same rules. Your old harvests stay in your bag and every farm starts with two portions of compost.

| Nutrients without weeds | Crop grade | Market price per item | Harvest |
|---|---|---|---|
| 0–59 | Regular | Usual price | Usual yield |
| 60–84 | Silver | 4 extra coins | Usual yield |
| 85–100 | Gold | 9 extra coins | One extra item |

- A new plot starts at 50. Try using one portion of compost before planting a carrot. Keep the plot clear and watered for three nights. Pick two gold carrots worth 24 coins each.
- Harvesting uses 15 nutrients, or 25 when you repeat the same plant family. Plant a different family to add 15. Peas return 15 at harvest. Empty plots regain 5 per night up to 65. Even at zero nutrients you can grow food.
- Purple weeds lower quality by one grade. Tap the plot in the garden or choose **Pull weeds** in the inspector. Clear the weeds before sending a neighbour or harvester to pick. Cleared plots stay clear through harvest.
- Visit **My herd → Care** to fill the feeders. Open **Compost bin** from Care or Soil health, or tap the wooden bin to the right of Sunny Barn in Broad Acres. Collect one scoop of manure per fed adult once a day. Start a batch of up to 12 scoops, sleep, then collect one portion of compost per scoop.
- Clover Seeds sells fertilizer for 3 coins per portion. Fertilizer and compost each add 40 nutrients, up to 100. Use them on bare or growing plots below 85.
- Harvest Market buys each grade separately. Regular crop orders, gifts, recipes, animal feed and the windmill take lower grades first within each stack of a crop. Packed deliveries and pantry transfers preserve the original grade.
- After your first gold harvest, check **Deliveries** on day 3 of each season for the chef’s gold order. Spring calls for carrots, summer tomatoes, autumn corn and winter wheat. The quote includes an extra 20 coins and 2 reputation points. The early bonus still applies.

## Crop rotation and the windmill

Tap **Menu → Farm → Crop fields** or a **+** on a plot. Claim the free seed pack once per farm for two wheat seeds and one of the new seasonal seeds. The crop guide tracks each kind you harvest starting with this update. Your existing crop totals, inventory and growing plants carry over.

| Crop | When Clover Seeds sells it | Watered nights | Usual market price | Try it in |
| --- | --- | ---: | ---: | --- |
| Wheat | All year | 4 | 20 | Flour |
| Peas | Spring | 4 | 26 | Garden pea soup |
| Sunflower | Summer | 5 | 32 | Sunflower oil |
| Potato | Autumn | 5 | 36 | Crispy potatoes |
| Leek | Winter | 4 | 27 | Leek chowder |

- **Rotate crops.** Harvest three different plant families in a row on the same plot. Try carrot, peas, then wheat. The seed picker marks bonus options with **+1**. A green flag marks the planted crop. The third harvest gives one extra item and starts a fresh cycle. Repeating a family still gives the usual crop. Neighbours can pick the bonus too. Combine rotation, a meal and gold soil to pick up to four items.
- **Process a harvest.** Select **Windmill** in Crop fields or Map → Places. Bring harvested wheat or sunflowers in your bag. Grind wheat into flour or press sunflowers into oil. Choose up to three of one crop per batch. Sleep, then return to collect your order. It stays at the mill until you pick it up, even if you move the building. Collect six items in total to unlock batches of up to six.
- **Bake or sell.** Rosie pays 32 coins per flour and 48 per sunflower oil. Try a country loaf with flour, honey rolls with flour and honey, or crispy potatoes with potato and sunflower oil. Store ingredients in your pantry to keep them out of **Sell all**.

## Farm production

Open **Menu → My bag → Farm production** to walk to the windmill. Once you have a windmill, all eight stations can run on the same night. Tap a station, pick a recipe and use **+** or **−** to choose your batch. The recipe shows the exact ingredients and the total sale price before you start.

| Station | Ingredients for one item | Finished item | Coins in town |
|---|---|---|---:|
| Cheese press | 2 milk | Cheese | 68 |
| Butter churn | 1 milk | Butter | 32 |
| Grain mill | 1 wheat | Flour | 32 |
| Grain mill | 1 sunflower | Sunflower oil | 48 |
| Preserves kettle | 1 apple, pear, peach, plum, cherry or orange | A jar of that fruit's preserves | 28–31 |
| Preserves kettle | 1 strawberry | Strawberry preserves | 45 |
| Preserves kettle | 1 wild berry | Wild berry preserves | 26 |
| Spinning wheel | 1 wool | Yarn | 38 |
| Egg whisk | 1 hen or duck egg | Mayonnaise | 24 |
| Honey press | 1 honey | Honey drops | 35 |
| Sauce pot | 2 tomatoes | Tomato sauce | 82 |

- Bring ingredients in your bag. The cheese press and churn accept cow, Jersey and goat milk. All egg, milk and wool grades work. Regular hen eggs, milk or wool go first, followed by the least expensive alternatives. Your pantry stays untouched.
- Each station handles one recipe per night, up to three items. Collect six items from a station to raise its batch size to six. Flour and sunflower oil share the grain mill and its existing upgrades.
- Sleep and return to the windmill. Tap a ready station or **Collect all**. Completed batches wait until you pick them up.
- Choose **Walk to Harvest Market** to visit the counter in town. **Farm goods** lets you sell one item, a whole stack or only finished goods. This includes flour and sunflower oil. The main counter's **Sell all** still sells your whole harvest basket.

### Supper club

Collect a batch from each new station to learn three farmhouse recipes. Mix mayonnaise with a potato for Picnic potatoes, toss honey drops with an apple for Bee crunch, and stir flour with tomato sauce for Sunset noodles. Visit **Journal → My farm → Supper club** or the Community Hall once you’ve cooked them all. Share your recipe cards at the fountain for 15 XP and the Tiny chefs shirt print. Eat, store or sell your meals freely. You keep the recipe credit.

## Farm office

Open **Menu → Farm → Farm office** in the valley or tap the field name in Broad Acres. Your existing crops, machines and animals carry over. Driving a machine uses a shared supply of fuel and adds wear and dirt. Work in the fields at your own pace. The clock waits while you are in Broad Acres.

- **Harvest crew** shows the tank, cart and wages. With an Amber or Summit and a trailer, pick a ripe field and hire Rowan for 24 coins per day. Tap **Crew** to match speed, steer yourself, fold the pipe, make a delivery or end the shift. Drive alongside the right of the combine to catch grain. You can rehire Rowan on the same day for free. Leaving Broad Acres ends the active run and keeps your load.
- **Garage** offers fuel, service, paint, work lamps, a pressure washer, GPS and a snowplow. GPS adds a line and gently centres manual passes. Mud after rain slows travel and increases dirt. Snow builds up in winter and slows machines until you clear it. Tap the field name to unhitch a service tool. Tyre tracks last until morning. An empty tank allows slow driving and a free emergency top-up.
- **Field care** lists moisture and stress in each field. Wilt from summer drought, aphids, leaf spot and storm damage pause growth. Tend a plot for free, use a sprayer for pests or disease, repair storm damage, or water wilted plants. Centre pivots water one field automatically and reduce outbreaks. **Crop calendar** shows the next seven days and harvest dates assuming daily water and healthy plants.
- **Ranch office** runs daily livestock auctions. Buy a livestock trailer, bid, then drive your new animal to Sunny Barn or tap **Deliver**. An animal in transit has a reserved stall. The nursery passes one trait from each parent to the baby. Ferment two corn overnight, then mix the silage with oats or soybeans. Mixed meals boost yield. The milking parlour collects milk from fed, watered animals once per day and can serve mixed meals each morning.
- **Land & factories** sells Willow Bank and Alder Vale. Build a second farmstead for a fuel discount at Willow or a water tower at Alder. Add the oil press for soy or canola oil and the mill for barley malt or rolled oats. Four crops make three packs overnight. Collect them here and sell them at Harvest Market.
- **Staff** manages paid chores across all holdings. The Wages page includes Rowan. **Farm show** accepts one animal or one crop per season. Friendship, care and crop quality improve your chances. Showing an animal keeps it in your herd. A crop entry uses one item.

## South Plains and the country equipment update

Use **Menu → Farm → Farm office** to reach six new pages. In Broad Acres, tap the field name and choose the office. You can steer each driving job with the stick or use **Auto work** or **Auto drive**. Tap **Stop** to take over. Tap the job name and **Finish job** to keep your progress. The farm clock runs again when you return to the valley.

- **Forage yard**. Mow a meadow, turn grass with a tedder, then rake for double feed. Use a square or round baler. Wrap round hay for silage. The Amber and Summit combines leave straw after harvesting wheat, barley or oats. Plowing puts straw back into the soil. To save it for bedding, bale it first. Use **Load & stack bales** with a loader and hay trailer to pick up four at a time. Haul to Sunny Barn or a hay shed. Wrapped bales ferment overnight.
- **Specialty crops**. Choose hardy or high-yield seeds before planting. Try a potato or beet harvester, chop ripe corn for silage, grow perennial grapes on trellises, or plant spare seeds in a greenhouse throughout winter. A power station adds four beds. Adding water and power together gives an extra greenhouse growth stage every second night.
- **Animal health**. Check animals individually, feed, brush and treat them. Rotate the herd so grazed grass can grow back. Stock seven hay portions and turn on winter feeding for a full season. Lay straw bedding and use manure or slurry on fields. Each breed can enter one championship per season.
- **Transport**. Load four crates of a crop or one finished product per pallet. Move warehouse stock with a forklift or loader forks. A market tractor hauls two pallets and a freight tractor hauls six. Drive to the south town gate to sell. The Willow oil press accepts soybeans and canola. The Alder grain mill accepts barley and oats. Milk, fuel and equipment each have dedicated routes. A bigger tractor and a combine unlock heavier low-bed deliveries.
- **South Plains**. Buy land, cut trees, dig stumps and remove rocks. Tap grass to add three plots. Restore empty plots to grass to change the outline. Drainage protects a parcel from storms. The building planner has 18 lots along two roads. Place one of each building and move it for free. Gravel makes driving faster.
- **Farm business**. Compare the rotating used inventory with new machines, one-day rentals, seven-day leases and financing. Bank loans have a fixed 8% fee. Payments wait if you run out of coins. Storm insurance pays for new storm damage. Acquire three neighbouring businesses for daily income. Reports cover seven-day months. The million-coin challenge counts cash after debt.

## Tractors and Broad Acres

Tap **Tools** to attach equipment. Tap the **Manual** or **Auto** button to switch driving modes. Open **Menu** for GPS, the camera, machine controls and a way to get out and walk.

- Visit **Copper Tools → Tractors & attachments** in town. The Rowan tractor costs 180 coins. The plow costs 25, seed drill 45, harvester 75 and spreader 55. Each purchase stays with your farm.
- Tap **Menu → Farm → Crop fields → Enter Broad Acres** or visit the **Fields** sign. Anyone can walk around. Tap the green field name to see your numbered fields, their crops and a map of every plot. Scroll down to buy land. The farm clock pauses here. **Farm** takes you back to the sign.
- Each field starts with three strips. Each strip is three plots across and two plots deep, or four deep on the long fields. Tap a numbered sign or choose **Line up** on a field card to face the first strip that needs your tool. On foot, choose **Walk here** to reach an entrance.
- Follow the gold arrows. The map stays north-up, outlines the strips in your current pass and changes gold targets to green as you work. Turn at the end or tap **Next pass** (N) to line up for the return trip. If you missed plots, **Line up** takes you back for them. In the cab, drive forward after each turn. Outside with the default camera, alternate up and down.
- Tap **Menu → Camera** or press **C** to switch between **Follow**, **High** and **Near**. Follow looks down the rows and toward the garage. High gives a wider overhead view. Near brings you closer to the action. Drag left or right on the scenery to rotate 360° around your farmer or tractor. Drag up or down to tilt, and pinch or use the mouse wheel to zoom. The stick, WASD and arrow keys move you in the direction you see on screen. You can look around during guided passes and parking without changing the route. Tap **Reset** or press **C** to return to Follow facing north.
- Tap **Cab** or press **V** for a driver's view in any tractor or combine. Push up to drive, down to reverse and left or right to steer, or use WASD or the arrow keys. Drag to look around, pinch or scroll to zoom and tap **Centre** or press **C** to look ahead. Tap **Outside** or press **V** again to restore your previous view. Switching cameras during field work keeps the pass going.
- Drive with the stick, tap the ground, or use WASD or the arrow keys. Tap **Walk** to hop down and **Drive** to get back in.
- **Manual** is the default for crop fields. Choose a tool and tap the green button to lower it. Steer over the gold markers. The plow, seed drill, spreader and basic harvester trail behind the tractor. A combine cuts in front. Each plot saves as you work. The tool lifts when you finish, run out of supplies or drive away from the field. **Stop** lifts it early and keeps your progress.
- Choose **Auto** to drive each remaining pass and turn at the ends. Switch between **Manual** and **Auto** at any time during crop work. The game remembers your choice. Hay meadows still use guided passes. Press F to switch, 1–3 for the basic crop or hay tools, 4 for the spreader, E or Space to start or stop, M for fields, H to get on or off, and Escape to stop or leave.
- Plow empty plots, load the drill with seeds from your bag, and plant up to nine rows at once with a wide drill. One seed plants one plot. Only ripe crops get harvested. Rotation and meal bonuses still apply.
- Choose **Spreader**, load compost or fertilizer and tap **Spread**. It uses one portion per eligible plot and skips ripe or rich plots. It stores in the garage. You can still buy new land with the original three crop tools and irrigation.
- The first strip of each garden field shares its six plots with the garden. Existing crops, furrows and soil stay in the first strip. Use **Water** in Broad Acres, hire a worker or rely on rain or irrigation. Watered crops grow one stage when you sleep.

### Buying land

Tap the green field name in Broad Acres and choose **Buy land**. Pick a field to see the new strip, plot total and coins left before you buy. You can also tap an orange flag on the field’s east edge. Each strip adds three rows for plowing, planting and harvesting.

| Fields | Starting plots | Fourth strip | Fifth strip | Full size |
| --- | ---: | ---: | ---: | ---: |
| Home, Cottage, Meadow and West | 18 each | 90 coins | 150 coins | 30 each |
| Foxglove Flat and Sunset Ridge | 36 each | 180 coins | 300 coins | 60 each |

With a tractor, plow, seed drill, harvester and irrigation, you can open **Foxglove Flat** for 240 coins, then **Sunset Ridge** for 360. The original six fields expand to 240 plots. Willow Bank and Alder Vale add up to 120 more plots, and the South Plains add 180 for a maximum of 540. At Clover Seeds, tap **Buying** to cycle through seed packs, including quantities that match your field sizes.

### Wide attachments

Visit **Copper Tools → Wide attachments** in town. Each upgrade applies to one tool. Buy the standard plow or seed drill first. For a wider header, you need a combine. Tractor power sets the plow and drill limit. Combine size sets the header limit.

| Working width | Tractor | Plow | Seed drill | Combine | Header |
| --- | --- | ---: | ---: | --- | ---: |
| 6 rows | Spruce or Cedar | 90 coins | 120 coins | Amber or Summit | 160 coins |
| 9 rows | Cedar | 175 coins | 230 coins | Summit | 310 coins |

- The shop gives full credit for the 6-row upgrade when you move to 9 rows. For example, upgrading the 6-row plow to 9 costs another 85 coins.
- Choose the tool in Broad Acres. Tap **Tools → Width** before starting to switch widths for free. Each tool remembers its setting. The arrows and field cards change to match.
- A 15-row field takes five passes at 3 rows, three passes at 6 rows or two passes at 9 rows. The wings retract on a narrower final pass. The map outlines all the strips in the current pass. The seed drill still uses one seed per planted plot. Overlapping a finished plot costs nothing.
- In Manual, steer over the markers or use **Next pass** for the turn. In Auto, the tractor or combine steers through all remaining passes. Hay equipment and the spreader keep their original width.

## Larger machines and trade-ins

Open **Copper Tools → Machinery & trade-ins** in town. Tap the next model to preview it. A trade replaces one machine and credits 60% of its original price. You keep your other equipment, fields, hay and loaded grain. The shop shows the amount due before you confirm.

| Machine | Price in coins | With previous model | What changes |
| --- | ---: | ---: | --- |
| Spruce tractor | 390 | 282 | 30% faster than Rowan |
| Cedar tractor | 720 | 486 | 60% faster than Rowan, twin rear tires |
| Amber combine | 460 | 415 | 35% faster than Rowan, one extra grain every two grain plots |
| Summit combine | 850 | 574 | 70% faster than Rowan, one extra grain every grain plot |
| Brook grain trailer | 160 | — | Carries 18 grain |
| Valley grain trailer | 390 | 294 | Carries 48 grain |
| Bison grain cart | 690 | 456 | Carries 96 grain |
| Prairie grain wagon | 1150 | 736 | Carries 160 grain |

- Buy a tractor first. You can buy the Amber combine outright or trade in the original harvester. Choose **Combine** in Broad Acres to drive it. It uses its own engine and picks all ripe crops, including vegetables. Pick another tool to return to the tractor.
- Buy a grain trailer once you have a harvester or combine. The basic harvester loads the trailer automatically. The Amber holds 24 grain and the Summit holds 42. Tap **Tank → Extend auger** to transfer grain into the cart. If there is no cart, empty the tank into your bag. When the tank fills, unload and start another pass. Other crops go straight to your bag. The grain trailer menu can send all new crops straight to your bag.
- Tap **Grain → Haul to Sunny Barn** for a guided trip or choose **Tow it myself**, steer to the yellow marks in front of the barn and tap **Unload**. Your grain goes into the bag with its original quality and you earn 3 extra coins per unit. Use it in recipes, orders or the market. Stopping early keeps your load. The hay trailer still carries bales separately.

## Grain silos and daily prices

Every farm starts with a free **48-unit silo** at the west end of Broad Acres. Wheat, corn, sunflowers, soybeans, canola, oats, rice and barley share the space. Build a second silo for 240 coins to hold 120 units in total, then a third for 480 coins to hold 240. Stored grain keeps its grade overnight.

- **Unload a trailer.** Tap **Grain → Haul to grain silos** for a guided delivery. To drive yourself, choose **Tow it myself**, steer onto the blue marks by the silos and tap **Store**. You earn 3 coins per unit unloaded. If the silos fill up, the rest stays on the trailer. Sunny Barn's yellow marks still deliver to your bag.
- **Manage your harvest.** Open **Menu → Town → Crop prices & silos → Storage**. Pick a crop, grade and quantity to store or take out. Take grain out for cooking, milling or filling regular orders. Harvest contracts can use grain straight from storage.
- **Pick a day to sell.** Prices for all 12 field crops change each morning. Tap a crop to compare today's price with its usual price and see up to seven days of history. Silver adds 4 coins and gold adds 9 per unit. Contract rewards stay fixed.
- **Sell in town.** At **Harvest Market**, open **Crop prices & silos** to sell a specific lot or review a sale of all stored grain. **Sell all in bag** leaves your silo stock untouched.

## Seasonal demand and harvest contracts

Open **Menu → Town → Crop prices & silos** and tap the seasonal bulletin for the market calendar. You can also reach the calendar from the clock. The price for each crop includes the usual price, daily changes, seasonal demand and any temporary event. Tap a crop for the breakdown in coins.

| Season | Favourites |
| --- | --- |
| Spring | Carrot, radish, peas |
| Summer | Tomato, strawberry, sunflower |
| Autumn | Corn, pumpkin, potato |
| Winter | Wheat, cabbage, leek |

Favourites get 18% extra in their season and 10% less the following season. A **shortage** raises the price of one crop by 40% for two days. A **market boom** adds 25% to all 12 field crops for two days. Each change uses the usual price, rounded to whole coins. A shortage on nearby farms leaves your own fields and seed supply safe.

1. **Sign before you harvest.** Choose **Contracts**, tap a crop and set a quantity up to the number of crop plots you own. You can sign before planting. If seeds are out of season, the amount is limited to crops and seeds on hand, including planted crops and trailer loads. Each crop can have one active contract and each contract takes one delivery slot.
2. **Check the price and growing time.** Signing locks today's price through the deadline, even if the market rises or falls. The deadline allows the crop's watered nights plus two days. Buy seasonal seeds before the season ends. Water daily and clear weeds.
3. **Protect the harvest.** Open **Deliveries → Active** or **Contracts** to compare today's price with your signed price. Tap **Pack available goods** to put crops aside. Bulk sales warn you if they would leave you short. Unload trailers first.
4. **Get paid at Harvest Market.** Deliver any time from the next day through bedtime on the due date. The contract uses packed goods first, then available crops from your bag and silos, starting with the lowest grade. Earn the locked price plus 4 per silver crop or 9 per gold crop and 3–5 reputation per contract. Regular orders keep their separate early and rank bonuses. Cancelling or missing a deadline returns packed crops to your bag with their grades intact.

## Seasonal farm workers

Open **Farm Bag → Farm workers**, the Town Guide or the Broad Acres map to hire help. Choose one chore per person, set a field and plot limit for crop jobs, and pick a seed for planting. You can schedule one day or repeat through the seventh day of the season. Hire a new team each season.

| Worker | Coins per working day | Specialty |
| --- | ---: | --- |
| Nell | 5 | Plant up to 12 plots |
| Kit | 4 | Water up to 12 plots |
| Jasper | 8 | Harvest up to 12 plots |
| Bea | 6 | Feed, water and pet the whole herd |

Everyone can switch jobs. Non-specialists handle up to six plots or pet up to six animals. Paid shifts finish before changes take effect tomorrow. Use the worker’s card to change jobs, give time off or end a contract.

New hires start after the menu closes. Repeating shifts start at 8 AM. Workers harvest ripe crops into your bag, plant from your seed stock, water dry crops with their own cans and tend animals, in that order. Harvest grades and crop rotation still count. You keep the animal collection games and special feed choices. Sleeping finishes pending chores before crops grow.

The full daily wage comes out of your coins on the first successful task. Workers wait for free if there is nothing to do or you cannot afford the shift. Check **Wages** for today’s progress, harvests, the last seven workdays and lifetime pay.

## Making hay

- Buy the **Mower** (55 coins), **Baler** (85) and **Hay trailer** (60) at **Copper Tools → Tractors & attachments**. They fit all three tractors. The garage stores all three.
- Open **Menu → Farm → Crop fields → Hay meadows**. Pick **Clover Meadow** or **Buttercup Meadow**. Each has four rows of tall grass. Tap **Mow**, fit the baler and tap **Bale**, then fit the trailer and tap **Load**. Stop at any time to keep the rows you finished.
- A trailer holds four bales. Tap **Haul** for a guided drive to Sunny Barn, then **Unload** to move the bales to the hayloft. You can also drive to the yellow loading marks yourself. Parking or changing tools keeps bales on the trailer.
- Tap **My herd → Care → Serve a hay bale**. One bale feeds everyone for the day. Fill the troughs and finish each adult's mini-game for one extra item per remaining chore. The usual free feed is still available.
- Collected rows grow back three nights after mowing. Cut rows and tied bales wait for you in the meadow until you pick them up.

## The farmstead

- Open **Menu → Farm → Farmstead** or tap **Menu → Farmstead** in Broad Acres. The new lane connects the crop fields to Sunny Barn, the garage and three fenced yards. The farm clock pauses outside in Broad Acres. Inside the barn it runs as usual.
- Walk through the pasture gates to see your cow and sheep graze and your hen explore the run. Tap a friend or **Care** to feed, brush or play a chore. At 7 PM the animals sleep inside. The larger barn has three stalls, a shared feed bin and a side gate to the pastures. The original valley barn still leads to these stalls.
- Walk up to the rolling door, tap the garage or choose **Farm garage** in the farmstead menu. Use the stick or tap the floor to move inside. Tap a machine, or choose **Equipment** for your fleet, attachments and service. Select a machine in **More equipment** to see it in the centre of the garage. Tap it to open its controls.
- Choose **Park tractor** to guide the tractor into the garage and store the attachment. Choose a tool to hitch, then **Drive out** to take the tractor into the yard. Tap **Outside** or walk out across the yellow stripes to leave on foot. Your parking and tool choices are saved.

## Expand the farm

- Open **Menu → Farm → Crop fields** or use the Fields sign. The closest garden field opens first. Switch fields with the numbered tabs. Each map matches the six plots on the ground. Blue edges mean the crop needs water, and gold means it is ripe. Tap a plot to walk to it and plant, check, water or harvest. Tap the field heading to walk to its entrance.
- Home field grows from three beds to six when you mend the fence. Cottage, Meadow and West fields add six garden plots apiece for 45, 95 and 160 coins. Each opens an 18-plot field in Broad Acres, including those same six plots. Irrigation covers your entire farm.
- Open **Menu → Build → Farm projects → Visit West Orchard** or follow the path between the fields to the arch. The first row costs 85 coins and includes an apple sapling. Add two more rows for 70 and 125 coins, for nine trees in all.
- Tap an open mound or choose a spot at the gate. Apple, pear, peach, plum, cherry and orange saplings cost 18 coins each. Trees take four nights to mature. Pick two fruits per tree every other day, either by tapping the tree or using the gate.
- **Farm projects** also offers free farmhouse colours and house and barn upgrades.

## Design your farm

Open **Menu → Build → Design farm**. The clock pauses while you work. Choose a building and tap a blue square inside the gold border, or drag the farmhouse, barn or windmill into place. Reset returns the selected building to its original spot if the space is free. Keep the doors and main lanes clear. The orchard, crop fields and pasture have reserved spaces so you can still expand later.

- **Paths** offers dirt, stone, brick and wooden boards. Drag a line to lay several tiles.
- **Fences** offers pickets and timber rails. Drag in either direction or use Turn.
- **Decor** includes benches, lanterns, planters and sunflowers. Find six more designs on the trail.
- Use + and − to zoom, Pan to move the map and the compass to see the whole yard. Tap Erase to remove your pieces or Undo to reverse a stroke. A layout can have up to 320 pieces. Moving and decorating are free.
- **Save** applies the layout. **Cancel** discards all changes since you opened the designer.

### Farm projects

Buy each upgrade in order from **Menu → Build → Farm projects**. Existing barn wings already count as level 2.

| Upgrade | Earliest day | Coins | Benefit |
| --- | --- | --- | --- |
| Garden porch | 3 | 85 | One seasonal seed every morning |
| Loft cottage | 8 | 195 | Three seasonal seeds each morning and a full can |
| Barn wing | 3 | 135 | Room for 10 animals and one extra item per completed barn chore |
| Grand barn | 9 | 230 | Room for 15 animals and automatic feeding each morning. Play the animal games for goods as usual. |

### Woodland trail

Walk the loop around the farm or pick a destination in **Menu → Explore → Explore the valley**. Find Fern Falls to the north for a stone pool, Pine Hollow beyond the orchard for a tent and Honey Meadow to the south for a beehive. Each discovery unlocks a new piece in **Design → Decor**. Tap **Farm** on the trail to walk back.

- **Fern Falls** has a daily lily pad puzzle. Tap a white-ringed pad to hop, gather three fireflies, then take the frog to the pink crystals for 2 quartz and 8 XP. Use **Show my next hop** at any time. You can also fill your watering can at the spring.
- **Honey Meadow** has one wild harvest each day. Visit the meadow to unlock **Design → Decor → Beehive**. Leave space beside each hive. Every farm hive produces its own jar overnight. Use **Menu → Animals → Beehives** or the map to reach a full hive.
- Tap or swipe across six golden drops while the bees move. Leave pale cells alone. Start pouring, then tap **Stop** when the honey reaches the green band. A missed pour keeps your drops and makes the next try easier. Your first jar unlocks **Honey carrots** at your stove. Sell honey at Harvest Market for 18 coins per jar.
- **Pine Hollow** has a daily trail at the tent. Match three tracks with the animals that left them. Add six different stamps to your field journal over several visits. Each day's completed trail gives two wild berries and two mushrooms.
- **Wildlife journal** records the first day you spot each species. Walk close and tap an animal to earn 5 XP the first time. Look for rabbits, deer, foxes, owls and bears around Pine Hollow. Watch for frogs by the water, robins on branches, squirrels among the flowers and ducks and raccoons near Lily Lake. Matching a track and seeing its owner are separate discoveries.

### West of Pine Hollow

Follow the fork west into Bramble Wood for more trees, stone, berries, flowers and mushrooms. The western loop has three new stops.

- Cast from the pier at **Lily Lake** and watch the ducks swim past. The daily fishing allowance is shared with Willow Bend and Pearl Pier. Unlock a lily bowl for your yard.
- Visit **Firefly Grove** after 6 pm for two mushrooms each day. Take home the glowcap design.
- Pick up two free seasonal seeds a day at **Sunpetal Glen** and unlock a garden pinwheel.

## Gathering and crafting

Open **Menu → Build → Gather & craft → Build a workshop** or press **R** for the recipe book. Your basic axe and pickaxe equip automatically. Tap **Find wood** or **Find stone** to walk to a spot and gather. Two mature trees and two rocks give you at least **6 wood and 4 stone**. Return to the workshop plan to walk to the building lot south of your fields. Tap **Build now**, enter the workshop and use the workbench.

- Tap **Strike** or press **E** in the green zone for one bonus item per gathering spot. The regular materials are yours when the swings finish. Moving away early cancels the action.
- Tap any mature tree in the playable valley to chop it. Watch for wood chips on each hit. Tap a stump or young tree to see how much longer it needs. A cut tree grows from a stump to a shoot, a sapling, a young tree and finally a mature tree over four nights.
- In West Orchard, tap a mature tree to pick fruit or choose **Chop for wood** and confirm. Any ripe fruit goes into your bag. The same variety grows back in four nights.
- Tap a material in your backpack to find more. Look for rock and ore fragments when the pickaxe lands. Rocks return after two nights. Berries, mushrooms, wildflowers and mine seams return the next morning.
- Make a water flask for two extra pours per refill. Craft a cedar chair, a marina fence, a rose arch, a picnic table or a star tile once to use it repeatedly in **Design**.
- Turn two berries, two mushrooms and one wildflower into a forest hamper. Rosie pays **28 coins** per hamper at Harvest Market. **Sell all** keeps your raw materials and tools.

## Workshop furnace

Every workshop has a furnace on the left. Tap it, or go to **Menu → Build → Gather & craft → Workshop furnace** and choose a metal. Use **Go to the furnace** if you’re away.

- Two matching ores make one bar of copper, iron, silver, gold or platinum. Each batch holds up to five bars and takes 12 farm minutes per bar.
- Close the menu to let the clock run. You can leave the workshop. Finished bars go into your bag automatically, including overnight. A saved batch resumes when you reload.
- Tap **Workbench → Tools** to upgrade your axe or pickaxe. Copper and iron tools need one matching bar each and gold tools need two. Existing upgrades carry over. Platinum uses silver and platinum bars plus an emerald for the axe or a sapphire for the pickaxe. Starlight takes a platinum bar, a gold bar, a diamond and a starstone.
- The platinum pickaxe adds one silver or platinum per matching seam. Starlight also gives an extra gem per gem seam. The two new axes gather seven and eight wood per tree. Both tiers widen the green Strike zone.
- Open **Projects** for the quartz lantern, amethyst bloom, sapphire fountain and Starfall beacon. Make each design once, then place as many as you like in **Design → Decor**. Their lights come on at dusk.

## Starfall Mine

Walk north of West Orchard or open **Menu → Build → Gather & craft → Starfall Mine**. Tap a seam to walk over and mine it. Start with the two orange copper seams and smelt the ore into bars for a better pickaxe at the workshop.

Mine **two seams** on a level and meet the next level’s pickaxe requirement to go deeper. Tap **Lift** or the cage at the back to ride. Your progress carries over between visits and across days. You can revisit unlocked levels for free or use **Exit** to get back to the mountain trail from any depth.

| Level | Minimum pickaxe | New finds |
| --- | --- | --- |
| 1 · Copper Cross | Basic | Copper, quartz and iron (iron requires a copper pickaxe) |
| 2 · Moss Hollow | Basic | Silver |
| 3 · Violet Grotto | Copper | Amethyst |
| 4 · Ember Vault | Iron | Gold, ruby and emerald |
| 5 · Frostfall | Gold | Platinum and sapphire |
| 6 · Starfall Heart | Gold | Diamond and starstone |

All six seams on each level refill every morning. One of them rotates through a different set of finds. Look for a pink **starstone** on level 6 every third day starting on day 2. Your **Mineral collection** shows where to find all 12 minerals and when the next starstone is due.

Sell gems, silver and platinum one at a time at **Harvest Market → Mineral counter**. Selling keeps your discoveries in the collection. Copper, iron and gold stay in your crafting supplies.

## Inside the farmhouse

**Photo channel.** After building the workshop, walk inside and choose **Rooms → Family room → Watch TV** or use the sofa. Tap **Photo channel** to browse up to ten saved pictures from the Postcard trail, Ribbon rides, Pennybrook picnic and Grandma’s visit. Tap **Show on TV** to keep a favourite on the real TV in the room. With two pictures or more, **Slideshow** changes the picture every six seconds. Reduced motion keeps it still. Tap the screen to switch channels or turn it off. Your photos stay in their albums. The TV only saves which one to show.

Open **Menu → Build → My farmhouse** to go straight to the kitchen, get a meal or decorate. You can also walk in and tap the steaming pot, table, wardrobe or bed.

- Tap **Furnish** inside the house. Drag pieces, or select one and tap a new spot. Mint dots suggest where the piece might fit. Use **Turn**, **Put away** and **Undo** to try new layouts. **Walls** and **Floors** preview four finishes each. **Save** keeps the layout. **Cancel** leaves your old room in place.
- You start with a bed, a table, a plant and a rug. The stove, wardrobe and fireplace stay in place. Keep a path to the bed and door. Rugs can go under furniture.
- Use the **Furniture** tab at the workshop bench to craft a cedar chair, meadow sofa, story shelf, pantry chest, honey lamp or sunset rug. You learn a reusable pattern the first time you craft it. The cedar chair also works outdoors. The bed, table, daisy rug and pantry chest each have one spot in your home.
- Tap the stove for 16 starter recipes. Collect honey to unlock two more. Hazel and Rosie can each teach you a recipe. Green cards show meals you can make now. Start with one harvested carrot for a roast, or combine a tomato and an egg for an omelette. Add each ingredient, then finish and serve. Closing the pot early keeps the ingredients.
- Eat a packed meal at the table or in **My meals** to get one extra crop the next time you harvest a ripe plant. Save up to three bonuses. You can also sell meals at Harvest Market.
- Craft and place a pantry chest to store ingredients. **Sell all** leaves stored ingredients alone. Cooking uses your bag first and then the chest. Putting the chest away keeps its contents until you place it again.

## Livestock and ranching

Walk to the counter inside Harvest Market and tap **Livestock market**. Tap an animal to see it in 3D, choose a name and confirm the purchase. Existing animals, friendships and barn upgrades carry over.

| Animal | Coins | Daily activity | Regular sale per item |
|---|---:|---|---:|
| Hen | 35 | Gather eggs | 7 |
| Duck | 45 | Gather duck eggs | 10 |
| Sheep | 80 | Shear wool | 19 |
| Goat | 85 | Milk the goat | 19 |
| Pig | 95 | Follow clues to dig up truffles | 25 |
| Holstein | 100 | Milk the cow | 17 |
| Jersey | 125 | Collect Jersey milk | 21 |

- **My herd → Animals** shows friendship, care and chores for each animal. Tap a friend in a pasture or stall, or choose a name in the book. Every adult gets its own game each day. Find a pig's truffle in three digs for a bonus. Practice gives no goods or XP.
- **Care** offers free hay and water. Tap a pasture pump or use the Care tab to fill all troughs. Turn one harvested wheat into three portions of grain mix or one corn into five. One portion feeds the whole herd for a day. Extra portions stay in the barn.
- Water and pet an animal before collecting to get silver goods (+3 coins each). Serve grain as well, or reach three hearts, for gold (+7 coins each). The kitchen and neighbours accept milk from either breed or goats and eggs from either bird. Plain goods are used first. Pantry storage keeps grades. Missed days never harm your animals.
- **Nursery** pairs unrelated adults of the same species with at least one heart each. Name the baby when it arrives after two sleeps. It grows for another three nights before starting chores, or two with the Early trait. Expecting parents can still earn goods. A pending birth reserves one space.
- Sunny Barn holds **6 animals**, the barn wing holds **10**, and the grand barn holds **15**. Use **Farm projects** to upgrade. If you need a space, open **My herd** in town and choose a new home for an eligible grown animal. This is permanent and requires confirmation. Your three original animals always stay.

## Animal life

Tap a pasture animal in Broad Acres or choose **Menu → Animals → Visit the barn → Animal care**. Visit the stalls at any time. The herd comes in from the farmstead pastures at 7 PM.

- Fill the feeders for free each morning. Earn produce by finishing the games. Practice rounds are always available and give no items or XP.
- **Milking** — Hold Squeeze and release in the green zone. Good timing fills the pail twice as fast.
- **Egg hunt** — Look for the numbered nests with eggs before the straw covers them. Screen readers announce the nest numbers during the reveal and how many eggs you have found.
- **Shearing** — Swipe over all seven wool puffs in three strokes for a perfect round. A fast swipe also clips the puffs along its path. You can still tap each one.
- The barn games keep the board in place between actions. Idle animation follows the device’s reduced motion setting.
- Three stars earn a bonus item. At Harvest Market milk sells for 17 coins, eggs for 7 and wool for 19. Friendship also boosts your harvest at three hearts for hens and sheep, and five for cows.
- Tap your puppy or open **Menu → Animals → My animals → your dog**. **Stay home** keeps the dog by your farmhouse steps. **Follow me** calls your dog back from anywhere. This choice carries over after sleep and reloads.
- Tap your dog for outdoor fetch or choose **Puppy games** for fetch, brushing, treasure hunting, a missing glove, lost chicks and a crystal code. In **Trick school**, remember three to seven moves in sequence. The first completed routine each day earns 10 coins and builds friendship.
- **Menu → Animals → My animals** shows daily progress. Select an animal to give it a nickname. The **Gentle pace** option slows timing and shows the eggs for longer. Games give farm skill XP and each 100 XP earns 10 coins.

## A year in the valley

Tap the clock for weather and the village calendar. Each season lasts seven days. Clover Seeds offers spring radishes, peas, oats, canola, rice and grapes, summer strawberries, sunflowers, soybeans, cotton and sugarcane, autumn pumpkins, potatoes, sugar beets and barley, and winter cabbages and leeks alongside carrots, tomatoes, corn and wheat. You keep unused seeds. Rain and storms water crops automatically. Snow still needs watering.

- **Fishing** — Choose **Menu → Explore → Willow Bend**. Pick Lily Cove, Deep Water or The Reeds. Cast in green, hook when the float dips, then hold to reel and release before the line goes red. Return to the same waters to resume an unfinished catch that day.
- **Fish portraits** — Tap a fish in either journal to see it swim. Use the arrows to browse the other species. Previewing a fish leaves your catch record untouched. The Megalodon casts a shadow before it bites, then breaches and lunges with its three pulls. Reduced motion keeps the artwork still.
- **Fish journal** — Discover 28 freshwater and 22 ocean species, including 12 legends in all. Check the spot, season, hour and weather. Cast in green for legends, which can be caught once per year each. Five need the Star rod. Upgrade at Copper Tools to go from four to five and then six catches per day.
- **Village life** — Each neighbour has an annual birthday and a new request each season. Bring the requested item for coins and friendship. On the seventh day visit the fountain in town and play the lantern memory game to earn a ribbon and 25 coins.

## Motion and sound

- Tap the watering can and walk to the river with a partly empty can. The farmer dips it at the end of the dock. The meter updates when the scoop is complete. Walking away early cancels the scoop.
- Tap to start sound. Choose **Menu → System → Sounds** to switch between On, Quiet and Off. Your choice stays on this device. Preview any sound in that menu, even at bedtime. Recording credits appear below the previews, along with a retry button if any recordings fail to load.
- The sounds change near water, in the barn, at dusk and during storms. Shorter door transitions and a steady refill camera follow your device’s reduced motion setting.

## Running the game

Open the play link in a WebGL-enabled browser. The clock pauses during menus and when the page is hidden. Saves use a separate local storage key, `pennybrook.3d.farm.v1`, in each browser on each device. Clearing site data removes local progress.

This prototype uses static HTML, CSS and JavaScript. Serve the project root with any static web server. No build step is needed. Environmental recordings load separately from Wikimedia Commons. The game remains playable if they are unavailable. The farm, plants and characters are built in code. Three.js r160 is bundled under its [MIT license](THREE-LICENSE.txt).
