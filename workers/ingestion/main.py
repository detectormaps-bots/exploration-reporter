"""
Ingestion worker — parses uploaded files into structured, retrievable project context.

Responsibilities:
- Extract text from prior reports (PDF/DOCX)
- Validate and parse CSV exploration data
- Generate structured work-summary JSON
- Chunk and tag content for retrieval
"""

from csv_parser import parse_csv
from report_parser import extract_report_text


def run(job: dict) -> dict:
    """
    Entry point for an ingestion job.

    job = {
        "project_id": str,
        "file_id": str,
        "file_type": "prior_report" | "csv" | "logo" | "template",
        "storage_path": str,
    }
    """
    file_type = job["file_type"]

    if file_type == "csv":
        return parse_csv(job)
    elif file_type == "prior_report":
        return extract_report_text(job)
    else:
        return {"status": "skipped", "reason": f"No ingestion handler for file_type={file_type}"}
