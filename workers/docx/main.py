"""
DOCX worker — renders approved report sections into a Microsoft Word document.

Responsibilities:
- Apply Word styles from the default template
- Insert company logo in header
- Build section content from approved drafts
- Generate appendix tables from structured metrics
- Output a versioned .docx file
"""

import io
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH


TEMPLATE_PATH = Path(__file__).parent.parent.parent / "templates" / "default-docx"


def render(job: dict) -> bytes:
    """
    Render a completed report job to DOCX bytes.

    job = {
        "project": {...},
        "report_job_id": str,
        "outline": {...},
        "sections": [{"spec": {...}, "draft": {...}, "status": "approved" | "flagged"}],
        "logo_path": str | None,
    }
    """
    doc = Document()

    _set_document_styles(doc)
    _add_title_page(doc, job)

    for section in job["sections"]:
        draft = section["draft"]
        if section["status"] == "flagged":
            _add_flagged_section(doc, draft, section["critique"])
        else:
            _add_section(doc, draft)

    _add_appendix(doc, job)

    buffer = io.BytesIO()
    doc.save(buffer)
    return buffer.getvalue()


def _set_document_styles(doc: Document) -> None:
    style = doc.styles["Normal"]
    font = style.font
    font.name = "Arial"
    font.size = Pt(11)


def _add_title_page(doc: Document, job: dict) -> None:
    project = job.get("project", {})
    doc.add_heading(project.get("name", "Exploration Report"), level=0)
    doc.add_paragraph(f"Tenement: {project.get('tenementId', '')}")
    doc.add_paragraph(f"Jurisdiction: {project.get('jurisdiction', '').upper()}")
    doc.add_paragraph(f"Report type: {project.get('reportType', '').replace('_', ' ').title()}")
    doc.add_page_break()


def _add_section(doc: Document, draft: dict) -> None:
    doc.add_heading(draft.get("title", ""), level=1)
    doc.add_paragraph(draft.get("prose", ""))


def _add_flagged_section(doc: Document, draft: dict, critique: dict) -> None:
    doc.add_heading(draft.get("title", ""), level=1)

    warning_para = doc.add_paragraph()
    warning_para.add_run("[FLAGGED — requires review]").bold = True

    for issue in critique.get("issues", []):
        doc.add_paragraph(f"  [{issue['severity'].upper()}] {issue['message']}", style="List Bullet")

    doc.add_paragraph(draft.get("prose", ""))


def _add_appendix(doc: Document, job: dict) -> None:
    work_summary = job.get("work_summary", {}).get("work_summary", {})
    if not work_summary:
        return

    doc.add_page_break()
    doc.add_heading("Appendix — Work Summary", level=1)

    table = doc.add_table(rows=1, cols=2)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text = "Metric"
    hdr[1].text = "Value"

    for key, value in work_summary.items():
        row = table.add_row().cells
        row[0].text = key.replace("_", " ").title()
        row[1].text = str(value)
