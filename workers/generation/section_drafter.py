"""
Section drafter — generates prose for a single report section.
"""

import json
import anthropic
from pathlib import Path


PROMPTS_DIR = Path(__file__).parent.parent.parent / "prompts" / "sections"

MODEL_MAP = {
    "economy": "claude-haiku-4-5-20251001",
    "balanced": "claude-sonnet-4-6",
    "premium": "claude-opus-4-6",
}

SECTION_PROMPTS = {
    "work_completed": (PROMPTS_DIR / "work-completed.md").read_text(),
}

DEFAULT_SECTION_PROMPT = """Draft this section of the exploration report.

Rules:
- Only use facts present in the structured data and retrieved context.
- Use professional mineral exploration language.
- Do not introduce numeric claims not present in the structured data.
- Return JSON: {key, title, prose, structured_metrics_used[], evidence_notes[], warnings[]}
"""


def draft_section(job: dict) -> dict:
    section = job["section"]
    client = anthropic.Anthropic()
    model = MODEL_MAP.get(job.get("model_profile", "balanced"), "claude-sonnet-4-6")

    system_prompt = SECTION_PROMPTS.get(section["key"], DEFAULT_SECTION_PROMPT)

    user_content = json.dumps({
        "section": section,
        "work_summary": job.get("work_summary", {}),
        "prior_report_context": job.get("prior_report_chunks", [])[:3],
        "jurisdiction": job["jurisdiction"],
        "report_type": job["report_type"],
    })

    message = client.messages.create(
        model=model,
        max_tokens=2048,
        system=system_prompt,
        messages=[{"role": "user", "content": user_content}],
    )

    raw = message.content[0].text
    if "```" in raw:
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]

    return json.loads(raw.strip())
