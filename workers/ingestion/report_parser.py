"""
Report parser — extracts and chunks text from prior exploration reports (PDF/DOCX).
"""

import re
import pdfplumber
import docx


def extract_text_from_pdf(path: str) -> str:
    text_parts = []
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
    return "\n\n".join(text_parts)


def extract_text_from_docx(path: str) -> str:
    doc = docx.Document(path)
    return "\n\n".join(p.text for p in doc.paragraphs if p.text.strip())


def chunk_text(text: str, chunk_size: int = 800, overlap: int = 100) -> list[dict]:
    """Split text into overlapping chunks for retrieval indexing."""
    words = text.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk_words = words[i : i + chunk_size]
        chunks.append({
            "text": " ".join(chunk_words),
            "word_offset": i,
        })
        i += chunk_size - overlap
    return chunks


def extract_report_text(job: dict) -> dict:
    path = job["storage_path"]

    if path.lower().endswith(".pdf"):
        text = extract_text_from_pdf(path)
    elif path.lower().endswith(".docx"):
        text = extract_text_from_docx(path)
    else:
        return {"status": "error", "reason": f"Unsupported file type: {path}"}

    # Basic metadata extraction
    tenement_match = re.search(r"E[A-Z]{0,2}\d{1,2}/\d{3,6}|EPM\d{4,6}", text)
    tenement_id = tenement_match.group(0) if tenement_match else None

    chunks = chunk_text(text)

    return {
        "status": "ok",
        "file_id": job["file_id"],
        "project_id": job["project_id"],
        "tenement_id": tenement_id,
        "char_count": len(text),
        "chunk_count": len(chunks),
        "chunks": chunks,
    }
