// All site copy and data lives here. Pages are generated from this file by scripts/gen.mjs.
// Havenlicht is a fictional studio: every name, film, address and number below is invented.

export const studio = {
  name: 'Havenlicht',
  legal: 'Havenlicht Film B.V.',
  city: 'Rotterdam',
  founded: 2009,
  address: ['Maassilo, 6th floor', 'Maashaven Zuidzijde 214', '3081 AE Rotterdam'],
  email: 'studio@havenlicht.nl',
  phone: '+31 10 742 18 63',
  phoneHref: '+31107421863',
  hours: 'Mon-Fri, 9:00-18:00',
  kvk: 'KvK 47201836',
  social: [
    { label: 'Instagram', href: 'https://instagram.com/' },
    { label: 'Vimeo', href: 'https://vimeo.com/' },
    { label: 'LinkedIn', href: 'https://linkedin.com/' },
  ],
};

// Each film: tints are the two colours its placeholder frames are painted in,
// taken from the film's own palette so the page reads finished before photos arrive.
export const films = [
  {
    slug: 'zoutwater',
    title: 'Zoutwater',
    en: 'Salt Water',
    year: 2011,
    kind: 'Documentary',
    runtime: '84 min',
    aspect: '1.37:1',
    format: '16mm colour negative, Aaton XTR',
    director: 'Maren Okkerse',
    tints: ['#5d7183', '#1c262f'],
    logline: 'One winter aboard **the last three shrimp cutters of Zoutkamp**, as the harbour they fish from goes quiet.',
    story: [
      '__Zoutkamp once had forty cutters.__ When Maren Okkerse arrived in November 2009 there were **three**, run by two brothers and a cousin who no longer spoke to each other.',
      'The film follows them for one season, from the first storm to the day the cousin sells his boat. __Nobody explains anything.__ The sea, the radio chatter and the price of shrimp tell the story.',
    ],
    before: {
      lead: 'A borrowed camera and a bunk on the Hendrika.',
      text: 'There was no budget and no studio yet. Maren signed on as unpaid crew, slept in the forepeak for **eleven weeks** and shot on an Aaton borrowed from the film academy, with short ends bought from a commercial shoot in Amsterdam.',
      milestones: [
        { date: 'Nov 2009', text: 'Maren joins the Hendrika as deckhand' },
        { date: 'Feb 2010', text: '31 hours of 16mm in the can' },
        { date: 'Sep 2010', text: 'Sem Veldhuis grades the film at night in a rented suite' },
      ],
    },
    style: {
      lead: 'Grain, salt and a fixed 25mm.',
      text: 'Everything was shot handheld on one lens at eye height, so the audience stands where a crew member stands. __No lights, no interviews, no music.__ The colour comes from the stock pushed one stop in a wet winter.',
      specs: [
        { k: 'Camera', v: 'Aaton XTR Prod' },
        { k: 'Lens', v: 'Zeiss 25mm, nothing else' },
        { k: 'Light', v: 'Daylight and deck lamps only' },
        { k: 'Sound', v: 'Two lavaliers and a hydrophone' },
      ],
      palette: ['#1c262f', '#5d7183', '#a9b6bd', '#d9c9a8'],
    },
    after: {
      lead: 'The film that paid for the studio.',
      text: 'Zoutwater premiered in competition at **IDFA** and was bought by public broadcaster VPRO two days later. The fee became the deposit on a garage in Katendrecht, and __Havenlicht became a company.__',
      facts: [
        { n: '1', label: 'Festival premiere, IDFA 2011' },
        { n: '9', label: 'Countries in distribution' },
        { n: '0', label: 'Cutters left in Zoutkamp today' },
      ],
      quote: { text: 'A film so patient that **the sea starts to look like a character.**', by: 'Hester Wijnberg', role: 'Film critic, De Havenkrant' },
    },
    credits: [
      { role: 'Director', name: 'Maren Okkerse' },
      { role: 'Camera', name: 'Maren Okkerse' },
      { role: 'Editor', name: 'Tjeerd Halsema' },
      { role: 'Colour', name: 'Sem Veldhuis' },
      { role: 'Sound', name: 'Daan Oosterhout' },
    ],
  },
  {
    slug: 'de-stille-kade',
    title: 'De Stille Kade',
    en: 'The Quiet Quay',
    year: 2014,
    kind: 'Feature',
    runtime: '102 min',
    aspect: '2.39:1',
    format: 'ARRI Alexa, Cooke anamorphic',
    director: 'Maren Okkerse',
    tints: ['#c9853f', '#14161c'],
    logline: 'A night watchman at a Waalhaven container terminal finds **a boy living inside a stack of empty reefers**.',
    story: [
      'Ruud has walked the same loop of the terminal every night for nineteen years. __One night a container that should be empty is warm.__',
      'Inside is Kofi, eleven years old, waiting for an uncle who is not coming. Ruud hides him for **six nights** while the port runs on around them, and the film never leaves the terminal.',
    ],
    before: {
      lead: 'Written on night shifts.',
      text: 'Writer Yara Doesburg worked security at the port while she wrote the script. Her notebooks became the shooting plan: __every location in the film is a place she stood at three in the morning__.',
      milestones: [
        { date: '2012', text: 'Yara pitches twelve pages to Maren over coffee' },
        { date: 'Jan 2013', text: 'Netherlands Film Fund backs development' },
        { date: 'Oct 2013', text: '28 nights of shooting inside a working terminal' },
      ],
    },
    style: {
      lead: 'Sodium light and very long takes.',
      text: 'Sem lit the whole film with **the port\'s own orange lamps** and a single moving softbox on a crane. Scenes play in one shot wherever the actors can carry it, and the widescreen frame keeps the containers towering at both edges.',
      specs: [
        { k: 'Camera', v: 'ARRI Alexa Classic' },
        { k: 'Lenses', v: 'Cooke Xtal Express anamorphic' },
        { k: 'Light', v: 'Sodium vapour, one crane softbox' },
        { k: 'Longest take', v: '7 minutes 40 seconds' },
      ],
      palette: ['#14161c', '#3a3330', '#c9853f', '#f0c27a'],
    },
    after: {
      lead: 'Our first feature, and our first award.',
      text: 'The film opened the Netherlands Film Festival and won **the Golden Calf for best cinematography**. Kwabena Asante, eleven when we cast him, is now studying at the film academy.',
      facts: [
        { n: '1', label: 'Golden Calf, best cinematography' },
        { n: '14', label: 'Weeks in Dutch cinemas' },
        { n: '22', label: 'Festivals worldwide' },
      ],
      quote: { text: 'Rotterdam at night has never looked **this lonely, or this beautiful.**', by: 'Pieter Ramaker', role: 'Critic, Filmkrant Noord' },
    },
    credits: [
      { role: 'Director', name: 'Maren Okkerse' },
      { role: 'Writer', name: 'Yara Doesburg' },
      { role: 'Cinematography', name: 'Sem Veldhuis' },
      { role: 'Producer', name: 'Noor El Idrissi' },
      { role: 'Cast', name: 'Hugo Verlinden, Kwabena Asante' },
    ],
  },
  {
    slug: 'beton',
    title: 'Beton',
    en: 'Concrete',
    year: 2016,
    kind: 'Documentary',
    runtime: '71 min',
    aspect: '4:3',
    format: 'Large format digital, black and white',
    director: 'Sem Veldhuis',
    tints: ['#8e8f8b', '#2a2b29'],
    logline: 'An essay film about the city rebuilt after 1940, told by **the buildings and the people who clean them**.',
    story: [
      '__Rotterdam lost its centre in one afternoon in May 1940.__ What replaced it was concrete, glass and a stubborn belief in the future.',
      'Beton visits **fourteen post-war buildings at dawn**, before anyone arrives, and listens to the cleaners, caretakers and window washers who know them best.',
    ],
    before: {
      lead: 'Sem\'s first film as director.',
      text: 'After years behind the camera, Sem wanted to make **a film with no characters at all**. Noor found the money in three places: a city arts grant, a broadcaster and a housing corporation that owned four of the buildings.',
      milestones: [
        { date: '2014', text: 'Sem photographs 60 buildings to choose 14' },
        { date: '2015', text: 'Permission to film at dawn in every one' },
        { date: 'Spring 2015', text: '41 sunrises shot in 9 weeks' },
      ],
    },
    style: {
      lead: 'Symmetry, black and white, nothing moves.',
      text: '__Every shot is locked off and centred__, framed in 4:3 so verticals stay true. The only movement comes from light crossing a facade and the people working inside it.',
      specs: [
        { k: 'Camera', v: 'Large format digital, monochrome' },
        { k: 'Lens', v: 'Tilt-shift 24mm and 45mm' },
        { k: 'Frames', v: 'Locked off, centred, always' },
        { k: 'Score', v: 'Recorded inside the buildings' },
      ],
      palette: ['#1d1e1c', '#4a4b48', '#8e8f8b', '#d6d6d1'],
    },
    after: {
      lead: 'A museum bought the master.',
      text: 'Beton toured architecture festivals for two years and now plays on a loop in a Rotterdam design museum. __Three of the buildings in it have since been listed as monuments.__',
      facts: [
        { n: '14', label: 'Buildings filmed' },
        { n: '3', label: 'Since listed as monuments' },
        { n: '2', label: 'Years on the festival circuit' },
      ],
      quote: { text: 'Calm, severe and strangely moving. **It made me look up again.**', by: 'Ilse van Dam', role: 'Architect and juror' },
    },
    credits: [
      { role: 'Director', name: 'Sem Veldhuis' },
      { role: 'Producer', name: 'Noor El Idrissi' },
      { role: 'Editor', name: 'Tjeerd Halsema' },
      { role: 'Sound', name: 'Daan Oosterhout' },
      { role: 'Colour', name: 'Fenna Kooistra' },
    ],
  },
  {
    slug: 'ijsgang',
    title: 'IJsgang',
    en: 'Ice Drift',
    year: 2018,
    kind: 'Feature',
    runtime: '118 min',
    aspect: '2.00:1',
    format: 'ARRI Alexa 65',
    director: 'Maren Okkerse',
    tints: ['#c3d3df', '#4c6378'],
    logline: 'In a Frisian village, an old skater trains a girl for a race on **ice that has not frozen in twenty years**.',
    story: [
      'Every winter Wiebe checks the ice on the canal behind his house. __Every winter it is too thin.__',
      'When his granddaughter Sietske comes to live with him, he starts training her anyway: on rollers, on a lake in Norway, in the cold store of the dairy. The film waits with them for **a frost that may never come**.',
    ],
    before: {
      lead: 'We needed ice. The Netherlands had none.',
      text: 'The winter we planned to shoot was **the warmest on record**. The production moved the frozen scenes to a lake in Telemark, rebuilt a Frisian canal bank there, and kept the village scenes at home.',
      milestones: [
        { date: '2016', text: 'Development with Frisian co-producer Wetterskip Films' },
        { date: 'Jan 2017', text: 'No ice in Friesland. Scout trip to Norway' },
        { date: 'Feb 2017', text: '19 days on frozen Lake Tinn' },
      ],
    },
    style: {
      lead: 'White on white.',
      text: 'The palette is almost colourless: pale skies, frosted reeds, white breath. Wide 65mm frames make the people small against the land, and the skating scenes were __shot from a sled pulled at race speed__.',
      specs: [
        { k: 'Camera', v: 'ARRI Alexa 65' },
        { k: 'Lenses', v: 'Prime 65 S, 35mm to 150mm' },
        { k: 'Rig', v: 'Camera sled at 38 km/h' },
        { k: 'Locations', v: 'Friesland and Telemark' },
      ],
      palette: ['#4c6378', '#8ea4b4', '#c3d3df', '#eef2f4'],
    },
    after: {
      lead: 'A Berlinale premiere and a real frost.',
      text: 'IJsgang premiered in Berlin and reached **310,000 cinema visitors** at home. The winter after release, the canals froze for four days. __We went skating.__',
      facts: [
        { n: '310K', label: 'Cinema visitors in the Netherlands' },
        { n: '31', label: 'Territories sold' },
        { n: '4', label: 'Days of real ice the next winter' },
      ],
      quote: { text: 'The most beautiful Dutch film in years, **and the coldest.**', by: 'Margriet Hoekstra', role: 'Editor, Het Filmblad' },
    },
    credits: [
      { role: 'Director', name: 'Maren Okkerse' },
      { role: 'Writer', name: 'Yara Doesburg' },
      { role: 'Cinematography', name: 'Sem Veldhuis' },
      { role: 'Producer', name: 'Noor El Idrissi' },
      { role: 'Cast', name: 'Jelle Wiersma, Anouk Feenstra' },
    ],
  },
  {
    slug: 'tegenwind',
    title: 'Tegenwind',
    en: 'Headwind',
    year: 2019,
    kind: 'Commission',
    runtime: '3 x 60 sec',
    aspect: '2.39:1 and 9:16',
    format: 'RED Monstro, FPV drone',
    director: 'Sem Veldhuis',
    tints: ['#7f9a5c', '#22301d'],
    logline: 'Three films for Veer Fietsen about riding into the wind, every day, because **the Netherlands is flat but never calm**.',
    story: [
      'Veer builds city bikes in a workshop in Utrecht. They did not want a lifestyle film. They wanted the feeling every Dutch rider knows: **the wind against you on the dike**, and the ride home with it at your back.',
      'We made three minute-long films: a nurse on an early shift, a boy delivering papers, and a grandmother crossing the Afsluitdijk.',
    ],
    before: {
      lead: 'Our first commission.',
      text: 'Veer\'s founder saw IJsgang and called the studio directly. We said yes on the condition that **the wind would be real**. __The shoot waited eight days for a storm warning.__',
      milestones: [
        { date: 'Mar 2019', text: 'Brief from Veer Fietsen' },
        { date: 'Apr 2019', text: 'Eight days on standby for wind force 7' },
        { date: 'May 2019', text: 'Campaign live in cinemas and online' },
      ],
    },
    style: {
      lead: 'Low, fast and loud.',
      text: 'An FPV drone flies a metre off the road beside the riders, and __the sound mix is mostly wind__. Everything was shot in widescreen and vertical at once, framed for both from the first day.',
      specs: [
        { k: 'Camera', v: 'RED Monstro 8K' },
        { k: 'Air', v: 'FPV drone, 1 m off the road' },
        { k: 'Delivery', v: 'Cinema, broadcast, vertical' },
        { k: 'Wind', v: 'Force 7, measured on set' },
      ],
      palette: ['#22301d', '#4d6436', '#7f9a5c', '#d7dccb'],
    },
    after: {
      lead: 'The campaign became a department.',
      text: 'Tegenwind won **Silver at Cannes Lions** and Veer\'s __online sales doubled that summer__. It also taught us that commissions could be made with the same care as our films, and we started saying yes to more.',
      facts: [
        { n: '1', label: 'Silver Lion, film craft' },
        { n: '2x', label: 'Veer online sales that summer' },
        { n: '11M', label: 'Views across platforms' },
      ],
      quote: { text: 'They made our bikes look like they were **worth fighting the weather for**.', by: 'Bram Otten', role: 'Founder, Veer Fietsen' },
    },
    credits: [
      { role: 'Director', name: 'Sem Veldhuis' },
      { role: 'Producer', name: 'Noor El Idrissi' },
      { role: 'Client', name: 'Veer Fietsen' },
      { role: 'Editor', name: 'Tjeerd Halsema' },
      { role: 'Sound', name: 'Daan Oosterhout' },
    ],
  },
  {
    slug: 'laagwater',
    title: 'Laagwater',
    en: 'Low Water',
    year: 2021,
    kind: 'Series',
    runtime: '6 x 50 min',
    aspect: '2.00:1',
    format: 'Sony Venice, long zooms',
    director: 'Maren Okkerse and Ricardo Martis',
    tints: ['#d0a46a', '#3e3324'],
    logline: 'A barge family stranded on the Rhine during the worst drought in a century, with **a cargo nobody will admit to owning**.',
    story: [
      'The Rhine drops so low that the Van Rijswijk family\'s barge cannot move. They are stuck at a bend near Emmerich with **four hundred tonnes of something sealed in their hold**.',
      'Over six episodes the river keeps falling, the family turns on itself, and __the people who own the cargo start to arrive__.',
    ],
    before: {
      lead: 'A news photo and a very long table read.',
      text: 'The idea came from a photo of a stranded barge in the summer of 2018. Our first series meant a writers\' room of four, a co-producer in Cologne, and **a real barge bought, rebuilt and sailed to location**.',
      milestones: [
        { date: 'Aug 2018', text: 'Writers\' room opens in the silo' },
        { date: '2019', text: 'Barge Johanna bought in Duisburg' },
        { date: 'Summer 2020', text: '84 shooting days on the river' },
      ],
    },
    style: {
      lead: 'Heat haze through a long lens.',
      text: 'Long zooms flatten the river into bands of mud, water and sky. We shot from the bank most days __so the family always feels watched__, and graded toward bleached ochre as the drought deepens.',
      specs: [
        { k: 'Camera', v: 'Sony Venice' },
        { k: 'Lenses', v: 'Angénieux zooms up to 290mm' },
        { k: 'Set', v: 'A working 1962 Rhine barge' },
        { k: 'Grade', v: 'Bleaches a step per episode' },
      ],
      palette: ['#3e3324', '#7d6646', '#d0a46a', '#efe2c4'],
    },
    after: {
      lead: 'Prime time, then everywhere.',
      text: 'Laagwater aired on Sunday nights on NPO and was sold to **fourteen territories**, including a German broadcast in the same week. A second season is in development.',
      facts: [
        { n: '1.4M', label: 'Average Sunday viewers' },
        { n: '14', label: 'Territories sold' },
        { n: '2', label: 'Season in development' },
      ],
      quote: { text: 'Six hours on a boat that does not move, **and I could not stop watching**.', by: 'Lieke Bouwman', role: 'TV critic, Avondpost' },
    },
    credits: [
      { role: 'Directors', name: 'Maren Okkerse, Ricardo Martis' },
      { role: 'Head writer', name: 'Yara Doesburg' },
      { role: 'Cinematography', name: 'Sem Veldhuis' },
      { role: 'Producer', name: 'Noor El Idrissi' },
      { role: 'Production design', name: 'Ricardo Martis' },
    ],
  },
  {
    slug: 'wolkenveld',
    title: 'Wolkenveld',
    en: 'Cloudfield',
    year: 2023,
    kind: 'Short',
    runtime: '19 min',
    aspect: '1:1',
    format: 'Fixed camera, 365 days',
    director: 'Sem Veldhuis',
    tints: ['#8db8e2', '#2c4f73'],
    logline: 'One camera on the roof of our silo, **pointed straight up, for one whole year**.',
    story: [
      'From 1 January to 31 December 2022, a camera on the roof of the Maassilo photographed the sky above Rotterdam **every ten seconds**.',
      'Wolkenveld turns those __three million frames into nineteen minutes__. Storms, contrails, starlings and fireworks pass through a square of sky that never moves.',
    ],
    before: {
      lead: 'A test that got out of hand.',
      text: 'Sem mounted a camera on the roof to test a weatherproof housing. A week later he had not taken it down. Daan built a microphone into a birdhouse beside it, and **the project ran itself for a year**.',
      milestones: [
        { date: '1 Jan 2022', text: 'Camera starts at midnight' },
        { date: 'Feb 2022', text: 'Storm Eunice, housing survives' },
        { date: '31 Dec 2022', text: 'Final frame: fireworks' },
      ],
    },
    style: {
      lead: 'A square of sky.',
      text: 'The frame is square so __there is no horizon and no direction__. Time moves at four speeds through the film, slowing down only for the moments the sky did something no one had planned.',
      specs: [
        { k: 'Interval', v: 'One frame every 10 seconds' },
        { k: 'Frames', v: '3,153,600 captured' },
        { k: 'Lens', v: '14mm, pointing straight up' },
        { k: 'Sound', v: 'Birdhouse microphone, roof' },
      ],
      palette: ['#2c4f73', '#5f8fbf', '#8db8e2', '#e5eef6'],
    },
    after: {
      lead: 'The film that gave us our look.',
      text: 'Wolkenveld won **a Tiger Short award at IFFR** and travelled to forty festivals. It also became __the sky you see at the top of this website__.',
      facts: [
        { n: '1', label: 'Tiger Short award, IFFR' },
        { n: '40', label: 'Festivals' },
        { n: '365', label: 'Days on the roof' },
      ],
      quote: { text: 'Nineteen minutes of weather, and **the most exciting film in the programme**.', by: 'Joris Tak', role: 'Programmer, Kortfilmdagen' },
    },
    credits: [
      { role: 'Director', name: 'Sem Veldhuis' },
      { role: 'Sound', name: 'Daan Oosterhout' },
      { role: 'Editor', name: 'Tjeerd Halsema' },
      { role: 'Colour', name: 'Fenna Kooistra' },
      { role: 'Producer', name: 'Noor El Idrissi' },
    ],
  },
  {
    slug: 'de-nachtpont',
    title: 'De Nachtpont',
    en: 'The Night Ferry',
    year: 2025,
    kind: 'Feature',
    runtime: '109 min',
    aspect: '2.39:1',
    format: 'ARRI Alexa 35, real time',
    director: 'Maren Okkerse',
    tints: ['#d9653b', '#101820'],
    logline: 'The last ferry across the Maas on New Year\'s Eve, and **the nine strangers on board when the engine stops**.',
    story: [
      'At 23:12 on 31 December, the ferry from Katendrecht leaves with nine passengers. __At 23:19 the engine dies in the middle of the river.__',
      '**The film plays in real time until midnight.** A nurse, a drug courier, a newly divorced father, a teenage stowaway and five others drift under the fireworks while the city celebrates without them.',
    ],
    before: {
      lead: 'Ten years in our own harbour.',
      text: 'Every film we made started from the silo window. __This one is the view itself__: the river, the bridges, the ferry we take to work. Yara wrote it in one month, and we spent **two years building the ferry deck on Stage One**.',
      milestones: [
        { date: '2022', text: 'Script written in 31 days' },
        { date: '2023', text: 'Ferry deck built on Stage One, on gimbals' },
        { date: '31 Dec 2023', text: 'Real fireworks filmed from the river' },
      ],
    },
    style: {
      lead: 'One night, almost one shot.',
      text: '__The camera never leaves the ferry.__ Long takes are stitched so the film feels like a single shot, lit only by the boat\'s lamps, phones, and the fireworks over the Erasmus bridge.',
      specs: [
        { k: 'Camera', v: 'ARRI Alexa 35' },
        { k: 'Lenses', v: 'Hawk anamorphic, vintage 74' },
        { k: 'Stage', v: 'Ferry deck on a 6-axis gimbal' },
        { k: 'Structure', v: '48 minutes of real time on the river' },
      ],
      palette: ['#101820', '#2a3a4a', '#d9653b', '#f3c38b'],
    },
    after: {
      lead: 'Opening night, and in cinemas now.',
      text: 'De Nachtpont opened **IFFR 2026** and is in Dutch and Belgian cinemas this winter. International sales are handled by a Paris agent, with releases planned in eleven countries.',
      facts: [
        { n: '1', label: 'Opening film, IFFR 2026' },
        { n: '11', label: 'Countries in release' },
        { n: '9', label: 'Strangers, one ferry' },
      ],
      quote: { text: 'A thriller, a love letter to Rotterdam and **the best New Year\'s Eve you will ever spend at sea**.', by: 'Saskia Brouwer', role: 'Critic, Nieuw Rotterdams Dagblad' },
    },
    credits: [
      { role: 'Director', name: 'Maren Okkerse' },
      { role: 'Writer', name: 'Yara Doesburg' },
      { role: 'Cinematography', name: 'Sem Veldhuis' },
      { role: 'Producer', name: 'Noor El Idrissi' },
      { role: 'Cast', name: 'Romy Kerkhof, Idris Benali, Jelle Wiersma' },
    ],
  },
];

export const team = [
  { name: 'Maren Okkerse', role: 'Co-founder, director', bio: 'Started Havenlicht with a borrowed 16mm camera. Has directed five of the eight films on this site.', tints: ['#6d8297', '#1b2530'] },
  { name: 'Sem Veldhuis', role: 'Co-founder, cinematographer', bio: 'Lights everything we shoot. Also the reason there is a camera on our roof.', tints: ['#8e8f8b', '#262725'] },
  { name: 'Noor El Idrissi', role: 'Partner, producer', bio: 'Joined in 2014 and has produced every film since. Finds money in places nobody looked.', tints: ['#c9853f', '#2a211a'] },
  { name: 'Yara Doesburg', role: 'Writer', bio: 'Wrote De Stille Kade on night shifts at the port. Head writer on Laagwater.', tints: ['#9ab0c2', '#2d3b48'] },
  { name: 'Tjeerd Halsema', role: 'Editor', bio: 'Has cut every documentary we have made. Works with the sound off for the first week.', tints: ['#7f9a5c', '#243020'] },
  { name: 'Fenna Kooistra', role: 'Colourist', bio: 'Runs the grading room on the fifth floor. Grades by daylight first, then by night.', tints: ['#d0a46a', '#3b2f20'] },
  { name: 'Daan Oosterhout', role: 'Sound', bio: 'Records rooms before anyone talks in them. Built the birdhouse microphone for Wolkenveld.', tints: ['#5f8fbf', '#1f3247'] },
  { name: 'Ricardo Martis', role: 'Production designer, director', bio: 'Rebuilt a Rhine barge and a Frisian canal bank. Co-directed Laagwater.', tints: ['#d9653b', '#2a1810'] },
];

export const disciplines = [
  { title: 'Features', text: 'Fiction for cinema, from first draft to festival premiere. One feature in production at a time, never two.', films: 'De Stille Kade, IJsgang, De Nachtpont', tints: ['#c9853f', '#14161c'] },
  { title: 'Documentary', text: 'Observational films made over months, with small crews who stay until people forget the camera.', films: 'Zoutwater, Beton', tints: ['#5d7183', '#1c262f'] },
  { title: 'Series', text: 'Drama for broadcasters and streamers, written in our own writers\' room on the sixth floor.', films: 'Laagwater', tints: ['#d0a46a', '#3e3324'] },
  { title: 'Commissions', text: 'Brand films and campaigns for clients who want a film, not an advert. Four a year at most.', films: 'Tegenwind', tints: ['#7f9a5c', '#22301d'] },
];

export const facilities = [
  { title: 'Stage One', text: 'A 640 m² stage inside the silo\'s old grain hall, 14 metres high, with a 6-axis gimbal floor and blackout to zero.', price: 'From €2,400 per day', tints: ['#4b5560', '#15191e'] },
  { title: 'The grading room', text: 'A calibrated DaVinci Resolve suite with a 4K projector and Fenna Kooistra, or your own colourist.', price: 'From €980 per day', tints: ['#2c4f73', '#0f1a26'] },
  { title: 'Camera kit', text: 'Two Alexa 35 bodies, Hawk anamorphics and the Aaton XTR that shot Zoutwater, prepped by our own camera team.', price: 'From €1,150 per day', tints: ['#8e8f8b', '#22231f'] },
];

export const history = [
  { year: 2009, title: 'A garage in Katendrecht', text: 'Maren Okkerse and Sem Veldhuis leave the film academy and register Havenlicht with one borrowed camera.' },
  { year: 2011, title: 'Zoutwater', text: 'Our first film premieres at IDFA. The broadcast fee pays for the garage, a desk and an editing machine.' },
  { year: 2013, title: 'Up the silo', text: 'We rent the sixth floor of the Maassilo, an old grain silo on the Maashaven, and look out over the river ever since.' },
  { year: 2014, title: 'Noor joins', text: 'Noor El Idrissi becomes producer and partner. De Stille Kade wins a Golden Calf the same year.' },
  { year: 2020, title: 'Stage One', text: 'We turn the silo\'s grain hall into a 640 m² stage and open it to other productions.' },
  { year: 2026, title: 'Eight films later', text: 'Nine permanent staff, one stage, one camera on the roof, and De Nachtpont in cinemas.' },
];

export const quotes = [
  { text: 'Havenlicht make films about places most people pass without looking. **After watching, you never pass them the same way.**', by: 'Hester Wijnberg', role: 'Film critic, De Havenkrant', tints: ['#5d7183', '#1c262f'] },
  { text: 'They work slowly, they say no a lot, and **every film looks like nothing else made in this country**.', by: 'Anouk Brink', role: 'Programmer, Noordzee Filmfestival', tints: ['#8db8e2', '#2c4f73'] },
  { text: 'We hired them for a campaign and **got a short film our customers still send us**.', by: 'Bram Otten', role: 'Founder, Veer Fietsen', tints: ['#7f9a5c', '#22301d'] },
];

export const festivals = ['IDFA', 'Berlinale', 'IFFR', 'Netherlands Film Festival', 'Cannes Lions', 'Sheffield DocFest', 'Göteborg', 'CPH:DOX', 'Locarno', 'Kortfilmdagen'];

export const faq = [
  { q: 'Do you take unsolicited scripts?', a: 'Yes, twice a year, in March and September. Send a one-page synopsis and the first ten pages to the studio email with "Script" in the subject. We reply to every submission within eight weeks.' },
  { q: 'Can we hire Stage One without your crew?', a: 'Yes. Stage One, the grading room and the camera kit are available to other productions. A Havenlicht technician is on site for every booking.' },
  { q: 'What does a commission cost?', a: 'Our commissions start around €60,000 for a single film. We take on four a year so each gets a director from the studio, not a freelancer.' },
  { q: 'Do you offer internships?', a: 'We take two interns a year from Dutch film schools, paid, for five months. Applications open every January.' },
  { q: 'How do I get to the silo?', a: 'Take metro D or E to Maashaven, then walk five minutes along the water. Or take the ferry from the Hotel New York side and walk up the quay.' },
];

export const enquiryTypes = ['A feature or series', 'A commission', 'Hiring Stage One', 'Hiring the grading room or kit', 'Press', 'Something else'];

// Home page: festival selections per film (for the bar chart) and studio headcount by year (for the line graph).
export const selections = { zoutwater: 12, 'de-stille-kade': 21, beton: 34, ijsgang: 28, tegenwind: 6, laagwater: 9, wolkenveld: 40, 'de-nachtpont': 14 };
export const headcount = [[2009, 2], [2011, 2], [2013, 3], [2014, 4], [2016, 5], [2018, 6], [2019, 7], [2020, 8], [2022, 8], [2024, 9], [2026, 9]];

// Festival circuit, newest first.
export const circuit = [
  { year: 2026, fest: 'IFFR', film: 'De Nachtpont', result: 'Opening film', slug: 'de-nachtpont' },
  { year: 2023, fest: 'IFFR', film: 'Wolkenveld', result: 'Tiger Short award', slug: 'wolkenveld' },
  { year: 2021, fest: 'Series Mania', film: 'Laagwater', result: 'In competition', slug: 'laagwater' },
  { year: 2019, fest: 'Cannes Lions', film: 'Tegenwind', result: 'Silver', slug: 'tegenwind' },
  { year: 2018, fest: 'Berlinale', film: 'IJsgang', result: 'Generation Kplus', slug: 'ijsgang' },
  { year: 2016, fest: 'CPH:DOX', film: 'Beton', result: 'Artistic Vision award', slug: 'beton' },
  { year: 2014, fest: 'Netherlands Film Festival', film: 'De Stille Kade', result: 'Golden Calf, cinematography', slug: 'de-stille-kade' },
  { year: 2011, fest: 'IDFA', film: 'Zoutwater', result: 'In competition', slug: 'zoutwater' },
];

// Journal: short notes from the silo.
export const journal = [
  { date: 'November 2026', title: 'De Nachtpont reaches 100,000 visitors', text: 'Six weeks after release the ferry film passed **100,000 cinema visitors** in the Netherlands and Belgium.', tints: ['#c9653b', '#14161c'] },
  { date: 'September 2026', title: 'Stage One gets a water tank', text: 'A 9 by 6 metre tank now sits under the gimbal floor, so **the river can come indoors**.', tints: ['#2c4f73', '#0f1a26'] },
  { date: 'June 2026', title: 'Script window opens again', text: 'We read every script sent in September. **One page of synopsis and the first ten pages**, nothing more.', tints: ['#d0a46a', '#3b2f20'] },
];
