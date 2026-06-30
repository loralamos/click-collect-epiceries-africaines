"""Module: Table des matières"""
from reportlab.platypus import Paragraph, Spacer
from reportlab.platypus.tableofcontents import TableOfContents
from generate_pdf import styles


def build_toc():
    story = []
    story.append(Paragraph("Sommaire", styles['toc_title']))
    story.append(Spacer(1, 8))

    toc = TableOfContents()
    toc.levelStyles = [styles['toc1'], styles['toc2']]
    story.append(toc)
    return story
