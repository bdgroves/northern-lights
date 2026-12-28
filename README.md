# The Night the Sky Moved

**Live: [brooksgroves.com/northern-lights](https://brooksgroves.com/northern-lights/)**

Two of us were in Iceland on March 1, 2017, and the sky put on a show. Almost ten years later the northern lights came up on a screen saver, and we wondered if a map could take us back. This is that map: a live 3D night you can stand in, look around, slide through hour by hour, and listen to.

![The Night the Sky Moved: two people hand in hand in the snow under the northern lights](og-2.jpg)

## What was measured that night

| What | Where it comes from | What it does here |
|---|---|---|
| How hard the magnetic needle swung, every 10 seconds | Leirvogur Magnetic Observatory, University of Iceland | Brightness, speed and, between satellite passes, the place of the lights |
| Ultraviolet scans of the aurora at 6:39, 8:01, 8:20 and 9:43 pm | DMSP SSUSI, Johns Hopkins APL | Where the lights were in the evening |
| A night photograph from space at 4:06 am | Suomi NPP Day/Night Band, NASA Worldview | The swirls over southwest Iceland, stood back up at their real height |
| Radio waves in space, 8:10 pm to 2:58 am | Van Allen Probes EMFISIS, University of Iowa and NASA | The real "chorus" chirps you can play |
| Ground shape, about 2 m sharp near each stop | ArcticDEM, Copernicus DEM | The land |
| Snow, rock and dark water that week | Landsat 8, Sentinel-2 | The color of the land |
| Town and farm lights | VIIRS, OpenStreetMap | The lamps and the glow on the horizon |
| 9,931 stars, the Moon and planets | d3-celestial, computed positions | The sky, minute by minute |

## What is a best guess

Nobody seems to have filmed the whole sky that night, so the exact folds and rays are a simulation that follows the measurements. The colors sit at the heights where they really form, and how bright each one gets is a choice, close to what a camera shows. The faint crackles are a re-creation of what a Finnish researcher, Unto K. Laine, has recorded on cold, still nights. The About button on the page says all of this too.

## How it works

One page, no libraries. WebGL 2 draws a map of how brightly the air glows above every spot of ground, then follows each line of sight through the air from 88 to 420 km up, tracing every point down Earth's magnetic field to that map. That is why the rays lean and meet overhead, as they do in life. The page finds the most detail your machine can draw smoothly. Press `f` to see how fast it is running.

`work/` holds the page source (`page/`), the Python that baked the ground, sky and sound, and the GitHub Actions jobs that fetched the data (`jobs/`).

By Brooks Groves, with Claude. Map data © OpenStreetMap contributors.
