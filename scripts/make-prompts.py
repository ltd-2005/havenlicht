"""Builds docs/image-prompts.md: one complete, self-contained image-generation prompt per image on the site.
usage: python3 scripts/make-prompts.py   (reads /tmp/uses.json written by a build with USES logging, or falls back to the slot list)
"""
import json, os, re
from fractions import Fraction

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ns = {}
exec(open(os.path.join(ROOT, 'scripts', 'prompts-data.py')).read(), ns)
S, FILM_LOOK = ns['S'], ns['FILM_LOOK']
uses = json.load(open(os.path.join(ROOT, 'docs', 'image-uses.json')))
uses.setdefault('hero-camera', ['3/2'])
uses.setdefault('hero-sky', ['16/9'])

def rv(r): a, b = r.split('/'); return float(a) / float(b)
def label(r): return r.replace('/', ':')

GEN16 = lambda k: k.endswith(('-cover', '-still-1', '-bts-1')) or k.startswith('hire-') or k in ('de-nachtpont-wide', 'showreel')
EXTRA = {}
for s in S:
    k = s['key']
    if k.endswith('-cover') or k in ('hero-sky', 'de-nachtpont-wide'): EXTRA[k] = ['9/19.5']
    if k in ('cta-work', 'film-cta', 'cta-studio'): EXTRA[k] = ['3/5']
    if k == 'footer-maas': EXTRA[k] = ['4/5']

SIZE = {'16/9': (3840, 2160), '21/9': (5040, 2160), '2/1': (4096, 2048), '16/10': (3840, 2400), '3/2': (3600, 2400),
        '4/3': (3200, 2400), '1/1': (2880, 2880), '4/5': (2400, 3000), '3/4': (2400, 3200), '2/3': (2400, 3600), '5/4': (3000, 2400)}

def gen_ratio(k):
    if GEN16(k): return '16/9'
    return uses[k][0]

def crop_note(k, g):
    rs = [r for r in uses.get(k, []) + EXTRA.get(k, []) if r != g]
    base = 'Keep the main subject inside the middle half of the frame, a little off centre, so every crop works.'
    if not rs: return base + ' This picture is shown at exactly this shape.'
    gv = rv(g); parts = []; wmin = hmin = 1.0
    for r in rs:
        v = rv(r)
        if v < gv: keep = v / gv; wmin = min(wmin, keep); parts.append(f'{label(r)}, which keeps the middle {round(keep*100)}% of the width')
        else: keep = gv / v; hmin = min(hmin, keep); parts.append(f'{label(r)}, which keeps the middle {round(keep*100)}% of the height')
    tight = []
    if wmin < .5: tight.append(f'the middle {round(wmin*100)}% of the width')
    if hmin < .5: tight.append(f'the middle {round(hmin*100)}% of the height')
    note = f'The site also shows it cropped to ' + '; '.join(parts) + '.'
    if tight: base = f'The tightest crop keeps only {" and ".join(tight)}, so the main subject must sit inside that zone, a little off centre.'
    return note + ' ' + base

REALISM = ('REALISM: indistinguishable from an unretouched professional raw photo: true textures (worn paint, rust, wet concrete, fabric weave, water), physically correct light, shadows and reflections, natural depth of field and bokeh, faint lens vignetting and edge chromatic aberration, fine organic sensor grain (ISO 400 to 800), small real imperfections (dust, scuffs, a crooked object, uneven light). Crisp true detail, no upscaling or sharpening halos.')
STYLE = ('STYLE: Havenlicht house style, calm observational art-house cinema photography from Rotterdam. Cold harbour blues (#9CC4EA, #2F6CAE), steel and concrete greys, blue-black shadows (#121519), at most one small warm accent. Overcast daylight, blue hour or real night light, wet surfaces, soft film-like grade with gentle highlight roll-off; never glossy, staged or advertising-like.')
AVOID = ('AVOID: AI look, plastic or waxy surfaces, smoothed skin, CGI shine, HDR halos, over-saturation, over-sharpening, symmetry, mirrored halves, centred subject, matching pairs, tidy rows, straight-on one-point view, catalogue-perfect staging, extra or melted objects, warped hands, readable text, letters, logos, watermarks, faces, people looking at the camera, blurred faces, portraits, borders, frames, rounded corners, drop shadows, letterbox bars, a photo of a print, italic lettering.')
EDGE = 'EDGE TO EDGE: fills the whole canvas to all four edges; no border, frame, rounded corners, shadow, letterbox bars, watermark, logo or text.'

def camera_for(s):
    if s['look']: return ''
    k = s['key']
    if k.startswith('team-') or k.startswith('voice-wide') or k.startswith('journal-1'): return 'CAMERA: full-frame camera with a 35mm prime at f/2, available light, shot candidly from a distance like documentary set photography.'
    if k.startswith(('pill-', 'voice-')): return 'CAMERA: 50mm prime at f/2.8, simple bold subject with soft background.'
    return 'CAMERA: full-frame camera with a 35mm or 50mm prime, f/2.8 to f/5.6, natural available light, tripod-steady.'

def prompt(s, g):
    w, h = SIZE[g]
    out = [f'Ultra-realistic photograph, aspect ratio {label(g)} (--ar {label(g)}), {w} x {h} pixels or larger, highest quality, high resolution, photorealistic, sharp and fully detailed.']
    if s['look']:
        film, look = FILM_LOOK[s['look']]
        out.append(f'This is a frame for {film}.')
    out.append(f'SUBJECT: {s["subject"]}')
    out.append(f'COMPOSITION: {s["comp"]}')
    if s['pill']:
        out.append(f'The centre band is also used as a tiny 2:1 pill shown inside a line of large text next to {s["pill"] if s["pill"].startswith("the ") else 'the word "' + s["pill"] + '"'}, so it must read as one bold, simple shape at a tiny size.')
    if s['people']:
        out.append('PEOPLE: unposed, busy with what they are doing, seen from behind or the side at a distance, faces turned away and fully hidden (never blurred); realistic hands and worn, creased clothing.')
    else:
        out.append('PEOPLE: none.')
    if s['look']:
        out.append(f'LOOK: {FILM_LOOK[s["look"]][1]}')
    else:
        cam = camera_for(s)
        if cam: out.append(cam)
    out.append(STYLE)
    out.append(f'CROPS: {crop_note(s["key"], g)}')
    out.append(EDGE)
    out.append(REALISM)
    out.append(AVOID)
    return ' '.join(out)

# ---------------- textures and the hero camera have their own wording
TEX = [
    ('tex-paper', 'Paper texture behind every light section', '1/1', (2048, 2048), 'Every page: tiled very faintly (about 5% strength) behind every light section.',
     'Ultra-realistic macro photograph of the surface of uncoated cotton rag paper, very slightly cool white with a hint of blue grey, lit by soft overcast daylight from one side. Faint long fibres, a few tiny darker flecks scattered unevenly, gentle cockling so the light varies softly across the sheet. Shot straight down but with the light falling diagonally, so one corner is a touch brighter than the opposite one; no single feature in the centre. Very low contrast, even tone, real paper fibre detail at 100% zoom, fine natural grain. SEAMLESS: the texture must tile seamlessly on all four edges with no visible seams or repeated landmarks. EDGE TO EDGE: the paper fills the whole canvas, no sheet edge, no table, no shadow, no border, no text.'),
    ('tex-cloth', 'Picnic tablecloth behind the quotes and questions', '1/1', (2048, 2048), 'Home page quotes and contact page questions: tiled faintly.',
     'Ultra-realistic close photograph of an old washed cotton gingham picnic tablecloth in pale sky blue (#9CC4EA) and off-white, checks about 4 cm, the weave and slubs of the cotton visible, faded unevenly by sun and washing. A few soft creases run at an angle and one check line wanders slightly where the fabric was pulled. Taken from above at a slight angle so the checks are not perfectly square to the frame, creases off centre. Flat overcast daylight, low contrast. SEAMLESS: the texture must tile seamlessly on all four edges. EDGE TO EDGE: fabric fills the canvas, no hem, no grass, no table, no border, no text.'),
    ('tex-reed', 'Reeds along the bottom of the people sections', '3/1', (3600, 1200), 'Home page people section, studio team and film page people chapter: a strip that repeats sideways along the bottom and fades upward.',
     'Ultra-realistic photograph of dune grass and reeds from the Maasvlakte coast near Rotterdam, seen low against a plain white overcast sky: thin blades of different heights leaning in the wind, cool grey green with silvery tips, a few seed heads. Blades clumped unevenly, denser on the left, gaps where the sky shows through, tops at uneven heights, no single blade in the middle. Very soft light, pale and faded like a high-key photograph, sky close to pure white so it blends into the page. SEAMLESS: the left and right edges must join invisibly when repeated sideways. EDGE TO EDGE: grass reaches the bottom and both sides, no ground line, no border, no text.'),
    ('tex-night', 'Night texture behind the dark sections', '1/1', (2048, 2048), 'Home page numbers and silo sections: tiled faintly behind the dark colours.',
     'Ultra-realistic extreme close-up photograph of wet black asphalt on a Rotterdam quay at night, lit only by distant cold blue light: tiny reflective grains and a faint uneven sheen where water sits in shallow dips. Blue-black (#121519) with soft blue highlights, one faint orange glint from a far street lamp near one edge. Highlights scattered unevenly, brighter toward one corner, nothing in the centre. Very low contrast, dark overall, real grain detail. SEAMLESS: the texture must tile seamlessly on all four edges. EDGE TO EDGE: asphalt fills the canvas, no kerb, no border, no text.'),
]

CAMERA_EXTRA = (' BACKGROUND FOR CUT-OUT: photographed in a studio on a seamless, perfectly even pure white background (#FFFFFF), lit so the background is evenly overexposed to clean white everywhere, with no floor line, no cast shadow, no reflection under the camera and no gradient, so the camera can be cut out cleanly with an automatic background remover. Crisp, well-defined edges all round, including thin parts such as the monitor arm, cables and rods; the camera does not touch or crop at any edge. EDGE TO EDGE: the white background fills the whole canvas to all four edges; no border, frame, rounded corners, vignette, watermark, logo or text. LIGHT ON THE CAMERA: a large soft key light from the upper left and a thin rim light from the right that traces the outline of the camera body and lens, so the dark camera separates cleanly from the white background and still reads on the blue sky of the site. Matte black anodised metal and rubberised grips with realistic fine scuffs, worn edges and dust; glass of the lens front element with a deep blue-green coating reflection. STYLE: Havenlicht house style, cool neutral grade, the only colour accents are the blue lens coating and one small red record lamp on the camera body. REALISM: ultra-realistic product photograph that looks like a real camera on a real set, not CGI: true metal and rubber textures, correct small screws and engraved markings without readable text, physically correct reflections. AVOID: CGI or 3D-render look, plastic surfaces, extra or melted parts, warped geometry, logos, brand names, readable text, people or hands, a coloured or grey background, shadows on the ground, a tripod.')

def main():
    entries = []
    for t in TEX: entries.append(('tex',) + t)
    for s in S: entries.append(('slot', s))
    lines = []
    people = [s for s in S if s['people']]
    total = len(entries)
    lines.append('# Havenlicht: image generation prompts for the whole site\n')
    lines.append(f'The site uses 60 photos (the hero camera cut-out included) plus 4 background textures, and no photo appears more than twice across all pages. ')
    lines.append(f'One prompt per image on the site: {total} images in all. Every prompt is complete on its own: it already contains the aspect ratio, the pixel size, the quality and realism requirements, the house style, the film look where it applies, the crop safety notes and the list of things to avoid. Copy one prompt into the image generator, nothing else is needed. The `--ar` value is written into each prompt for tools that read it; other tools read the plain "aspect ratio" words.\n')
    lines.append('**File names.** Each file name starts with its prompt number, then the slot name, for example `6-hero-sky.jpg`. Numbers run 1 to %d with no gaps, in the order of this file. Save the files in `public/img/` and run `npm run build`: the build ignores the leading number, so `6-hero-sky.jpg` and `hero-sky.jpg` both work, and each placeholder is replaced automatically. Texture files (1 to 4) replace the drawn textures on every page.\n' % total)
    lines.append('**Formats.** Save photos as high-quality JPG (quality 90 or more) or WebP. Save the hero camera (5) as a PNG with a transparent background after cutting it out: generate it on white, then remove the background with a background remover and check the edges.\n')
    lines.append('## How the pictures are cropped\n')
    lines.append('- The site never stretches a picture. It fills each frame and cuts off what does not fit, always from the centre outward.\n'
                 '- Many pictures appear in several shapes. Each prompt is written for the shape it is generated in, and its CROPS line says how much of the width or height the tightest crop keeps. The subject is always kept inside that safe zone, a little off centre.\n'
                 '- Film key stills (the `-cover` slots) are generated at 16:9 but are cut down to a tall portrait on phone film headers, which keeps only the middle quarter of the width. That is why their subjects sit near the middle.\n'
                 '- Small 2:1 pills sit inside lines of large text in the moving marquees and the home page story. Those prompts name the word next to the pill and ask for a bold simple subject in the middle band, with no people.\n'
                 '- The footer picture sits in an arched window whose top corners are cut away, and slowly pans and zooms; on phones it is cut to 4:5.\n')
    lines.append('## Rules for the edges\n')
    lines.append('Every image fills the canvas to all four edges: no border, frame, mat, rounded corners, drop shadow, letterbox bars, vignette box, watermark, logo, signature, sparkle or text in a corner, and never a photo of a printed or framed picture. Each prompt says this. A generator\'s own corner watermark cannot be removed with a prompt: regenerate or use another tool, and do not save that file. If it would help, the photo script can be extended to trim a plain border as a safety net.\n')
    lines.append('## People\n')
    lines.append(f'{len(people)} of the {total} pictures ({round(len(people)/total*100)}%) show people, always busy with something natural, seen from behind or from the side at a distance, with no faces visible and never blurred faces. There are no portraits or headshots: the team pictures show each person at work from behind. No pill or texture shows people. The pictures with people are: ' + ', '.join(f'{i}' for i, e in enumerate(entries, 1) if e[0] == 'slot' and e[1]['people']) + '.\n')
    lines.append('## Prompts\n')
    group = None
    for i, e in enumerate(entries, 1):
        if e[0] == 'tex':
            _, key, cap, g, size, where, text = e
            grp = 'Background textures'
            body = f'Aspect ratio {label(g)} (--ar {label(g)}), {size[0]} x {size[1]} pixels or larger, highest quality, high resolution. ' + text + ' ' + AVOID
            ratio = label(g)
            fname = f'{i}-{key}.jpg'
        else:
            s = e[1]; key = s['key']; cap = s['cap']; where = s['where']
            g = '3/2' if key == 'hero-camera' else gen_ratio(key)
            ratio = label(g)
            if key == 'hero-camera':
                body = (f'Ultra-realistic studio product photograph, aspect ratio 3:2 (--ar 3:2), 3600 x 2400 pixels or larger, highest quality, high resolution, tack sharp from front to back (f/11, focus stacked look). SUBJECT: {s["subject"]} COMPOSITION: {s["comp"]}' + CAMERA_EXTRA)
                fname = f'{i}-{key}.png'
            else:
                body = prompt(s, g)
                fname = f'{i}-{key}.jpg'
            grp = ('Home page hero' if key.startswith('hero') else 'Home page' if key in ('de-nachtpont-wide', 'showreel') else 'Home page' if not any(key.startswith(p) for p in FILM_LOOK) and not key.startswith(('team-', 'studio-', 'process-', 'cta-', 'film-cta', 'footer')) else
                   'Team' if key.startswith('team-') else 'Studio page' if key.startswith(('studio-', 'process-')) else
                   'Footer' if key.startswith(('cta-', 'film-cta', 'footer')) else 'Film: ' + {'zoutwater': 'Zoutwater', 'de-stille-kade': 'De Stille Kade', 'beton': 'Beton', 'ijsgang': 'IJsgang', 'tegenwind': 'Tegenwind', 'laagwater': 'Laagwater', 'wolkenveld': 'Wolkenveld', 'de-nachtpont': 'De Nachtpont'}[next(p for p in FILM_LOOK if key.startswith(p))])
        if grp != group:
            lines.append(f'### {grp}\n'); group = grp
        ppl = ' · with people' if e[0] == 'slot' and e[1]['people'] else ''
        lines.append(f'#### {i}. {cap}\n')
        lines.append(f'File `{fname}` · {ratio}{ppl} · {where}\n')
        lines.append('```text\n' + body + '\n```\n')
    open(os.path.join(ROOT, 'docs', 'image-prompts.md'), 'w').write('\n'.join(lines))
    print(total, 'prompts,', len(people), 'with people')

main()
