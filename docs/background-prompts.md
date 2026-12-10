# Havenlicht: prompts for background textures and new photos

These are the image prompts for the textures behind the sections and for the new photo slots added in this update (footer, roof camera, notes). The site works without them: every texture is drawn in CSS for now and every photo slot shows a tinted placeholder.

**File names.** Each file starts with its prompt number, then the slot name, for example `5-footer-maas.jpg`. Save the files in `public/img/` and run `npm run build`. The build ignores the leading number, so `footer-maas.jpg` works too. Texture files (1 to 4) replace the drawn textures on every page automatically.

**Palette and mood.** Rotterdam harbour light: cold sky blue (#9CC4EA, #2F6CAE), steel and concrete greys, night blue-black (#121519), with one small warm accent at most (sodium lamp orange, a red record lamp). Overcast, low winter sun, wet surfaces. Nothing glossy or staged.

## How the pictures are cropped

- **Textures (1 to 4)** are tiled, so they must be seamless on all four edges, flat-lit and with no single feature that catches the eye. They are shown very faint (about 5 to 15% strength), so contrast should be low and even.
- **Footer (5)** is 21:9 inside an arched window: the top corners are cut away in a half circle, so the top 20% at the left and right edges is never seen. It also pans slowly (zooms to 114% and drifts a few percent with the mouse), and on phones it is cropped to 4:5, which keeps only **the middle 34% of the width**. Keep the subject in the middle third, slightly left of centre, and the top band quiet: large white headline words sit over the top-left and the bottom-right.
- **Roof camera (6)** is 3:4 in a panel that is narrow until hovered: closed, it keeps **the middle 50% of the width**. It is also a 2:1 headline pill in the contact page marquee next to the word "Press", which keeps **the middle 38% of the height**. Bold, simple subject in the middle band, no people.
- **Notes (7 to 9)** are 4:3, 4:5 and 1:1 cards that tilt in 3D and zoom to 110% on hover. Keep the subject inside the middle 70%.

## Rules for the edges

Every image fills the canvas to all four edges. No border, frame, mat, rounded corners, drop shadow, letterbox bars, vignette box, watermark, logo, signature, sparkle or text in a corner, and never a photo of a printed or framed picture. A generator's own corner watermark cannot be removed with a prompt: regenerate or use another tool, and do not save that file. If it helps, the photo script can be changed to trim a plain border as a safety net.

**Shared Avoid list (add to every prompt):** symmetry, mirrored halves, centred subject, matching pairs, tidy rows, one-point straight-on view, catalogue-perfect look, faces, people looking at the camera, blurred faces, portraits, text, letters, logos, watermark, border, frame, rounded corners, drop shadow, vignette, letterbox bars, HDR glow, oversaturated colour, italic lettering.

---

## Textures

### 1. Paper: every light section
**File:** `1-tex-paper.jpg`, 1800 x 1800, seamless tile.
Photograph of the surface of uncoated cotton rag paper, very slightly cool white with a hint of blue grey, lit by soft overcast daylight from one side. Faint long fibres and a few tiny darker flecks scattered unevenly, gentle cockling so the light varies across the sheet. COMPOSITION: shot straight down but with the light falling diagonally, so one corner is a touch brighter than the opposite one, no feature in the centre. Low contrast, even tone, seamless repeating tile. EDGE TO EDGE: the paper fills the whole canvas, no sheet edge, no table, no shadow, no border.

### 2. Tablecloth: quotes and questions sections
**File:** `2-tex-cloth.jpg`, 1280 x 1280, seamless tile.
Close photograph of an old washed cotton gingham picnic cloth in pale sky blue and off-white, checks about 4 cm, the weave visible, faded unevenly from sun and washing. A few soft creases run at an angle and one check line wanders slightly where the fabric was pulled. COMPOSITION: taken from above at a slight angle so the checks are not perfectly square to the frame, the creases off centre. Flat overcast light, low contrast. Seamless repeating tile. EDGE TO EDGE: fabric fills the canvas, no hem, no grass, no table, no border.

### 3. Reeds: bottom of the people sections
**File:** `3-tex-reed.png`, 2400 x 800, repeats sideways, transparent or pale background.
Dune grass and reeds from the Maasvlakte seen low against a white overcast sky, thin blades of different heights leaning in the wind, cool grey green with silvery tips, a few seed heads. COMPOSITION: blades clumped unevenly, denser on the left, gaps where the sky shows through, tops at uneven heights, no single blade in the middle. Very soft light, pale and faded like a high-key photograph. The left and right edges must join when repeated. EDGE TO EDGE: the grass reaches the bottom and both sides, no ground line, no border.

### 4. Night: the dark numbers and silo sections
**File:** `4-tex-night.jpg`, 1800 x 1800, seamless tile.
Extreme close-up of wet black asphalt on a Rotterdam quay at night, lit only by distant cold blue light, tiny reflective grains and a faint uneven sheen where water sits in shallow dips. Blue-black (#121519) with soft blue highlights, one faint orange glint from a far street lamp near one edge. COMPOSITION: highlights scattered unevenly, brighter towards one corner, nothing in the centre. Very low contrast, dark overall. Seamless repeating tile. EDGE TO EDGE: asphalt fills the canvas, no kerb, no border.

The dotted grid behind the festival list and the ruled lines behind the notes are drawn in code and need no photos.

---

## Photos

### 5. Footer: the Maas at dusk from the silo roof
**File:** `5-footer-maas.jpg`, 3360 x 1440 (21:9).
View from the roof of a grain silo across the Maashaven towards the Nieuwe Maas at blue hour, the water still holding the last pale light, a moored barge with one lit cabin window, cranes and a distant cable-stayed bridge on the right as small dark shapes, sodium lamps beginning to glow along the quay. COMPOSITION: camera slightly to the left of a rooftop railing corner, looking across at an angle so the quay runs diagonally from lower left, the barge sits just left of centre in the middle third, the skyline uneven and lower on the right. Top band of the frame is plain dusk sky with no detail, because white headline words sit there. Soft haze, cool blue with one warm accent from the lamps. EDGE TO EDGE: the scene fills the frame, no border, no vignette.

### 6. The roof camera
**File:** `6-silo-roof.jpg`, 1500 x 2000 (3:4).
A small cinema camera in a weatherproof housing on a steel pan-tilt head, bolted to the parapet of a concrete silo roof, pointing out over the harbour, rain drops on the housing, a thin cable taped down the parapet. Overcast morning, the river and cranes soft and out of focus behind. COMPOSITION: camera head in the middle band of the frame but turned three-quarters away, placed slightly right of centre, parapet running diagonally upward to the left, one strip of tape peeling at the corner. Also used as a small 2:1 pill next to the word "Press", so the camera must read clearly in the middle 38% of the height. No people. EDGE TO EDGE: fills the frame, no border.

### 7. Notes: De Nachtpont reaches 100,000 visitors (with people)
**File:** `7-journal-1.jpg`, 2000 x 1500 (4:3).
Inside an old Rotterdam cinema during the end credits, a few rows of the audience seen from behind and slightly above, heads and shoulders as dark shapes against the warm light of the screen, a couple leaning towards each other, one person still with a coat on. The screen glow is orange and deep blue, the image on screen soft and unreadable. COMPOSITION: seen from the back corner of the hall at an angle, seats curving away to the right, the brightest part of the screen just left of centre, empty seats breaking up the rows. Nobody faces the camera, no faces visible. EDGE TO EDGE: fills the frame, no border, no letterbox bars.

### 8. Notes: Stage One gets a water tank (with a person)
**File:** `8-journal-2.jpg`, 1600 x 2000 (4:5).
A large indoor water tank on a dark film stage, black water reflecting a row of work lights, one crew member in rubber boots seen from behind at the far edge, kneeling to check a hose, a gimbal platform half visible above. COMPOSITION: shot low from one corner of the tank so its edge runs diagonally across the lower third, reflections broken by a small ripple, the crew member small and right of centre. Cold blue light with one warm work lamp. Back turned, no face visible. EDGE TO EDGE: fills the frame, no border.

### 9. Notes: script window opens again
**File:** `9-journal-3.jpg`, 1600 x 1600 (1:1).
A desk by a tall silo window on an overcast afternoon, a short pile of printed scripts with one held by a bulldog clip, a pencil, a mug with a coffee ring beside it, daylight falling across the pages. The paper shows only soft unreadable grey lines of type. COMPOSITION: seen from above at an angle, the pile placed left of centre and slightly crooked, the mug cut by the right edge, the window light making a bright diagonal band. Muted greys and pale blue with a warm wooden desk. No readable text. EDGE TO EDGE: fills the frame, no border.

---

**People:** 7 (cinema audience from behind) and 8 (a crew member from behind at the tank). That is 2 of 9 prompts, close to the 15% rule. None of the pills or textures has people.
