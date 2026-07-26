# ==============================================================================
# app/prompts/rewrite_prompt.py
# ==============================================================================
# PROMPT ENGINEERING — Text Rewriting
#
# TECHNIQUE: Style Persona Assignment
#   Instead of vague instructions like "make it better", we assign specific
#   writing personas (professional, academic, simple, casual). Each persona
#   has a clear definition so the model knows exactly what to produce.
#
# TECHNIQUE: Constraint Sandwich
#   We wrap the task between constraints BEFORE and AFTER the text.
#   This reduces the chance the model "forgets" earlier instructions.
#
# Recommended Temperature: 0.7 (moderate — rewriting benefits from some creativity)
# ==============================================================================


def build_rewrite_prompt(selected_text: str, style: str = "professional") -> str:
    """
    Builds a style-specific text rewriting prompt.

    Args:
        selected_text: The text passage to rewrite.
        style: Writing style — 'professional' | 'simple' | 'academic' | 'casual'.

    Returns:
        A formatted prompt string.
    """

    style_definitions = {
        "professional": {
            "description": "formal, business-appropriate, polished, and authoritative",
            "rules": [
                "Use formal vocabulary and professional tone",
                "Avoid contractions and informal language",
                "Use active voice where possible",
                "Be precise and concise",
            ],
        },
        "simple": {
            "description": "clear, easy-to-understand, accessible to a general audience",
            "rules": [
                "Use short sentences and simple words",
                "Avoid jargon and technical terms (replace with plain equivalents)",
                "Write at approximately a 8th-grade reading level",
                "Make it easy for anyone to understand on first read",
            ],
        },
        "academic": {
            "description": "scholarly, evidence-based, structured, and analytical",
            "rules": [
                "Use formal academic language and vocabulary",
                "Structure arguments logically",
                "Use hedging language where appropriate (e.g., 'suggests', 'indicates')",
                "Maintain an objective, third-person perspective",
            ],
        },
        "casual": {
            "description": "friendly, conversational, warm, and approachable",
            "rules": [
                "Use a friendly, conversational tone",
                "Contractions are encouraged",
                "Keep it natural and easy to read",
                "Speak directly to the reader using 'you'",
            ],
        },
    }

    style_info = style_definitions.get(style, style_definitions["professional"])

    rules_formatted = "\n".join(f"   {i+1}. {rule}" for i, rule in enumerate(style_info["rules"]))

    system_prompt = f"""You are a master writing coach and editor who specializes in adapting text for different audiences and purposes.

You have deep expertise in the **{style.upper()}** writing style, which is: {style_info['description']}.

You always:
- Preserve the original meaning completely
- Transform only the style, not the substance
- Produce polished, publication-ready text"""

    user_prompt = f"""Rewrite the following text in a **{style.upper()}** style.

**Style Rules for {style.title()}:**
{rules_formatted}

**Critical Constraints:**
- Preserve ALL the original information and meaning
- Do NOT add new information or opinions
- Do NOT remove important facts
- Output ONLY the rewritten text — no explanations or commentary
- Maintain roughly the same length (±20%)

**Original Text:**
---
{selected_text}
---

**Rewritten Text ({style.title()} Style):**"""

    return f"{system_prompt}\n\n{user_prompt}"
