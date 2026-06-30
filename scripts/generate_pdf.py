"""
Génération du PDF de documentation - Click & Collect Épiceries Africaines Lyon
Script principal orchestrant la production du document complet.
"""
import os
import sys
import hashlib

# Ajouter le répertoire des scripts du skill PDF
PDF_SKILL_DIR = "/home/z/my-project/skills/pdf"
sys.path.insert(0, os.path.join(PDF_SKILL_DIR, "scripts"))

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch, mm, cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT, TA_JUSTIFY
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle,
    Image, KeepTogether, HRFlowable, CondPageBreak, ListFlowable, ListItem
)
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily
from reportlab.pdfgen import canvas

# ============================================================
# 1. PALETTE DE COULEURS (générée par palette.cascade + enrichie)
# ============================================================
# XL tier: backgrounds
PAGE_BG       = colors.HexColor('#fbf9f5')   # crème chaud (légèrement plus chaud que le défaut)
SECTION_BG    = colors.HexColor('#f3efe6')

# L tier: surfaces
CARD_BG       = colors.HexColor('#ede5d4')
TABLE_STRIPE  = colors.HexColor('#f5efe2')

# M tier: structural fills
HEADER_FILL   = colors.HexColor('#7e7047')   # ocre profond
COVER_BLOCK   = colors.HexColor('#675d3e')

# S tier: edges & icons
BORDER        = colors.HexColor('#d2c8a8')
ICON          = colors.HexColor('#8a6e3f')

# XS tier: emphasis
ACCENT        = colors.HexColor('#c65d3f')   # terracotta vif (accent principal)
ACCENT_2      = colors.HexColor('#4d7c57')   # vert savane (accent secondaire)

# Typography
TEXT_PRIMARY  = colors.HexColor('#1f1c17')
TEXT_MUTED    = colors.HexColor('#7a7261')

# Semantic
SEM_SUCCESS   = colors.HexColor('#3c8554')
SEM_WARNING   = colors.HexColor('#b78428')
SEM_ERROR     = colors.HexColor('#a8493b')
SEM_INFO      = colors.HexColor('#426c96')

# Table colors
TABLE_HEADER_COLOR = HEADER_FILL
TABLE_HEADER_TEXT  = colors.white
TABLE_ROW_EVEN     = colors.white
TABLE_ROW_ODD      = TABLE_STRIPE


# ============================================================
# 2. ENREGISTREMENT DES POLICES
# ============================================================
FONT_DIR = '/usr/share/fonts'

# Chinese fonts (fallback)
pdfmetrics.registerFont(TTFont('NotoSerifSC', f'{FONT_DIR}/truetype/noto-serif-sc/NotoSerifSC-Regular.ttf'))
pdfmetrics.registerFont(TTFont('NotoSerifSC-Bold', f'{FONT_DIR}/truetype/noto-serif-sc/NotoSerifSC-Bold.ttf'))

# English fonts
pdfmetrics.registerFont(TTFont('FreeSerif', f'{FONT_DIR}/truetype/freefont/FreeSerif.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-Bold', f'{FONT_DIR}/truetype/freefont/FreeSerifBold.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-Italic', f'{FONT_DIR}/truetype/freefont/FreeSerifItalic.ttf'))
pdfmetrics.registerFont(TTFont('FreeSerif-BoldItalic', f'{FONT_DIR}/truetype/freefont/FreeSerifBoldItalic.ttf'))

# Code/symbols
pdfmetrics.registerFont(TTFont('DejaVuSans', f'{FONT_DIR}/truetype/dejavu/DejaVuSansMono.ttf'))

registerFontFamily('NotoSerifSC', normal='NotoSerifSC', bold='NotoSerifSC-Bold')
registerFontFamily('FreeSerif', normal='FreeSerif', bold='FreeSerif-Bold',
                   italic='FreeSerif-Italic', boldItalic='FreeSerif-BoldItalic')
registerFontFamily('DejaVuSans', normal='DejaVuSans', bold='DejaVuSans')

# Install font fallback
try:
    from pdf import install_font_fallback
    install_font_fallback()
except Exception as e:
    print(f"Warning: install_font_fallback not available: {e}")


# ============================================================
# 3. STYLES PARAGRAPH
# ============================================================
BODY_FONT = 'FreeSerif'
BODY_BOLD = 'FreeSerif-Bold'
BODY_ITALIC = 'FreeSerif-Italic'

styles = {
    # H1: Chapitre
    'h1': ParagraphStyle(
        name='H1', fontName=BODY_BOLD, fontSize=22, leading=28,
        textColor=ACCENT, spaceBefore=24, spaceAfter=14, alignment=TA_LEFT,
    ),
    # H2: Section
    'h2': ParagraphStyle(
        name='H2', fontName=BODY_BOLD, fontSize=15, leading=21,
        textColor=HEADER_FILL, spaceBefore=18, spaceAfter=10, alignment=TA_LEFT,
    ),
    # H3: Subsection
    'h3': ParagraphStyle(
        name='H3', fontName=BODY_BOLD, fontSize=12, leading=17,
        textColor=TEXT_PRIMARY, spaceBefore=12, spaceAfter=6, alignment=TA_LEFT,
    ),
    # Body
    'body': ParagraphStyle(
        name='Body', fontName=BODY_FONT, fontSize=10.5, leading=16,
        textColor=TEXT_PRIMARY, alignment=TA_JUSTIFY, spaceAfter=8,
    ),
    # Body left (pour listes)
    'body_left': ParagraphStyle(
        name='BodyLeft', fontName=BODY_FONT, fontSize=10.5, leading=16,
        textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceAfter=6,
    ),
    # Bullet
    'bullet': ParagraphStyle(
        name='Bullet', fontName=BODY_FONT, fontSize=10.5, leading=15,
        textColor=TEXT_PRIMARY, alignment=TA_LEFT, leftIndent=18,
        bulletIndent=6, spaceAfter=4, bulletFontName=BODY_BOLD,
    ),
    # Caption
    'caption': ParagraphStyle(
        name='Caption', fontName=BODY_ITALIC, fontSize=9, leading=12,
        textColor=TEXT_MUTED, alignment=TA_CENTER, spaceBefore=4, spaceAfter=12,
    ),
    # Callout
    'callout': ParagraphStyle(
        name='Callout', fontName=BODY_FONT, fontSize=10, leading=15,
        textColor=TEXT_PRIMARY, alignment=TA_LEFT,
        leftIndent=14, rightIndent=8, spaceBefore=8, spaceAfter=8,
        backColor=CARD_BG, borderColor=ACCENT, borderWidth=0,
        borderPadding=8,
    ),
    # Code
    'code': ParagraphStyle(
        name='Code', fontName='DejaVuSans', fontSize=8.5, leading=12,
        textColor=TEXT_PRIMARY, alignment=TA_LEFT,
        leftIndent=12, rightIndent=8, spaceBefore=4, spaceAfter=8,
        backColor=colors.HexColor('#f5f1e8'),
        borderColor=BORDER, borderWidth=0.5, borderPadding=6,
    ),
    # Table header
    'th': ParagraphStyle(
        name='TableHeader', fontName=BODY_BOLD, fontSize=10, leading=13,
        textColor=colors.white, alignment=TA_CENTER,
    ),
    # Table cell
    'tc': ParagraphStyle(
        name='TableCell', fontName=BODY_FONT, fontSize=9.5, leading=13,
        textColor=TEXT_PRIMARY, alignment=TA_LEFT,
    ),
    'tc_center': ParagraphStyle(
        name='TableCellCenter', fontName=BODY_FONT, fontSize=9.5, leading=13,
        textColor=TEXT_PRIMARY, alignment=TA_CENTER,
    ),
    # TOC
    'toc_title': ParagraphStyle(
        name='TocTitle', fontName=BODY_BOLD, fontSize=20, leading=26,
        textColor=ACCENT, alignment=TA_LEFT, spaceAfter=20,
    ),
    'toc1': ParagraphStyle(
        name='TOC1', fontName=BODY_BOLD, fontSize=11, leading=18,
        textColor=TEXT_PRIMARY, leftIndent=0,
    ),
    'toc2': ParagraphStyle(
        name='TOC2', fontName=BODY_FONT, fontSize=10, leading=15,
        textColor=TEXT_MUTED, leftIndent=20,
    ),
}


# ============================================================
# 4. HELPERS
# ============================================================

def add_heading(text, level=0):
    """Crée un heading avec bookmark pour la TOC."""
    style = styles['h1'] if level == 0 else (styles['h2'] if level == 1 else styles['h3'])
    key = f'h_{hashlib.md5(text.encode()).hexdigest()[:8]}'
    p = Paragraph(f'<a name="{key}"/>{text}', style)
    p.bookmark_name = key
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    return p


def body(text):
    return Paragraph(text, styles['body'])


def body_left(text):
    return Paragraph(text, styles['body_left'])


def bullet_list(items, style=None):
    """Crée une liste à puces."""
    s = style or styles['bullet']
    return ListFlowable(
        [ListItem(Paragraph(item, s), value='\u2022') for item in items],
        bulletType='bullet', leftIndent=20, bulletColor=ACCENT, bulletFontSize=10,
        bulletFontName='FreeSerif-Bold',
    )


def callout(text, title=None):
    """Encadré callout avec bordure gauche accent."""
    content = ''
    if title:
        content = f'<b><font color="#{ACCENT.hexval()[2:]}">{title}</font></b><br/>{text}'
    else:
        content = text
    return Paragraph(content, styles['callout'])


def code_block(text):
    """Bloc de code."""
    # Échapper les caractères HTML
    text = text.replace('&', '&').replace('<', '<').replace('>', '>')
    text = text.replace('\n', '<br/>')
    return Paragraph(text, styles['code'])


def make_table(headers, rows, col_ratios=None, header_align='center'):
    """Crée un tableau standard."""
    avail_width = A4[0] - 2 * inch
    if col_ratios:
        col_widths = [r * avail_width for r in col_ratios]
    else:
        col_widths = [avail_width / len(headers)] * len(headers)

    th_style = styles['th']
    tc_style = styles['tc']

    data = [[Paragraph(h, th_style) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(c), tc_style) for c in row])

    t = Table(data, colWidths=col_widths, hAlign='CENTER', repeatRows=1)
    style_cmds = [
        ('BACKGROUND', (0, 0), (-1, 0), HEADER_FILL),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.4, BORDER),
    ]
    # Alternance des lignes
    for i in range(1, len(data)):
        if i % 2 == 1:
            style_cmds.append(('BACKGROUND', (0, i), (-1, i), colors.white))
        else:
            style_cmds.append(('BACKGROUND', (0, i), (-1, i), TABLE_STRIPE))

    t.setStyle(TableStyle(style_cmds))
    return t


def spacer(h=10):
    return Spacer(1, h)


def hr(width="100%"):
    return HRFlowable(width=width, thickness=0.6, color=BORDER,
                      spaceBefore=6, spaceAfter=10)


# ============================================================
# 5. TOC DOCTEMPLATE + HEADER/FOOTER
# ============================================================

class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, 'bookmark_name'):
            level = getattr(flowable, 'bookmark_level', 0)
            text = getattr(flowable, 'bookmark_text', '')
            key = getattr(flowable, 'bookmark_key', '')
            self.notify('TOCEntry', (level, text, self.page, key))


def header_footer(canv, doc):
    """Header + Footer de page."""
    canv.saveState()
    page_w, page_h = A4

    # Header
    canv.setFont('FreeSerif', 8)
    canv.setFillColor(TEXT_MUTED)
    canv.drawString(inch, page_h - 0.5 * inch,
                    "Click & Collect - Épiceries Africaines Lyon")
    canv.drawRightString(page_w - inch, page_h - 0.5 * inch, "Documentation Produit")
    # Filet header
    canv.setStrokeColor(BORDER)
    canv.setLineWidth(0.4)
    canv.line(inch, page_h - 0.6 * inch, page_w - inch, page_h - 0.6 * inch)

    # Footer
    canv.setFont('FreeSerif', 8)
    canv.setFillColor(TEXT_MUTED)
    canv.drawString(inch, 0.45 * inch, "© 2026 - Documentation produite par Z.ai")
    canv.drawRightString(page_w - inch, 0.45 * inch, f"Page {doc.page}")
    # Filet footer
    canv.line(inch, 0.6 * inch, page_w - inch, 0.6 * inch)

    canv.restoreState()


# ============================================================
# 6. ORCHESTRATION
# ============================================================
OUTPUT_BODY = "/home/z/my-project/work/body.pdf"
OUTPUT_FINAL = "/home/z/my-project/download/click_collect_epiceries_africaines_lyon.pdf"


def build_story():
    """Construit tout le contenu du document."""
    from content_toc import build_toc
    from content_ch1_to_3 import build_ch1_to_3
    from content_ch4_to_6 import build_ch4_to_6
    from content_ch7_to_9 import build_ch7_to_9
    from content_ch10_to_13 import build_ch10_to_13

    story = []
    # TOC
    story.extend(build_toc())
    story.append(PageBreak())
    # Chapitres
    story.extend(build_ch1_to_3())
    story.extend(build_ch4_to_6())
    story.extend(build_ch7_to_9())
    story.extend(build_ch10_to_13())
    return story


def main():
    print("Construction du story...")
    story = build_story()

    print("Création du document...")
    doc = TocDocTemplate(
        OUTPUT_BODY,
        pagesize=A4,
        leftMargin=1.0 * inch,
        rightMargin=1.0 * inch,
        topMargin=0.85 * inch,
        bottomMargin=0.85 * inch,
        title="Documentation Click & Collect Épiceries Africaines Lyon",
        author="Z.ai",
        creator="Z.ai",
        subject="Application mobile de Click & Collect pour épiceries africaines",
    )

    print("Génération du PDF corps...")
    doc.multiBuild(story, onFirstPage=header_footer, onLaterPages=header_footer)
    print(f"Corps PDF généré: {OUTPUT_BODY}")

    # Merge cover + body
    print("Fusion couverture + corps...")
    from pypdf import PdfReader, PdfWriter
    from pypdf.generic import RectangleObject
    cover_pdf = "/home/z/my-project/work/cover.pdf"

    A4_W, A4_H = 595.28, 841.89

    def normalize_page_to_a4(page):
        """Normalise une page à la taille A4 standard en ajustant le mediabox."""
        box = page.mediabox
        w, h = float(box.width), float(box.height)
        if abs(w - A4_W) > 0.5 or abs(h - A4_H) > 0.5:
            # Force le mediabox à A4 exact
            page.mediabox = RectangleObject([0, 0, A4_W, A4_H])
            # Aussi le cropbox si présent
            try:
                page.cropbox = RectangleObject([0, 0, A4_W, A4_H])
            except Exception:
                pass
        return page

    writer = PdfWriter()
    # Cover
    cover_page = PdfReader(cover_pdf).pages[0]
    writer.add_page(normalize_page_to_a4(cover_page))
    # Body
    for page in PdfReader(OUTPUT_BODY).pages:
        writer.add_page(normalize_page_to_a4(page))

    writer.add_metadata({
        '/Title': 'Documentation Click & Collect Épiceries Africaines Lyon',
        '/Author': 'Z.ai',
        '/Creator': 'Z.ai',
        '/Subject': 'Application mobile de Click & Collect pour épiceries africaines',
    })

    os.makedirs(os.path.dirname(OUTPUT_FINAL), exist_ok=True)
    with open(OUTPUT_FINAL, 'wb') as f:
        writer.write(f)
    print(f"PDF final: {OUTPUT_FINAL}")


if __name__ == '__main__':
    main()
