"""
Outline generator — produces a structured JSON section plan before any prose is written.
"""

import json
import anthropic
from pathlib import Path


SYSTEM_PROMPT = (Path(__file__).parent.parent.parent / "prompts" / "outline" / "system.md").read_text()

MODEL_MAP = {
    "economy": "claude-haiku-4-5-20251001",
    "balanced": "claude-sonnet-4-6",
    "premium": "claude-opus-4-6",
}


def generate_outline(job: dict) -> dict:
    client = anthropic.Anthropic()
    model = MODEL_MAP.get(job.get("model_profile", "balanced"), "claude-sonnet-4-6")

    user_content = json.dumps({
        "project_id": job["project_id"],
        "jurisdiction": job["jurisdiction"],
        "report_type": job["report_type"],
        "work_summary": job.get("work_summary", {}),
        "prior_report_context": job.get("prior_report_chunks", [])[:5],  # top 5 chunks
    })

    message = client.messages.create(
        model=model,
        max_tokens=2048,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_content}],
    )

    raw = message.content[0].text
    if "```" in raw:
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]

    return json.loads(raw.strip())
