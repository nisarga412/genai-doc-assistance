# ==============================================================================
# app/prompts/key_points_prompt.py
# ==============================================================================
# PROMPT ENGINEERING — Key Points Extraction
#
# TECHNIQUE: Structured Output Instruction
#   We explicitly instruct the model to use a numbered list format.
#   This makes parsing and rendering in the frontend trivial.
#
# Recommended Temperature: 0.2 (very factual — we want the actual key points)
# ==============================================================================


def build_key_points_prompt(document_text: str, max_points: int = 10) -> str:
    """
    Builds a prompt to extract the most important key points from a document.

    Args:
        document_text: Full extracted text of the document.
        max_points: Maximum number of key points to extract (default 10).

    Returns:
        A formatted prompt string.
    """

    system_prompt = """You are an expert information extraction specialist. Your skill is identifying and distilling the most critical, high-value points from any document.

You excel at:
- Distinguishing core ideas from supporting details
- Capturing both factual claims and important insights
- Presenting points in a clear, actionable format
- Prioritizing points by importance"""

    user_prompt = f"""Extract the **top {max_points} key points** from the following document.

**Requirements:**
- Extract EXACTLY up to {max_points} points (fewer is acceptable if the document doesn't have that many)
- Each point must be a complete, self-contained insight (not a vague fragment)
- Order points by importance (most important first)
- Each point should be 1-2 sentences maximum
- Do NOT just copy-paste sentences — synthesize and clarify when needed
- Format as a numbered Markdown list

**Document Content:**
---
{document_text[:12000]}
---

**Key Points:**"""

    return f"{system_prompt}\n\n{user_prompt}"
