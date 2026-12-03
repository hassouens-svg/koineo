"""Outils communs aux présentations KOINÉO (python-pptx)."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from PIL import Image

NUIT, NUIT9 = RGBColor(0x18, 0x2B, 0x45), RGBColor(0x0E, 0x1A, 0x2B)
WINE, GOLD, IVORY, WHITE, MUTED = RGBColor(0x76, 0x2F, 0x43), RGBColor(0xC7, 0xA6, 0x6A), RGBColor(0xF5, 0xF3, 0xEF), RGBColor(255, 255, 255), RGBColor(0x6B, 0x7C, 0x93)
FONT = "Poppins"
SKY, SKY7 = RGBColor(0x4E, 0x95, 0xCF), RGBColor(0x24, 0x5C, 0x8F)
LINE = RGBColor(0xE6, 0xE9, 0xEE)
W, H = Inches(13.333), Inches(7.5)
prs = Presentation(); prs.slide_width, prs.slide_height = W, H
BLANK = prs.slide_layouts[6]
IMG, SCR, AS = "public/img/", "docs/screens/", "docs/assets/"


def bg(s, color):
    f = s.background.fill; f.solid(); f.fore_color.rgb = color


def rect(s, x, y, w, h, color, shape=MSO_SHAPE.RECTANGLE, alpha=None, radius=None):
    r = s.shapes.add_shape(shape, x, y, w, h)
    r.fill.solid(); r.fill.fore_color.rgb = color; r.line.fill.background(); r.shadow.inherit = False
    if radius is not None and shape == MSO_SHAPE.ROUNDED_RECTANGLE: r.adjustments[0] = radius
    if alpha is not None:
        from pptx.oxml.ns import qn
        sf = r.fill._xPr.find(qn("a:solidFill"))[0]
        a = sf.makeelement(qn("a:alpha"), {"val": str(int(alpha * 100000))}); sf.append(a)
    return r


def text(s, x, y, w, h, t, size=16, color=NUIT, bold=False, align=PP_ALIGN.LEFT, spacing=None, anchor=MSO_ANCHOR.TOP, line=1.1):
    tb = s.shapes.add_textbox(x, y, w, h); tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0; tf.vertical_anchor = anchor
    parts = t if isinstance(t, list) else [t]
    for i, para in enumerate(parts):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align; p.line_spacing = line
        runs = para if isinstance(para, list) else [(para, color)]
        for rt, rc in runs:
            r = p.add_run(); r.text = rt; f = r.font; f.size = Pt(size); f.bold = bold; f.color.rgb = rc; f.name = FONT
            if spacing is not None:
                r._r.get_or_add_rPr().set("spc", str(spacing))
    return tb


def eyebrow(s, x, y, t, color=SKY7):
    text(s, x, y, Inches(8), Inches(0.3), t.upper(), 11, color, True, spacing=300)


def pic_cover(s, path, x, y, w, h):
    """Image recadrée pour remplir exactement le cadre (object-fit: cover)."""
    im = Image.open(path); iw, ih = im.size; tr = w / h; ir = iw / ih
    p = s.shapes.add_picture(path, x, y, w, h)
    if ir > tr:
        c = (1 - tr / ir) / 2; p.crop_left = p.crop_right = c
    else:
        c = (1 - ir / tr) / 2; p.crop_top = p.crop_bottom = c
    return p


def footer(s, n, dark=False):
    c = RGBColor(0x8A, 0x99, 0xAD) if not dark else RGBColor(0x7F, 0x93, 0xB0)
    text(s, Inches(0.7), Inches(7.0), Inches(6), Inches(0.3), "KOINÉO  ·  L'écosystème qui nous connecte", 9, c, spacing=100)
    text(s, Inches(11.6), Inches(7.0), Inches(1), Inches(0.3), f"{n:02d}", 9, c, True, PP_ALIGN.RIGHT)


def bullets(s, x, y, w, items, size=15, color=NUIT, dot=WINE, gap=0.42):
    for i, it in enumerate(items):
        rect(s, x, y + Inches(gap * i + 0.09), Inches(0.08), Inches(0.08), dot, MSO_SHAPE.OVAL)
        text(s, x + Inches(0.25), y + Inches(gap * i), w, Inches(0.4), it, size, color)


def logo_tile(s, x, y, size=0.6):
    rect(s, x, y, Inches(size), Inches(size), IVORY, MSO_SHAPE.RECTANGLE, radius=0.22)
    pad = size * 0.16
    s.shapes.add_picture(AS + "logo.png", x + Inches(pad), y + Inches(pad * 1.1), Inches(size - 2 * pad))


n = 0
def new(color=WHITE):
    global n; n += 1; s = prs.slides.add_slide(BLANK); bg(s, color); return s

