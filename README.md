# megat-dewa
Free roam in my hometown (Megat Dewa)

A 3D bicycle ride through Megat Dewa and Padang Sera, Kedah, in the browser. Plain HTML and JavaScript, with no build step.

## Run it
Serve this folder with any static web server and open `index.html`, for example:

    python3 -m http.server 8000

Then go to http://localhost:8000. Opening the file directly will not work, because the page loads its map data over HTTP.

## Controls
- W A S D or arrow keys to ride, mouse to look, Shift to sprint, Space for a wheelie
- V view, R auto ride, B bell, M map
- On a phone: hold it sideways and use the on-screen joystick and buttons

## Credits
- Map data: OpenStreetMap contributors (ODbL)
- Buildings and places: Overture Maps (Microsoft, Google, Meta)
- Land cover: ESA WorldCover. Elevation: SRTM via Terrain Tiles
- Surface photos: Poly Haven and ambientCG (CC0). Leaves: ez-tree (MIT)
- Lighting methods follow the guides in code-frames/claude-3d-worlds (MIT)
- Weather: Open-Meteo. 3D engine: three.js (MIT)

Buildings and people are modelled by eye. They are likenesses, not exact copies.
