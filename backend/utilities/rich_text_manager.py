from bs4 import BeautifulSoup, Tag
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_COLOR_INDEX
from bs4.element import NavigableString
from docx.shared import Pt, RGBColor

from backend.utilities.add_hyperlink import add_hyperlink
from backend.utilities.placeholder_manager import find_paragraphs_with_placeholder
def add_rich_text(doc, text, placeholder):
    soup = BeautifulSoup(text, "html.parser")

    paragraphs_to_replace = find_paragraphs_with_placeholder(doc, placeholder)

    for paragraph in paragraphs_to_replace:
        paragraph.clear()
        for element in soup.children:
            p = paragraph.insert_paragraph_before()
            if element.name in ["h1", "h2", "h3", "h4", "p"]:
                size_map = {
                    "h1": 24,
                    "h2": 20,
                    "h3": 18,
                    "h4": 16,
                    "h5": 14,
                    "h6": 13,
                    "p":  11,
                }
                set_paragraph_alignment(p, element)
                for child in element.children:
                    apply_recursive_styles(p, child, size=Pt(size_map[element.name]))
            # handle paragraphs
            elif element.name == "p":
                p = paragraph.insert_paragraph_before()
                set_paragraph_alignment(p, element)
                for sub in element.children:
                    apply_recursive_styles(p,sub)
            # handle lists: unordered
            elif element.name == "ul":
                for li in element.find_all("li", recursive=False):
                    li_paragraph = paragraph.insert_paragraph_before()
                    inner_p = li.find("p")
                    if inner_p:
                        set_paragraph_alignment(li_paragraph, inner_p)
                        li_paragraph.add_run("• ")
                        for sub in inner_p.children:
                            apply_recursive_styles(li_paragraph,sub)    
                    else:
                        set_paragraph_alignment(li_paragraph, li)
                        li_paragraph.add_run("• ")
                        for sub in li.children:
                            apply_recursive_styles(li_paragraph,sub)
            # handle lists: ordered
            elif element.name == "ol":
                for i, li in enumerate(element.find_all("li", recursive=False), 1):
                    li_paragraph = paragraph.insert_paragraph_before()
                    inner_p = li.find("p")
                    if inner_p:
                        set_paragraph_alignment(li_paragraph, inner_p)
                        li_paragraph.add_run(f"{i}. ")
                        for sub in inner_p.children:
                            apply_recursive_styles(li_paragraph,sub)        
                    else:
                        set_paragraph_alignment(li_paragraph, li)
                        li_paragraph.add_run(f"{i}. ")
                        for sub in li.children:
                            apply_recursive_styles(li_paragraph,sub)
            else:
                print(f"Unhandled element: {element.name}")


def set_paragraph_alignment(paragraph, element):
    style = element.get("style", "")
    if "text-align: center" in style:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif "text-align: right" in style:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    elif "text-align: left" in style:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
    elif "text-align: justify" in style:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY


# recursive function to add recurring styles
def apply_recursive_styles(container, node, bold=False, italic=False, underline=False, size=None, highlight=False, color=RGBColor(0, 0, 0)):
    try:
        if isinstance(node, NavigableString):
            run = container.add_run(str(node))
            run.bold = bold
            run.italic = italic
            run.underline = underline
            run.font.color.rgb = color
            
            if size:
                run.font.size = size 
                
            if highlight:
                run.font.highlight_color = WD_COLOR_INDEX.YELLOW
        elif isinstance(node, Tag):
            tag_name = node.name.lower()
            new_bold = bold or tag_name in ["strong", "b"]
            new_italic = italic or tag_name in ["em", "i"]
            new_underline = underline or tag_name == "u"
            new_highlight = highlight or tag_name == "mark"
            new_color = color
            
            if tag_name == "a":
                href = node.get("href", "")
                text = node.get_text()
                add_hyperlink(container, href, text)
                return
            
            if tag_name == "br":
                container.add_run().add_break()
            
            if tag_name == "span":
                style = node.get("style", "")
                if "color: #F03E3E" in style:
                    new_color = RGBColor(240, 62, 62)
                elif "color: #7048E8" in style:
                    new_color = RGBColor(112, 72, 232)
                elif "color: #1098AD" in style:
                    new_color = RGBColor(16, 152, 173)
                elif "color: #37B24D" in style:
                    new_color = RGBColor(55, 178, 77)
                elif "color: #F59F00" in style:
                    new_color = RGBColor(245, 159, 0)

            for child in node.children:
                apply_recursive_styles(container, child, new_bold, new_italic, new_underline, size, new_highlight, new_color)
                
    except Exception as e:
        print(e)