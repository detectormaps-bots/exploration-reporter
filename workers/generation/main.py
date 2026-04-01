"""
Generation worker — orchestrates the AI report drafting pipeline.

Pipeline:
  A. Deterministic extraction (CSV → work summary JSON) — done by ingestion worker
  B. Retrieve relevant context per section
  C. Generate outline JSON
  D. Draft sections one at a time
  E. Run critique pass per section
  F. Assemble final structure (DOCX rendering done by docx worker)
"""

from outline import generate_outline
from section_drafter import draft_section
from critic import critique_section


def run(job: dict) -> dict:
    """
    Entry point for a report generation job.

    job = {
        "project_id": str,
        "report_job_id": str,
        "jurisdiction": str,
        "report_type": str,
        "work_summary": dict,           # from ingestion worker
        "prior_report_chunks": list,    # from retrieval
        "model_profile": "economy" | "balanced" | "premium",
    }
    """
    outline = generate_outline(job)

    sections = []
    for section_spec in outline["sections"]:
        draft = draft_section({**job, "section": section_spec})
        critique = critique_section(draft, job)

        sections.append({
            "spec": section_spec,
            "draft": draft,
            "critique": critique,
            "status": "approved" if critique["passed"] else "flagged",
        })

    return {
        "status": "ok",
        "report_job_id": job["report_job_id"],
        "outline": outline,
        "sections": sections,
    }
