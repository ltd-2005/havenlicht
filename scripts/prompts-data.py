# Scene notes for every image slot. scripts/make-prompts.py turns these into docs/image-prompts.md.
# Each entry: key, caption, where it shows, subject, composition, people (True/False), optional film look key, optional pill word.

FILM_LOOK = {
    'zoutwater': ('Zoutwater (2011), a documentary about the last three shrimp cutters of Zoutkamp in winter',
                  'Look of 16mm colour negative pushed one stop: visible organic grain, soft halation on highlights, muted slate blue, wet grey and pale sand (#1C262F, #5D7183, #A9B6BD, #D9C9A8). Handheld at eye height on a 25mm lens, winter daylight and deck lamps only, salt spray on everything.'),
    'de-stille-kade': ('De Stille Kade (2014), a feature about a night watchman at a Waalhaven container terminal who hides a boy in an empty reefer container',
                       'Look of an anamorphic widescreen cinema frame (Cooke anamorphic lenses): oval bokeh, a faint horizontal flare, sodium-vapour orange light against blue-black night (#14161C, #3A3330, #C9853F, #F0C27A), wet asphalt, container stacks towering at the edges of the frame.'),
    'beton': ('Beton (2016), a black and white essay film about the post-war concrete buildings of Rotterdam and the people who clean them at dawn',
              'True black and white large-format photograph: deep charcoal to soft grey-white tones (#1D1E1C, #4A4B48, #8E8F8B, #D6D6D1), tilt-shift corrected verticals, early dawn light raking across concrete and glass. Frontal architecture, but always a little off-axis with one irregular element so it is never mirror-perfect. No colour at all.'),
    'ijsgang': ('IJsgang (2018), a feature about an old Frisian skater training his granddaughter for a race on ice that has not frozen in twenty years',
                'Look of ARRI 65mm large format: an almost colourless palette of pale sky, frost, frozen reeds and white breath (#4C6378, #8EA4B4, #C3D3DF, #EEF2F4), wide frames where people are small against flat land, soft low winter sun.'),
    'tegenwind': ('Tegenwind (2019), three short commercial films for a Utrecht bicycle maker about cycling into a force 7 headwind on Dutch dikes',
                  'Look of an 8K cinema commercial still: crisp detail with natural motion blur, low fast angles about one metre above the road, wind visible in grass, water and clothing, muted Dutch dike greens and greys (#22301D, #4D6436, #7F9A5C, #D7DCCB), heavy overcast storm light.'),
    'laagwater': ('Laagwater (2021), a drama series about a barge family stranded on the Rhine during the worst drought in a century',
                  'Look of a long telephoto zoom (200 to 290mm): flattened perspective, visible heat haze, a bleached ochre drought grade with mud, low water and pale sky in flat bands (#3E3324, #7D6646, #D0A46A, #EFE2C4), shot from the riverbank as if someone is watching.'),
    'wolkenveld': ('Wolkenveld (2023), a short film made from one camera on the roof of a grain silo in Rotterdam, pointed at the sky for a whole year',
                   'Look of a 14mm lens pointed up at the sky from a rooftop: no horizon or only a sliver of parapet, sky blues from deep to pale (#2C4F73, #5F8FBF, #8DB8E2, #E5EEF6), clouds with real volume and soft edges, a long-exposure calm.'),
    'de-nachtpont': ('De Nachtpont (2025), a feature about the last ferry across the river Maas in Rotterdam on New Year\'s Eve, when its engine dies mid-river under the fireworks',
                     'Look of a vintage anamorphic night cinema frame (Hawk 74 lenses): lit only by the ferry\'s deck lamps, phone screens and distant fireworks, deep blue-black and ember orange (#101820, #2A3A4A, #D9653B, #F3C38B), oval bokeh, wet steel deck.'),
}

S = []
def add(key, cap, where, subject, comp, people=False, look=None, pill=None):
    S.append(dict(key=key, cap=cap, where=where, subject=subject, comp=comp, people=people, look=look, pill=pill))

# ---------------------------------------------------------------- hero
add('hero-camera', 'Cinema camera cut-out for the hero', 'Home page hero: a large cut-out that overlaps the giant headline, lens pointing left, moving with the mouse.',
    'A professional digital cinema camera build seen in a clean side view with the lens pointing to the LEFT: a compact matte black body with a slightly worn finish, a large cine prime lens with engraved focus and iris scales and a geared focus ring, a rectangular matte box with short flags at the front of the lens, a top handle, a small 5-inch monitor on an arm, a follow-focus unit, two 15mm rods underneath on a baseplate, and a V-mount battery at the back. A short loop of black cable. The camera is unbranded: no logos, no model names, no readable text anywhere, only plain scale numbers on the lens.',
    'Camera viewed from about 15 degrees above and 20 degrees in front of a true side view, so the front of the lens and the matte box are slightly visible and the build has depth. The whole camera fits inside the frame with even margins of about 8% on every side, nothing touching the edges.')
add('hero-sky', 'Sky over the Maashaven', 'Home page hero: full-screen background behind the headline and the camera. On phones it fills a tall portrait screen.',
    'A dramatic but natural Rotterdam sky in late afternoon: towering cumulus clouds with bright sunlit tops and soft blue-grey undersides over a clear deep blue sky, a faint thin line of the harbour skyline (cranes and the tip of a silo) only along the very bottom 8% of the frame.',
    'Brightest cloud mass placed a little right of centre and high, open blue sky on the left, clouds thinning unevenly toward the bottom. The middle of the frame stays calm with no hard detail because the headline and the camera sit on top of it.')
add('hero-polaroid', 'De Nachtpont: the ferry', 'Home page hero: a small 4:5 print near the bottom left, linking to De Nachtpont.',
    'A small black-and-white-hulled river ferry crossing the dark river Maas at night, deck lamps glowing warm, the Erasmus bridge lit in the far background and a few distant fireworks bursting over it.',
    'Ferry seen from a quay at an angle, moving from the lower left toward the upper right, sitting slightly left of centre; the bridge is cut by the right edge; reflections break up on the water.', look='de-nachtpont')

# ---------------------------------------------------------------- home: story pills and collage
add('pill-harbour', 'Harbour', 'Home page story text: a small 2:1 pill inside the sentence "we make films about the places people pass without looking: a [harbour] at night".',
    'A Rotterdam harbour basin at night: two orange quay lamps and one dark crane reflected in black water.',
    'Bold and simple, the lamps and crane grouped just left of centre in the middle band, water filling the lower half, nothing small or busy.', pill='harbour')
add('pill-river', 'River', 'Home page story text: a small 2:1 pill inside the sentence "a [river] running dry".',
    'A low, drying river with cracked pale mud banks and a narrow band of brown water curving through, warm late light.',
    'The curve of water crosses the middle band diagonally from left to right, one stranded dark stone slightly off centre; simple shapes that read at a tiny size.', pill='river')
add('pill-sky', 'Sky', 'Home page story text: a small 2:1 pill inside the sentence "a [sky] over our own roof".',
    'A single bright white cumulus cloud against deep blue sky with a thin contrail crossing behind it.',
    'Cloud sits slightly right of centre in the middle band, contrail runs at a shallow angle; nothing else in frame.', pill='sky')
add('statement-1', 'Maren on the deck of the Hendrika, 2009', 'Home page story section: the large 4:5 photo, tilted slightly, with a hard offset shadow.',
    'A young woman documentary maker in a worn yellow oilskin jacket and knitted hat on the wet deck of a small Dutch shrimp cutter in winter, holding a 16mm camera on her shoulder, nets and rusted winches around her, grey North Sea behind.',
    'She stands right of centre seen from behind and slightly to the side at about four metres, her face turned away toward the sea and hidden by the hat and camera; the deck rail runs diagonally from lower left; a coiled rope in the lower left corner.', people=True, look='zoutwater')
add('statement-2', 'The silo from the water', 'Home page story section: a small 1:1 photo; also a 2:1 pill in the studio page marquee.',
    'The Maassilo, a huge early-20th-century concrete and brick grain silo on the Maashaven in Rotterdam, seen from a boat on the water on an overcast morning: tall pale concrete towers with rows of small windows, a brick base, a rusted loading gantry.',
    'Silo shot from low on the water at a three-quarter angle, the main tower block just right of centre, its top cut by the frame, a moored barge cutting into the lower left; the middle 50% of the height shows the most recognisable part of the building for the pill crop.')
add('statement-3', 'Harbour cranes at dawn', 'Home page story section: a 4:5 photo set behind the others; also a 2:1 pill in the studio page marquee.',
    'Three old harbour cranes on a Rotterdam quay at dawn, pale pink and blue sky, mist on the water, the cranes at different heights and angles.',
    'Cranes grouped unevenly, the tallest one slightly left of centre and leaning toward the right, the others smaller and cut by the right edge; mist band across the lower third; the middle band of the frame holds the crane arms for the pill crop.')

# ---------------------------------------------------------------- home: disciplines
add('discipline-features', 'Features: on set', 'Home page "Five kinds of film" list: the 16:10 picture that changes as you hover each kind.',
    'A feature film set at night on a Rotterdam container quay: a camera on a dolly track, a large softbox on a crane arm glowing above, wet asphalt, rows of containers.',
    'Seen from behind the dolly track at a low angle, the track running diagonally into the frame from the lower left, the glowing softbox high and slightly right of centre, containers cut by both edges.')
add('discipline-documentary', 'Documentary: on set', 'Home page "Five kinds of film" list: 16:10 hover picture.',
    'A small documentary kit on a wet ferry bench: a handheld cinema camera with a short zoom, a boom pole with a furry windshield, a battered notebook, a thermos.',
    'Close, seen from above at an angle, the camera placed left of centre and slightly crooked, the boom pole crossing diagonally to the upper right, river water blurred in the background.')
add('discipline-series', 'Series: on set', 'Home page "Five kinds of film" list: 16:10 hover picture.',
    'A 1960s Rhine barge moored at a muddy riverbank in summer, prepared as a film set: cables running from a generator on the bank, two lamp stands on the deck, washing hung on a line.',
    'Barge seen at an angle from the bank so it runs diagonally across the frame, the wheelhouse just left of centre, cables snaking in from the lower right corner.')
add('discipline-commissions', 'Commissions: on set', 'Home page "Five kinds of film" list: 16:10 hover picture.',
    'A city bicycle on a wet dike road in strong wind, a small FPV drone hovering a metre beside it, grass flattened by the wind, dark storm clouds.',
    'Low angle from the road surface, the bicycle right of centre and slightly tilted, the drone small and left of it, the dike curving away toward the upper left.')
add('discipline-shorts', 'Shorts: on set', 'Home page "Five kinds of film" list: 16:10 hover picture.',
    'A weatherproof camera housing on a pan-tilt head bolted to the concrete parapet of a silo roof, pointing straight up, rain drops on the housing, a big sky beyond.',
    'Housing placed left of centre seen from slightly below, the parapet edge running diagonally across the lower third, one cable taped down and peeling at a corner.')

# ---------------------------------------------------------------- home: voices
add('voice-1', 'Hester Wijnberg: a critic\'s notebook', 'Home page quotes: a small 1:1 thumbnail next to the critic\'s name.',
    'A small spiral notebook with dense handwritten notes and a pencil lying on the red velvet armrest of a cinema seat, lit by the glow of a screen. The writing is soft and unreadable.',
    'Notebook placed slightly right of centre and turned at an angle, the pencil crossing it diagonally, seat fabric filling the frame.')
add('voice-2', 'Anouk Brink: a festival lanyard', 'Home page quotes: a small 1:1 thumbnail next to the programmer\'s name.',
    'A festival lanyard with a blank plastic badge holder and a cinema ticket stub tucked into it, lying on a wooden table by a window with harbour light.',
    'Badge off centre to the left, the lanyard ribbon curving loosely to the upper right; the badge and ticket carry no readable text.')
add('voice-3', 'Bram Otten: a bicycle in the workshop', 'Home page quotes: a small 1:1 thumbnail next to the bike maker\'s name.',
    'A half-built steel city bicycle frame clamped in a workshop stand, hand tools on a pegboard behind it, soft daylight from a high window.',
    'Frame seen at an angle, its head tube slightly right of centre, a spanner hanging crooked on the pegboard in the upper left.')
add('voice-wide-1', 'Hester Wijnberg at a screening', 'Home page quotes: the large 4:5 picture that changes with each quote.',
    'A woman film critic in her fifties with short grey hair and a dark wool coat sitting alone in an almost empty small cinema, a notebook on her knee, the screen glowing pale blue in front of her.',
    'Seen from behind and slightly to the side, three rows back, she sits right of centre with her face toward the screen and not visible; empty red seats in uneven rows fill the lower part; the screen glow is cut by the top edge.', people=True)
add('voice-wide-2', 'Anouk Brink at a screening', 'Home page quotes: the large 4:5 picture that changes with each quote.',
    'A festival programmer in her thirties with dark curly hair tied up, wearing a festival lanyard, standing at the back of a packed seaside festival tent cinema during a screening, the audience silhouetted against the screen.',
    'Seen from behind at the back wall, she stands left of centre with her arms folded, her face toward the screen and not visible; audience heads at uneven heights in the lower third; screen light spills from the top right.', people=True)
add('voice-wide-3', 'Bram Otten at a screening', 'Home page quotes: the large 4:5 picture that changes with each quote.',
    'A bicycle maker in his forties with a beard and rolled-up work shirt watching a film projected on the white wall of his own workshop, bikes hanging from the ceiling, a few colleagues on stools.',
    'Seen from behind and to the side, he stands right of centre leaning on a workbench, face turned to the projection and not visible; hanging bike wheels cut by the top edge; projector beam crossing from the left.', people=True)

# ---------------------------------------------------------------- home: silo, notes, grow, showreel
add('hire-stage-one', 'Stage One', 'Home page silo panels (3:4), studio hire accordion (16:9), contact page marquee pill (2:1).',
    'A huge empty film stage inside an old grain hall: 14-metre-high concrete walls with traces of old grain chutes, a black gimbal floor platform in the middle, a lighting grid high above with a few lamps switched on, one shaft of daylight from a high window.',
    'Seen from a corner of the hall at a low angle, the gimbal platform slightly left of centre in the middle band, the light shaft falling diagonally from the upper right; keep the platform and the light shaft in the middle 40% of the width so the tall crop works.')
add('hire-the-grading-room', 'The grading room', 'Home page silo panels (3:4), studio hire accordion (16:9), contact page marquee pill (2:1).',
    'A dark colour grading suite: a wide grading desk with trackball panels, two calibrated monitors and a large projection screen showing a soft blue harbour image, a bias light glowing behind the screen, a mug on the desk.',
    'Seen from behind the empty chair at a three-quarter angle, the main monitor just right of centre in the middle band, the projection screen cut by the left edge; no readable text on any screen.')
add('hire-camera-kit', 'Camera kit', 'Home page silo panels (3:4), studio hire accordion (16:9), contact page marquee pill (2:1).',
    'A camera prep room: two unbranded cinema camera bodies on a grey prep table, a row of anamorphic lenses with caps off, an old 16mm film camera on a shelf, labelled flight cases on the floor.',
    'Table seen at an angle so it runs diagonally, the nearer camera body slightly left of centre in the middle band, lenses grouped unevenly, one case lid open at the right edge; labels blank.')
add('silo-roof', 'The roof camera', 'Home page silo panels (3:4, narrow until hovered); contact and studio page marquee pills (2:1).',
    'A small cinema camera in a weatherproof housing on a steel pan-tilt head, bolted to the parapet of a concrete silo roof and pointing out over the harbour, rain drops on the housing, a thin cable taped down the parapet; river and cranes soft and out of focus behind on an overcast morning.',
    'Camera head turned three-quarters away and placed slightly right of centre in the middle band, parapet rising diagonally to the left, one strip of tape peeling at the corner; the camera must read clearly in the middle 38% of the height for the pill crop.')
add('journal-1', 'De Nachtpont reaches 100,000 visitors', 'Home page notes: a 4:3 card that tilts in 3D on hover.',
    'Inside an old Rotterdam cinema during the end credits: a few rows of the audience seen from behind and slightly above, heads and shoulders as dark shapes against the warm light of the screen, a couple leaning toward each other, one person still in a coat; the image on screen is soft orange and deep blue and unreadable.',
    'Seen from the back corner of the hall at an angle, seats curving away to the right, the brightest part of the screen just left of centre, empty seats breaking up the rows. Nobody faces the camera.', people=True)
add('journal-2', 'Stage One gets a water tank', 'Home page notes: a 4:5 card that tilts in 3D on hover.',
    'A large indoor water tank on a dark film stage, black water reflecting a row of work lights, one crew member in rubber boots kneeling at the far edge checking a hose, a gimbal platform half visible above.',
    'Shot low from one corner of the tank so its edge runs diagonally across the lower third, reflections broken by a small ripple, the crew member small and right of centre with their back turned.', people=True)
add('journal-3', 'Script window opens again', 'Home page notes: a 1:1 card that tilts in 3D on hover.',
    'A desk by a tall silo window on an overcast afternoon: a short pile of printed scripts held by a bulldog clip, a pencil, a mug with a coffee ring, daylight falling across the pages. The pages show only soft unreadable grey lines of type.',
    'Seen from above at an angle, the pile placed left of centre and slightly crooked, the mug cut by the right edge, window light making a bright diagonal band.')
add('de-nachtpont-wide', 'De Nachtpont: the ferry under fireworks', 'Home page closing scene: starts as a small window between two words and grows to fill the whole screen (zoomed to 130%), with a headline and button over the left side. On phones it fills a tall portrait screen.',
    'A small river ferry drifting with its engine dead in the middle of the wide river Maas at midnight on New Year\'s Eve, its deck lamps glowing, the Erasmus bridge and the Rotterdam skyline behind it with fireworks bursting in many colours above, smoke drifting, reflections shattered on the water.',
    'Ferry small and slightly right of centre, seen from water level at an angle; fireworks clustered unevenly over the right half; the left third is darker river and sky because white text sits there. Keep the ferry inside the middle 25% of the width for the phone crop.', look='de-nachtpont')
add('showreel', 'Showreel 2026, 2 min 10 sec', 'Home page: the poster frame of the showreel video window (16:9).',
    'A cinema projector beam cutting through haze in a dark screening room, dust motes visible in the beam, the edge of a lit screen at one side.',
    'Beam entering from the upper left and crossing diagonally, its brightest point slightly right of centre, the screen edge cut by the right side of the frame.')

# ---------------------------------------------------------------- banners
add('cta-work', 'Stage One, lit for a night scene', 'Work page closing banner: full width, white headline over the left half. On phones a tall crop.',
    'The film stage inside the silo lit for a night scene: a built section of a ferry deck on a gimbal, wet with rain machines, practical deck lamps glowing orange, blue moonlight from a large soft source, haze in the air, the concrete walls barely visible.',
    'Set piece placed right of centre and seen at an angle, the left half darker and calmer for the headline, rain streaks catching light in the upper right.')
add('film-cta', 'The Maashaven from the silo roof', 'Every film page: closing banner, full width, white headline over the left half. On phones a tall crop.',
    'View from the roof of the Maassilo over the Maashaven basin on a clear cold morning: moored barges, the curve of the quay, Rotterdam high-rises and the Erasmus bridge in the distance.',
    'Camera slightly to the right of the roof edge, quay curving from lower right into the middle, the barges grouped just right of centre, the left third open sky and water for the headline.')
add('cta-studio', 'View from the sixth floor over the Maashaven', 'Studio page closing banner (16:9, white headline over the left half) and a 2:1 pill in the studio page marquee.',
    'View through a large old steel-framed industrial window on the sixth floor of the silo, looking down at the Maashaven in soft grey rain: barges, cranes, the quay, rain drops on the glass.',
    'Window frame bars off-axis, one vertical bar cutting the left third, the view centred slightly right; the middle band holds the barges for the pill crop.')

# ---------------------------------------------------------------- footer
add('footer-maas', 'The Maas at dusk from the silo roof', 'Every page: footer picture in an arched 21:9 window (top corners cut in a half circle), slowly panning and zooming to 114%. Large white headline words overlap the top left and bottom right. On phones it is cut to 4:5.',
    'View from the roof of a grain silo across the Maashaven toward the Nieuwe Maas at blue hour: water still holding the last pale light, a moored barge with one lit cabin window, cranes and a distant cable-stayed bridge as small dark shapes on the right, sodium lamps starting to glow along the quay.',
    'Camera slightly left of a rooftop railing corner, looking across at an angle so the quay runs diagonally from the lower left; the barge just left of centre in the middle third; the skyline uneven and lower on the right; the top band of the frame is plain dusk sky with no detail because headline words sit there.')

# ---------------------------------------------------------------- studio page
add('studio-silo', 'The Maassilo from across the water', 'Studio page: the wide 21:9 header image with slow parallax; also a 2:1 pill in the studio marquee.',
    'The Maassilo grain silo on the Maashaven in Rotterdam seen from across the water at blue hour: long pale concrete and brick facade, rows of small lit windows on the sixth floor, a rusted gantry, its reflection in the still basin.',
    'Building runs across the frame at an angle so it gets lower to the right, the lit sixth-floor windows slightly left of centre, water filling the lower third.')
add('process-develop', 'Develop: in the studio', 'Studio page "How a film gets made" stacked cards: a 4:3 picture.',
    'A large wall in the studio covered with location photos, index cards and string, a long table below with maps of the river, coffee cups and a desk lamp.',
    'Wall seen at an angle, the densest cluster of cards just left of centre, the table edge running diagonally across the bottom; no readable text.')
add('process-shoot', 'Shoot: in the studio', 'Studio page stacked cards: a 4:3 picture.',
    'A cinema camera on a tripod on a windy quay at dawn, rain cover half on, a director\'s monitor on a stand beside it, wet cables on the cobbles.',
    'Camera right of centre seen from behind and slightly to the side, monitor cut by the left edge, the quay running away to the upper left.')
add('process-finish', 'Finish: in the studio', 'Studio page stacked cards: a 4:3 picture.',
    'An editing room at night: a wide desk with a keyboard, a jog wheel and a timeline on the monitor as soft coloured bars, headphones on the desk, the silo window behind showing harbour lights.',
    'Desk seen from the side at an angle, the main monitor slightly left of centre, headphones crooked at the front right; no readable text on screen.')
TEAM = [
    ('team-maren-okkerse', 'Maren Okkerse', 'a woman in her early forties with short dark blond hair and a navy work jacket, director and co-founder', 'standing at the silo window with a handheld camera resting on her shoulder, looking out over the harbour'),
    ('team-sem-veldhuis', 'Sem Veldhuis', 'a tall man in his forties with a grey beanie and a worn canvas jacket, cinematographer and co-founder', 'adjusting a camera on a tripod on the silo roof, wind in his jacket'),
    ('team-noor-el-idrissi', 'Noor El Idrissi', 'a woman in her late thirties with long black hair in a low knot and a camel coat, producer', 'walking along the quay below the silo with a folder under her arm and a phone at her ear'),
    ('team-yara-doesburg', 'Yara Doesburg', 'a woman in her thirties with a short auburn bob and a big knitted cardigan, writer', 'sitting at a desk by a tall window, writing in a notebook, a stack of scripts beside her'),
    ('team-tjeerd-halsema', 'Tjeerd Halsema', 'a man in his fifties with grey hair and glasses pushed up on his head, editor', 'leaning toward two monitors in a dark editing room, a hand on a jog wheel'),
    ('team-fenna-kooistra', 'Fenna Kooistra', 'a woman in her forties with a long grey-blond braid, colourist', 'sitting at a grading desk with her hands on the trackball panels, a soft blue image on the big screen in front of her'),
    ('team-daan-oosterhout', 'Daan Oosterhout', 'a man in his thirties with headphones around his neck and a wool sweater, sound recordist', 'fixing a small microphone inside a wooden birdhouse on the silo roof'),
    ('team-ricardo-martis', 'Ricardo Martis', 'a man in his forties with close-cut dark curly hair and paint on his work trousers, production designer', 'measuring a timber frame of a set piece on the stage floor with a tape measure'),
]
for key, name, who, doing in TEAM:
    add(key, f'{name} at work', 'Home page people section and studio page team grid: a 4:5 card that tilts in 3D on hover; on the studio page a short bio slides up over the bottom third. Also shown on the film pages where they worked.',
        f'{who[0].upper() + who[1:]}, {doing}. Candid working moment in the Havenlicht studio, a converted grain silo in Rotterdam.',
        'Seen from behind or from the side at a distance, face turned away and not visible, body slightly right of centre and cropped at the hips or knees; the working detail (hands, tool or screen) in the middle band; the bottom third calmer because text slides over it on hover.', people=True)

# ---------------------------------------------------------------- films
FILM = {
 'zoutwater': dict(
   cover=('Zoutwater: key still', 'A lone wooden-and-steel shrimp cutter with tall outriggers raised, moored in the small grey harbour of Zoutkamp in winter, a dusting of sleet on the deck, gulls on the quay posts.', 'Cutter at an angle from the quay, its wheelhouse slightly right of centre, outriggers reaching up toward the top left, empty mooring posts in an uneven row in the lower left.'),
   s1=('Opening scene', 'A shrimp cutter leaving the harbour mouth before dawn into a rough grey sea, deck lamps on, spray over the bow.', 'Boat small and left of centre, heading toward the upper right, the harbour light on its pole cut by the right edge.'),
   s2=('Close-up', 'Close-up of a heap of fresh grey shrimp in a sorting tray on a wet steel deck, a rubber-gloved hand edge at one side, steam rising from a boiling kettle.', 'Tray seen from above at an angle, the shrimp heap slightly right of centre, the glove cut by the left edge.'),
   s3=('The location', 'The nearly empty fishing harbour of Zoutkamp in winter: a long quay with only three cutters, closed fish auction sheds, puddles.', 'Quay running diagonally from lower left to the middle right, the three boats at uneven spacing, the sheds low on the horizon.'),
   s4=('Wide', 'A cutter far out on the Wadden Sea under a huge pale winter sky, mud flats showing in the distance, a line of birds.', 'Boat tiny and left of the middle, the horizon low at about one third from the bottom, birds in a broken line to the right.'),
   s5=('Night', 'A cutter wheelhouse at night from outside: its green-lit windows, a VHF radio glow, rain running down the glass, the dark sea beyond.', 'Window seen at an angle, the brightest pane right of centre, rain streaks crossing diagonally.'),
   s6=('Final shot', 'An empty mooring berth in the harbour on a still grey morning, a slack rope in the water, a for-sale sign blank on a post.', 'Berth seen from the quay edge, the rope curving from the lower right corner, the post left of centre; sign without text.'),
   story=('the main character', 'An old fisherman in a faded orange oilskin and rubber boots coiling rope on the deck of his cutter, sleet in the air.', 'Seen from behind at about three metres, he is bent over the rope slightly left of centre, his face hidden, the outrigger cable crossing the top right.', True),
   bts1=('behind the scenes', 'A borrowed 16mm Aaton-style film camera wrapped in a plastic rain bag, lying on a bunk in the cramped forepeak of a fishing boat beside film cans and a sleeping bag.', 'Camera slightly right of centre on the bunk, the curved hull planks running diagonally, a porthole of grey light in the top left.'),
   bts2=('on set', 'Rolls of exposed 16mm film in grey cans stacked on a wet chart table in a cutter wheelhouse, a grease pencil, a mug.', 'Seen from above at an angle, the cans grouped unevenly left of centre, the chart under them blurred and unreadable.')),
 'de-stille-kade': dict(
   cover=('De Stille Kade: key still', 'A single refrigerated shipping container standing slightly apart at the foot of a towering stack of containers on a night terminal, its doors a few centimetres open with a thin line of warm light inside, sodium lamps above, wet ground.', 'Container just right of centre seen at an angle, the stacks rising out of frame at the left edge, the line of light inside the door the brightest point; a long puddle reflection in the lower left.'),
   s1=('Opening scene', 'A container terminal at night seen from above: rows of stacked containers, straddle carriers parked, sodium lamps making pools of orange on wet asphalt.', 'High angle, the rows running diagonally across the frame, one lit straddle carrier slightly left of centre.'),
   s2=('Close-up', 'Close-up of a watchman\'s torch, a ring of keys and a worn logbook on the dashboard of a small security van at night, the windscreen wet, terminal lights blurred outside.', 'Torch and keys grouped slightly right of centre, the logbook edge cut by the bottom, bokeh lights in the upper left.'),
   s3=('The location', 'A narrow corridor between container stacks at night, wet, the end lit orange by a single lamp.', 'Corridor seen from slightly off its axis so one wall dominates the left, the lit end right of centre, a puddle in the foreground.'),
   s4=('Wide', 'The Waalhaven container terminal at blue hour seen from across the water: gantry cranes, stacks of containers, a ship being loaded.', 'Cranes at uneven heights spread across the right two thirds, the ship slightly left of centre, water in the lower third.'),
   s5=('Night', 'The inside of an empty reefer container lit by a small battery lamp: a sleeping bag, a backpack, a few drawings taped to the ribbed steel wall.', 'Seen from the half-open door at an angle, the lamp glow left of centre, the corrugated wall running diagonally; drawings simple and childlike with no text.'),
   s6=('Final shot', 'A security cabin at the terminal gate at sunrise, its door open, an empty chair outside, the first daylight turning the sky pale.', 'Cabin right of centre seen at an angle, the chair crooked, the gate barrier crossing the left side.'),
   story=('the main character', 'A night watchman in his sixties in a dark security uniform jacket and woollen hat, walking his round between container stacks, torch in hand, under sodium light.', 'Seen from behind at about five metres, he walks slightly left of centre away from camera, his face not visible, the torch beam on the wet ground ahead.', True),
   bts1=('behind the scenes', 'A large softbox hanging from a crane arm over a container terminal set at night, glowing soft white against the orange-lit stacks.', 'Softbox high and slightly right of centre, the crane arm reaching in diagonally from the lower left.'),
   bts2=('on set', 'An anamorphic cinema lens and a director\'s monitor on a rolling cart beside a container at night, cables on the wet ground.', 'Cart left of centre at an angle, monitor showing a soft orange image, the container wall filling the right side.')),
 'beton': dict(
   cover=('Beton: key still', 'A tall post-war concrete office building in Rotterdam at dawn, rows of identical windows, one window lit on a middle floor, a window-cleaning gondola hanging halfway down the facade.', 'Facade seen almost frontally but slightly off-axis, the gondola just right of centre in the middle band, the building cut by the top edge, the street at the very bottom.'),
   s1=('Opening scene', 'An empty post-war shopping arcade at dawn, concrete canopy, closed shop windows, a lone street lamp still on.', 'Arcade seen at a slight angle, the canopy line running across the upper third, the street lamp just right of centre.'),
   s2=('Close-up', 'Close-up of a wet squeegee pressed against a large glass window, the reflection of a concrete tower in the glass.', 'Squeegee blade slightly left of centre, crossing diagonally, the reflection bending across the right side.'),
   s3=('The location', 'A concrete stairwell inside a 1950s Rotterdam building, light from a tall window falling across the steps.', 'Seen from a landing at an angle, the stairs rising to the upper left, the light band crossing right of centre.'),
   s4=('Wide', 'A post-war Rotterdam boulevard at dawn with modernist concrete buildings on both sides, no traffic, wet road.', 'Seen slightly off the centre line of the street, the taller building on the left, the vanishing point a little right of centre.'),
   s5=('Night', 'A brutalist concrete apartment block at night with a few scattered lit windows, a cleaner\'s trolley at the entrance.', 'Block seen at an angle, lit windows unevenly spread, the trolley small and right of centre at the bottom.'),
   s6=('Final shot', 'The top of a concrete tower catching the first sun while the city below is still in shadow.', 'Tower top slightly right of centre, sky filling the upper left, the shadowed rooftops along the bottom.'),
   story=('the main character', 'A 1950s concrete office building in Rotterdam, the "main character" of the film, its facade with deep concrete window frames catching raking dawn light.', 'Facade seen from below at an angle, a vertical band of windows slightly right of centre, the sky cut by the top edge.', False),
   bts1=('behind the scenes', 'A large-format digital camera with a tilt-shift lens on a heavy tripod in an empty concrete plaza at dawn, a spirit level on top.', 'Camera left of centre seen from behind and to the side, the plaza paving lines running diagonally, a concrete building soft in the background.'),
   bts2=('on set', 'A field recorder and a microphone on a stand in an empty concrete corridor, cable running along the floor.', 'Mic stand right of centre, the corridor receding to the upper left at an angle.')),
 'ijsgang': dict(
   cover=('IJsgang: key still', 'A frozen Frisian canal at dawn lined with frosted reeds, a pair of old wooden-and-steel speed skates lying on the ice, a village church tower small on the horizon.', 'Skates just left of centre seen low from the ice surface, the canal curving away to the upper right, reeds uneven along both banks.'),
   s1=('Opening scene', 'A canal behind a farmhouse in winter with thin grey ice, a wooden plank laid across it, mist over the flat fields.', 'Canal running diagonally from lower left, the plank slightly right of centre, the farmhouse cut by the right edge.'),
   s2=('Close-up', 'Close-up of a hand-sharpened skate blade on a wooden block, ice crystals on the blade, a whetstone beside it.', 'Blade crossing diagonally, its sharpest gleam slightly right of centre.'),
   s3=('The location', 'A small Frisian village street in winter: brick houses, a bakery, a bicycle against a wall, frost on the roofs.', 'Street seen at an angle, curving to the right, the bicycle small and left of centre.'),
   s4=('Wide', 'A vast frozen lake in Norway with a tiny figure-less ice track marked by small posts, mountains soft in the distance.', 'Track curving across the lower third from the left, the posts at uneven intervals, mountains low on the horizon.'),
   s5=('Night', 'The cold store of a village dairy at night lit by blue fluorescent light, frost on stainless steel tanks, an improvised short ice track on the floor.', 'Seen from the door at an angle, the ice track running diagonally, the brightest tank right of centre.'),
   s6=('Final shot', 'A frosted Frisian landscape at sunrise with fresh black ice on a wide canal, hoar frost on every reed and branch.', 'Canal curving from the lower right into the middle, the sun low and slightly left of centre behind thin mist.'),
   story=('the main character', 'An old man in a long dark wool coat and a girl of about twelve in a red knitted hat standing side by side on the bank of a frozen canal, looking at the ice.', 'Seen from behind at about six metres, both small and slightly left of centre, the girl a step ahead of the man, faces not visible, the canal and white fields filling the frame.', True),
   bts1=('behind the scenes', 'A camera sled on runners with a large-format cinema camera mounted low, parked on a frozen lake, towing rope coiled beside it.', 'Sled right of centre seen at an angle, rope curving from the lower left, white lake and sky beyond.'),
   bts2=('on set', 'A rebuilt section of Frisian canal bank on the shore of a Norwegian lake: wooden posts, a small bridge and reeds, snowy mountains behind.', 'Bridge slightly left of centre, the bank running diagonally, mountains cut by the top edge.')),
 'tegenwind': dict(
   cover=('Tegenwind: key still', 'A single city bicycle lying on its side on the grass verge of a long Dutch dike road in a gale, grass flattened, storm clouds racing, a lone wind turbine in the distance.', 'Bicycle slightly left of centre seen low from the road, the dike road running diagonally toward the upper right, the turbine small on the horizon at the right.'),
   s1=('Opening scene', 'A wet dike road at early dawn in strong wind, rain blowing sideways, a single red rear light far ahead.', 'Road running from the lower left toward the middle right, the light small and right of centre.'),
   s2=('Close-up', 'Close-up of a bicycle front wheel and wet handlebar grips in the rain, water spraying off the tyre.', 'Wheel hub slightly right of centre, spray crossing diagonally.'),
   s3=('The location', 'The long straight Afsluitdijk causeway between the sea and the lake under a heavy sky, the cycle path beside the road.', 'Causeway running diagonally from lower left, the sea on the right side choppy and grey.'),
   s4=('Wide', 'Flat Dutch polder land in a storm, rows of poplar trees bending in the wind, a dike road crossing the frame.', 'Trees grouped unevenly on the left, the road crossing at a low angle, sky filling the top two thirds.'),
   s5=('Night', 'A bicycle lamp beam on a dark wet country road at night, rain streaks in the light.', 'Beam spreading from the lower left toward the right of centre, a road sign post blank and crooked at the edge.'),
   s6=('Final shot', 'A city bicycle parked against a brick wall at sunset after a storm, the wall still wet, the sky clearing gold and blue.', 'Bike right of centre at an angle, the wall running diagonally, light from the left.'),
   story=('the main character', 'A grandmother in her seventies in a long raincoat and headscarf riding an upright city bicycle into a strong headwind on the Afsluitdijk.', 'Seen from behind and slightly to the side at about eight metres, she is just left of centre leaning into the wind, face not visible, her coat flapping, the causeway stretching ahead.', True),
   bts1=('behind the scenes', 'A small FPV racing drone with a camera resting on a wet road beside a hard case with spare batteries, a dike behind.', 'Drone right of centre at an angle, the case cut by the left edge.'),
   bts2=('on set', 'An anemometer on a pole on top of a dike in a storm, a camera case and a thermos at its foot, grass flattened.', 'Pole slightly left of centre leaning a little, clouds racing diagonally.')),
 'laagwater': dict(
   cover=('Laagwater: key still', 'A long black-and-red 1960s Rhine cargo barge stranded on a sandbank at a bend of the river in a drought, the water far below its usual level, cracked mud around it, heat haze.', 'Barge running diagonally from the lower left toward the middle right, its wheelhouse slightly right of centre, exposed riverbed in the foreground, the far bank in flat haze.'),
   s1=('Opening scene', 'The Rhine at its lowest level in summer: wide exposed sand and gravel banks, a narrow channel of water, a buoy lying on dry ground.', 'Channel curving through the middle, the stranded buoy slightly left of centre, haze flattening the far bank.'),
   s2=('Close-up', 'Close-up of a heavy padlock and chain on a sealed cargo hatch of a barge, paint flaking, sun-baked.', 'Padlock slightly right of centre, the chain crossing diagonally.'),
   s3=('The location', 'A river bend near the German border with a church spire and a few houses on the far bank, very low water, haze.', 'Bend curving from right to left, the spire small and left of centre.'),
   s4=('Wide', 'A long telephoto view of the barge stuck in the river, compressed against fields and power pylons in heat haze.', 'Barge small just right of centre, pylons in an uneven line across the top third.'),
   s5=('Night', 'The barge\'s wheelhouse lit from inside at night, the low river reflecting a few lights, crickets-and-heat summer night.', 'Wheelhouse left of centre, its reflection broken on the water, the dark bank across the top.'),
   s6=('Final shot', 'The first rain falling on the dry riverbed, dark spots on the sand, a heavy grey sky over the stranded barge in the distance.', 'Rain spots in the foreground, the barge small and right of centre in the background.'),
   story=('the main character', 'A barge skipper in his fifties in a faded blue work shirt, standing on the deck of his stranded barge looking at the low river with his hands on his hips.', 'Seen from behind at about six metres, telephoto, slightly right of centre, face not visible, the river and far bank flattened behind him.', True),
   bts1=('behind the scenes', 'A cinema camera with a very long zoom lens on a heavy tripod on a riverbank in heat haze, a sun umbrella clamped to the tripod.', 'Camera left of centre seen from the side, the lens pointing to the right toward the river.'),
   bts2=('on set', 'The rebuilt wheelhouse interior of an old barge used as a set: wooden wheel, brass instruments, a family photo frame (blank), lamp stands outside the windows.', 'Wheel slightly right of centre at an angle, window light from the left.')),
 'wolkenveld': dict(
   cover=('Wolkenveld: key still', 'Looking straight up from a rooftop into a sky full of towering cumulus clouds lit gold on their edges, a flock of starlings making a dark curving shape across them.', 'Brightest cloud slightly right of centre, the starling flock curving from the lower left toward the upper middle; no horizon.'),
   s1=('Opening scene', 'Straight up into a clear pale winter sky at dawn with a single crossing pair of contrails.', 'Contrails crossing slightly left of centre at uneven angles.'),
   s2=('Close-up', 'Close-up of rain drops beading on the glass dome of a weatherproof camera housing, the sky reflected in it.', 'Dome slightly right of centre, drops uneven.'),
   s3=('The location', 'The flat concrete roof of a grain silo with a small camera housing and a wooden birdhouse on the parapet, harbour beyond.', 'Housing left of centre, birdhouse to its right at a different height, parapet running diagonally.'),
   s4=('Wide', 'Straight up into a dramatic storm sky, dark shelf cloud on one side and bright blue on the other.', 'Edge of the shelf cloud crossing diagonally, the bright gap right of centre.'),
   s5=('Night', 'Straight up into the night sky over a city: orange city glow at the edges, a few stars, a passing aeroplane light trail.', 'Light trail crossing slightly left of centre, glow stronger in one corner.'),
   s6=('Final shot', 'Fireworks seen from directly below, bursts opening against smoke on New Year\'s night.', 'Biggest burst slightly right of centre, smaller ones scattered unevenly.'),
   story=('the main character', 'The sky over Rotterdam as the main character: a slow-moving mass of mid-level altocumulus clouds forming a wavy pattern, lit soft pink.', 'Pattern flowing diagonally, the densest part slightly left of centre; no horizon.', False),
   bts1=('behind the scenes', 'A wooden birdhouse with a small microphone hidden in its opening, on a silo roof parapet, a cable taped along the concrete.', 'Birdhouse right of centre at an angle, cable running from the lower left.'),
   bts2=('on set', 'A laptop on a folding table on the silo roof showing a grid of tiny sky frames (soft, unreadable), a hard drive and a coffee cup.', 'Laptop slightly left of centre at an angle, the sky behind it.')),
 'de-nachtpont': dict(
   cover=('De Nachtpont: key still', 'A small river ferry stopped in the middle of the dark river Maas at New Year\'s Eve midnight, deck lamps glowing, fireworks bursting over the Erasmus bridge behind it, smoke drifting.', 'Ferry slightly left of centre seen from water level at an angle, fireworks clustered over the upper right, reflections breaking up on the water; keep the ferry inside the middle 25% of the width.'),
   s1=('Opening scene', 'The Katendrecht ferry landing at night before the last crossing: a ramp, a lit timetable board (blank), wet cobbles, the ferry waiting.', 'Ramp running diagonally from the lower left, the ferry right of centre.'),
   s2=('Close-up', 'Close-up of a phone screen lighting a gloved hand on a ferry railing at night, the screen content soft and unreadable, fireworks reflected in the wet rail.', 'Hand and phone slightly right of centre, the rail crossing diagonally.'),
   s3=('The location', 'The river Maas at night from the ferry deck: the Erasmus bridge lit, the skyline, the black water.', 'Bridge running diagonally across the upper right, the deck rail cutting the lower left.'),
   s4=('Wide', 'A wide view of the river at midnight with the tiny ferry adrift, the city skyline lit and full of fireworks.', 'Ferry tiny and left of centre, fireworks spread unevenly over the right two thirds.'),
   s5=('Night', 'The ferry\'s small wheelhouse lit by a single warm lamp, an engine warning light glowing red, rain on the glass.', 'Lamp left of centre, the red warning light right of centre at a different height.'),
   s6=('Final shot', 'The ferry drifting toward the quay at first light on New Year\'s morning, smoke from the fireworks still hanging over the river.', 'Ferry right of centre, the quay running in from the left, pale mist across the middle.'),
   story=('the main character', 'Nine strangers on the open deck of a small ferry at midnight, standing apart in small uneven groups in winter coats, watching the fireworks over the city.', 'Seen from behind at the stern, the passengers spread unevenly with the largest group slightly right of centre, all facing the fireworks so no faces are visible, deck lamps warm on their shoulders.', True),
   bts1=('behind the scenes', 'A full-size ferry deck set built on a large gimbal platform on a film stage, wet, lit by practical lamps, the stage walls dark around it.', 'Set seen from a corner at an angle, the gimbal\'s hydraulic legs visible underneath, the deck slightly right of centre.'),
   bts2=('on set', 'A cinema camera on a stabiliser rig resting on a ferry bench on the set, rain machine nozzles overhead, wet deck.', 'Camera left of centre at an angle, the nozzles in an uneven row across the top.')),
}
for slug, d in FILM.items():
    title = {'zoutwater': 'Zoutwater', 'de-stille-kade': 'De Stille Kade', 'beton': 'Beton', 'ijsgang': 'IJsgang', 'tegenwind': 'Tegenwind', 'laagwater': 'Laagwater', 'wolkenveld': 'Wolkenveld', 'de-nachtpont': 'De Nachtpont'}[slug]
    c = d['cover']
    add(f'{slug}-cover', c[0], f'{title}: the full-screen header of its film page (fills a tall portrait screen on phones), its card in the home gallery and the work page, the festival list preview, "More films" cards, and a 2:1 pill in the home and work marquees next to the film\'s name or a subject word.', c[1], c[2], look=slug, pill=title)
    for i in range(1, 7):
        s = d[f's{i}']
        where = f'{title} film page: still {i} of 6 in the stills carousel (opens full screen on click).'
        if i == 1: where = f'{title} film page: the wide photo under the story chapter and still 1 of the carousel; also a 2:1 pill in the film page marquee' + (' and in the festival marquee on the home page.' if slug in ('de-stille-kade', 'ijsgang', 'laagwater', 'de-nachtpont') else '.')
        elif i <= 4: where += ' Also a 2:1 pill in the film page marquee.'
        add(f'{slug}-still-{i}', f'{title}: {s[0]}', where, s[1], s[2], look=slug, pill=(title if i <= 4 else None))
    st = d['story']
    add(f'{slug}-still-story', f'{title}: {st[0]}', f'{title} film page: the tall 3:4 picture beside the story text, with slow parallax.', st[1], st[2], people=st[3], look=slug)
    for n in (1, 2):
        b = d[f'bts{n}']
        add(f'{slug}-bts-{n}', f'{title}: {b[0]}', f'{title} film page: picture {n} of the behind-the-scenes collage under the story.', b[1], b[2], look=slug)

# Pictures that also appear as 2:1 pills in a marquee, with the word or words they sit next to.
PILLS = {
    'hire-stage-one': 'the word "Scripts" on the contact page and the name "Sem" on the studio page',
    'hire-the-grading-room': 'the word "Commissions" on the contact page and the name "Yara" on the studio page',
    'hire-camera-kit': 'the words "Stage hire" on the contact page and the name "Fenna" on the studio page',
    'silo-roof': 'the word "Press" on the contact page and the name "Daan" on the studio page',
    'studio-silo': 'the name "Maren"', 'statement-2': 'the name "Noor"', 'statement-3': 'the name "Tjeerd"', 'cta-studio': 'the name "Ricardo"',
}
for s in S:
    if s['key'] in PILLS: s['pill'] = PILLS[s['key']]

# ---------------------------------------------------------------- 60-photo budget (2026-12-10)
# The site shows 60 photos, each at most twice across all pages. Keep only the slots the build still uses
# and describe where each one now appears.
import json as _json, os as _os
_uses = _json.load(open(_os.path.join(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__ if '__file__' in globals() else 'scripts/x'))), 'docs', 'image-uses.json')))
_keep = set(_uses) | {'hero-camera'}
S[:] = [s for s in S if s['key'] in _keep]
_by = {s['key']: s for s in S}
def _set(key, **kw): _by[key].update(kw)

_set('hero-sky', where='Home page hero: full-screen background behind the headline and the camera (a tall portrait screen on phones); also a 2:1 pill in the home page story sentence.', pill='the word "sky" in the home page sentence "a sky over our own roof"')
_set('de-nachtpont-wide', where='Home page closing scene: starts as a small window between two words and grows to fill the whole screen, with a headline over the left side (a tall portrait screen on phones); also the small 4:5 print in the home page hero.', people=True,
     subject=_by['de-nachtpont-wide']['subject'] + ' A handful of passengers stand at the ferry rail as tiny dark silhouettes, seen from far away with their backs half turned.')
_set('showreel', cap='A river running dry', where='Home page: the poster frame of the showreel video window (16:9); also a 2:1 pill in the home page story sentence.',
     subject='The river Rhine in a summer drought, shot like a still from our showreel: a wide pale sandbank where the water should be, a thin channel of brown water, a moored empty barge sitting low and tilted on the mud, cracked dry mud in the foreground, hazy bleached sky.',
     comp='Seen from a high riverbank at an angle, the channel curving from the lower left toward the upper right, the barge slightly right of centre in the middle band so it reads in the pill crop; the far bank soft in heat haze.',
     pill='the word "river" in the home page sentence "a river running dry"')
_set('statement-1', cap='The deck of the Hendrika, 2009', where='Home page story section: the large 4:5 photo, tilted slightly, with a hard offset shadow; also a 2:1 pill in the work page marquee.', people=False,
     subject='The wet deck of the Hendrika, a small old Dutch shrimp cutter, at its winter quay in 2009: nets heaped on the deck, rusted winches, a worn yellow oilskin jacket hung on a hook, and a battered 16mm film camera in an open case on a coil of rope, grey North Sea light.',
     comp='Seen from the wheelhouse step at a three-quarter angle, the camera case slightly right of centre in the middle band, the deck rail running diagonally from the lower left, the sea a soft grey band behind; nothing mirrored, one net spilling over the edge.',
     pill='the space between the film names "IJsgang" and "Tegenwind" in the work page marquee')
_set('statement-2', where='Home page story section: a small 1:1 photo; also the wide 21:9 header photo of the studio page.', pill=None,
     comp='Silo shot from low on the water at a three-quarter angle, the main tower block just right of centre, its top cut by the frame, a moored barge cutting into the lower left. Keep the building inside the middle 45% of the height so the wide studio header crop keeps it.')
_set('statement-3', where='Home page story section: a 4:5 photo set behind the others; also a 2:1 pill in the home page story sentence.', pill='the word "harbour" in the home page sentence "a harbour at night"')
_set('footer-maas', where='Home page footer: picture in an arched 21:9 window (top corners cut in a half circle), slowly panning and zooming; large white headline words overlap the top left and bottom right; on phones it is cut to 4:5. Also a 2:1 pill in the studio page team marquee.',
     pill='the space between the names "Yara" and "Tjeerd" in the studio page marquee')
for _k in ('hire-stage-one', 'hire-the-grading-room', 'hire-camera-kit'):
    _set(_k, where='Home page silo panels (3:4, narrow until hovered) and the studio page hire list (16:9).', pill=None)
_set('silo-roof', where='Home page silo panels (3:4, narrow until hovered); also a 2:1 pill in the contact page marquee.', pill='the space between the words "Stage hire" and "Press" in the contact page marquee')

_disc = {'maren-okkerse': 'Features', 'sem-veldhuis': 'Documentary', 'yara-doesburg': 'Series', 'noor-el-idrissi': 'Commissions', 'ricardo-martis': 'Shorts'}
_proc = {'tjeerd-halsema': 'Develop', 'daan-oosterhout': 'Shoot', 'fenna-kooistra': 'Finish'}
for _k, _s in _by.items():
    if not _k.startswith('team-'): continue
    _n = _k[5:]
    _second = (f'the home page "Five kinds of film" panel (16:10), as the picture for {_disc[_n]}' if _n in _disc else f'the studio page process cards (4:3), as the picture for the {_proc[_n]} step')
    _s['where'] = f'Studio page team grid: a 4:5 card that tilts in 3D on hover, with a short bio sliding up over the bottom third. Also {_second}.'
_set('team-tjeerd-halsema', subject='A man in his fifties with grey hair and glasses pushed up on his head, editor, pinning handwritten index cards with scene notes onto a large corkboard wall in the dim editing room, a monitor glowing to one side. Candid working moment in the Havenlicht studio, a converted grain silo in Rotterdam.')
_set('team-daan-oosterhout', subject='A man in his thirties in a wool sweater with headphones on, sound recordist, holding a boom microphone with a furry windshield on a long pole over a small location shoot on a wet Rotterdam quay at dusk. Candid working moment of the Havenlicht crew.')

_spec1 = {'zoutwater': 'Zeiss 25mm, nothing else', 'de-stille-kade': 'Cooke Xtal Express anamorphic', 'beton': 'Tilt-shift 24mm and 45mm', 'ijsgang': 'Prime 65 S, 35mm to 150mm',
          'tegenwind': 'FPV drone, 1 m off the road', 'laagwater': 'Angénieux zooms up to 290mm', 'wolkenveld': '3,153,600 captured', 'de-nachtpont': 'Hawk anamorphic, vintage 74'}
for _f in FILM_LOOK:
    _t = FILM_LOOK[_f][0].split(' (')[0]
    for _x in ('cover', 'still-1', 'still-2', 'still-3'): _by[f'{_f}-{_x}']['pill'] = None
    _set(f'{_f}-cover', where=f'{_t}: the full-screen header of its film page (a tall portrait screen on phones) and its card in the home page film strip.')
    _set(f'{_f}-still-1', where=f'{_t}: its card on the work page, and still 1 of 3 in the film page stills carousel (opens full screen on click).')
    _set(f'{_f}-still-2', where=f'{_t} film page: still 2 of 3 in the stills carousel, and the tall 3:4 picture beside the story chapter.')
    _set(f'{_f}-still-3', where=f'{_t} film page: still 3 of 3 in the stills carousel, and the 4:5 picture beside the logline under the story.')
    _set(f'{_f}-bts-1', cap=f'{_t}: behind the scenes', where=f'{_t} film page: the wide 16:9 behind-the-scenes picture under the story; also a 2:1 pill in the film page marquee.',
         pill=f'the words "{_spec1[_f]}" in the film page marquee', people=False)
