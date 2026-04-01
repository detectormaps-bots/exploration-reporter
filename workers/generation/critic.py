"""
Critic — validates a drafted section against its sources and rules.
"""

import json
import anthropic
from pathlib import Path


SYSTEM_PROMPT = (Path(__file__).parent.parent.parent / "prompts" / "critique" / "section-review.md").read_text()

MODEL_MAP = {
    "economy": "claude-haiku-4-5-20251001",
    "balanced": "claude-haiku-4-5-20251001",  # use cheaper model for critique pass
    "premium": "claude-sonnet-4-6",
}


def critique_section(draft: dict, job: dict) -> dict:
    client = anthropic.Anthropic()
    model = MODEL_MAP.get(job.get("model_profile", "balanced"), "claude-haiku-4-5-20251001")

    user_content = json.dumps({
        "draft": draft,
        "work_summary": job.get("work_summary", {}),
        "jurisdiction": job["jurisdiction"],
        "report_type": job["report_type"],
    })

    message = client.messages.create(
        model=model,
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_content}],
    )

    raw = message.content[0].text
    if "```" in raw:
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]

    return json.loads(raw.strip())
