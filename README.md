# Free Roam in Megat Dewa

A tribute to my hometown, Megat Dewa in Kedah, Malaysia, where I lived about 30 years ago. I'm trying to bring it back to life, for the nostalgia: the kampung roads, the paddy fields, the school, the temples, and the old house.

Ride the bicycle, or get off and walk, right in your browser. In English, Bahasa Malaysia or 中文.

![Riding past Ah Gong House, with the K106 railway bridge on the right](docs/ah-gong-house.jpg)

**[Play it here](https://megatdewa.aidaya.my/)**

## Places to find

- Ah Gong House, my old house and the starting point
- The K106 bridge over the railway, with paddy fields on both sides
- SJK(C) Pei Min and SMK Megat Dewa
- Keng Heng Beow (庆兴庙) and Wat Boonyaram (วัดบุญญาราม) in Padang Sera
- Masjid Jame' Assalam
- The rice mill with the green silos
- Hui Car Paint Workshop
- Bukit Mok Cun, with a hiking trail to a lookout below the cliff

The roads and most building positions come from real map data. The four traffic-light junctions are mapped too, but the street lamps are placed by judgement. The buildings, vehicles and people are modelled by eye, so they are likenesses and not exact copies. Some details are guesses. If you know the place better, please correct them.

## Controls

| Key | Action |
|---|---|
| W A S D or arrow keys | Ride, walk or drive. In the car, S brakes and then reverses |
| E | Get off and walk, get back on, or call the bicycle over. In the car, get out |
| C | Drive: walk to the car and get in, or call it over |
| Shift | Sprint, jog on foot, or drive faster |
| Space | Wheelie, or the handbrake in the car |
| V | View from above or first person. Scroll to zoom |
| Q | Look around with the mouse. Click, or press Q or Esc, to stop |
| Z | On top of the K106 bridge: zoom in on Alor Setar Tower |
| R | Self Ride or Self Drive. It goes straight on; tap left or right to take the next turning |
| M | Map |
| L | Bicycle light or headlights |
| B | Bell or car horn |
| N | Music on or off |
| T | Call a train |
| F | Photo mode |
| H | Kampung hunt |

The **EN / BM / 中文** button at the top opens the list of languages: English, Bahasa Malaysia and 中文. Choose **Ride, Drive or Walk** on the first page, or later under **Menu**. The **Places** button opens a list of landmarks. Pick one to go there straight away.

On a phone, turn it sideways and use the on-screen joystick and buttons. **Get out** leaves the car and **Get off** leaves the bicycle. On foot, **Bicycle** and **Car** take you back, or call them over. Choose Low graphics if it feels slow.

You can cycle, walk or drive. The cream Beetle waits near where you start and stays where you leave it. Traffic keeps to the left, and so should you. The car reaches about 90 km/h on the open road, or a little more with Shift.

Self Ride and Self Drive show their plan as a blue path on the road. With a destination set, they follow the route to it. Without one, they go straight at every junction unless you ask for a turning. Self Drive reaches 90 km/h on open roads and slows for bends, narrow roads, traffic, red lights and the crossing.

A train passes at a random time, 3 to 5 minutes after the last one. A banner appears 30 seconds before, with a button that takes you to the railway crossing to watch. Under **Menu** you can choose every 5 or 10 minutes instead, turn trains off, or call one straight away (key **T**). The times are the game's own, not the KTM timetable. At the crossing the lights flash, a bell rings and the barriers come down until the train has passed.

During Lunar New Year (5 to 20 February 2027) the village is dressed with lanterns, the yard of Keng Heng Beow has three giant dragon joss sticks, the red hall opposite is lit up, relatives and children gather in front of Ah Gong House, visitors pray and stroll at the temple, there is a barbecue in front of Hui Car Paint Workshop, and the ride opens with festive songs: 拜新年, 新年好 and 茉莉花, all traditional tunes played live by the browser. The rider wears a red silk jacket, and the Beetle gets red paper-cuts, a silk ball, small lanterns, and mandarin oranges on the dashboard.

At 00:00 on 1 January 2027, Malaysia time, fireworks go up wherever you are: a ten-second countdown, a three-minute show, then a few stray ones until 1 am. The view tilts up to the sky for the show. Press **View** to go back.

Live radio (Melody FM) is under **Menu > Music source**. It uses the station's own stream and mobile data, and is not affiliated with this project. Soft music and New Year songs need no data.

## Things to do

- **30-second tour.** It plays on your first visit and shows six places. Skip it any time, or play it again from the menu.
- **Photo mode.** Turn the camera round the rider, choose tall or wide, and take a framed picture to share or save.
- **求Datuk公.** Walk up to the red Datuk Gong shrine at Hui Car Paint Workshop. Your character kneels, bows three times and makes a wish, then a random four-digit number appears. Tap to skip ahead. It is just for fun.
- **Kampung hunt.** Ten things are hidden around the map. Get close and look at one to collect it. Find all ten for a badge. Your progress stays in your own browser.

## Visitor counter

The first page can show how many visits the site has had. [GoatCounter](https://www.goatcounter.com) does the counting. It uses no cookies and does not keep IP addresses. To set it up:

1. Make a free GoatCounter account and choose a site code.
2. In its settings, turn on **Allow adding visitor counts on your website**.
3. Put the code in `counter.js`, as `code:'your-code'`.

If you copy this project, change the code to your own, and `home` to your own address.

While the code is empty, nothing is sent and nothing is shown. Coming back within 8 hours counts as the same visit, and the number refreshes every few hours. Add `?ref=facebook` to a link you share to see how many visits it brought.

## Run it yourself

There is nothing to build. Serve the folder with any web server:

    git clone https://github.com/bryant-lim/megat-dewa
    cd megat-dewa
    python3 -m http.server 8000

Then open http://localhost:8000. Opening `index.html` directly won't work, because the page loads its map data over HTTP. You need an internet connection for three.js and the font.

## Contributing

Feel free to contribute, especially if you grew up in Megat Dewa or Padang Sera. These all help:

- Old photos, or memories of how a place used to look
- Corrections to names, colours, signs or positions
- Places that are missing
- Bug reports, and how it runs on your phone
- Code: open an issue or send a pull request

Please share only photos you took or have permission to use, and avoid ones that show people who haven't agreed to it.

### Where things are

| File | What it holds |
|---|---|
| `nav.js` | Route planning, turnings and the blue path |
| `game.js` | Riding, walking, driving, traffic, people, menus and sound |
| `world.js`, `world.json`, `hills.json` | Terrain, roads, buildings and map data |
| `rider.js`, `rider-guy.json`, `rider-girl.json` | The bicycle and riders |
| `beetle.js` | The car you can drive, and its engine sound |
| `driver.js` | What the driver's hands and feet do: steering, gears, handbrake, pedals |
| `folk.js`, `folk.json` | Villagers |
| `signals.js` | Traffic lights and street lamps |
| `cny.js` | Lunar New Year: lanterns, dragon joss sticks, family and visitors, the decorated car, songs |
| `fireworks.js` | New Year countdown and fireworks |
| `tour.js` | The 30-second tour |
| `photo.js` | Photo mode and the card for sharing or saving a picture |
| `hunt.js` | The kampung hunt and its badge |
| `wish.js` | 求Datuk公: the red shrine and its number |
| `counter.js` | Visitor counter on the first page |
| `share.jpg` | The picture shown when the link is shared |
| `music.js`, `radio.js`, `lang.js` | Background music, live radio, Chinese text |
| `train.js` | The old diesel train and its sounds |
| `crossing.js` | Barriers, lights and bell at the railway crossing |
| `mok.js` | Bukit Mok Cun: hill, cliff, trail and sign |
| `lifts.js` | Floor heights around the landmarks |
| `film.js` | Lighting, clouds and haze |
| `models.js`, `autos.js` | Trees, people, cars and motorbikes |
| `tokwan.js`, `bridge.js` | Ah Gong House and the K106 bridge |
| `grass.js` | Grass and young padi near the rider |
| `menara.js` | Alor Setar Tower on the far southern skyline, its sign and viewpoint on the K106 bridge |
| `mill.js`, `places.js`, `landmarks.js` and the rest | Landmarks |
| `tex/` | Surface textures |

## Author

Bryant Lim

## License

The code is released under the [MIT License](LICENSE), © 2026 Bryant Lim. The map data, photos and libraries listed below keep their own licenses. In particular, the map data in `world.json` comes from OpenStreetMap and stays under the ODbL.

## Credits

- Map data: © OpenStreetMap contributors (ODbL)
- Buildings and places: Overture Maps (Microsoft, Google, Meta)
- Land cover: ESA WorldCover. Elevation: SRTM via Terrain Tiles
- Surface photos: Poly Haven and ambientCG (CC0). Leaves: ez-tree (MIT)
- Lighting methods follow the guides in [code-frames/claude-3d-worlds](https://github.com/code-frames/claude-3d-worlds) (MIT)
- 3D engine: three.js (MIT). Weather: Open-Meteo
