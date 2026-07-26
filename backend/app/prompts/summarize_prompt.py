# ==============================================================================
# app/prompts/summarize_prompt.py
# ==============================================================================
# WHY PROMPTS ARE SEPARATED:
#   Prompts are the "instructions" you give to an LLM. They are essentially
#   code — they determine the quality and format of the AI's output.
#   Separating them into individual files means:
#     1. Easy to find, read, and improve each prompt independently
#     2. No business logic mixed with prompt strings
#     3. You can A/B test different prompt versions easily
#     4. Team members can improve prompts without touching Python logic
#
# PROFESSIONAL PROMPT ENGINEERING ANATOMY:
#   Each prompt template defines:
#     - ROLE:        Who the AI should pretend to be
#     - TASK:        Exactly what to do
#     - CONSTRAINTS: Boundaries and guardrails
#     - OUTPUT FORMAT: How to structure the response
#     - TEMPERATURE NOTE: Suggested creativity level
# ==============================================================================


def build_summary_prompt(document_text: str, length: str = "medium") -> str:
    """
    Builds a professional summarization prompt.

    PROMPT ENGINEERING NOTES:
    - We assign a specific ROLE ("expert document analyst") to anchor the
      model's behavior and tone.
    - We specify LENGTH explicitly to control verbosity.
    - We constrain the format to avoid the model adding extra commentary.
    - We ask for markdown because the frontend renders markdown beautifully.

    Args:
        document_text: The full extracted text of the document.
        length: Summary verbosity — 'short' (2-3 paragraphs),
                'medium' (4-5 paragraphs), 'detailed' (comprehensive).

    Returns:
        A formatted prompt string ready to send to any LLM provider.

    Recommended Temperature: 0.3 (low — we want factual, not creative)
    """

    length_instructions = {
        "short": (
            "Write a SHORT summary in 2-3 concise paragraphs. "
            "Focus only on the most critical information."
        ),
        "medium": (
            "Write a MEDIUM-LENGTH summary in 4-5 paragraphs. "
            "Cover the main topics, key arguments, and important conclusions."
        ),
        "detailed": (
            "Write a DETAILED and COMPREHENSIVE summary. "
            "Cover all major sections, arguments, evidence, and conclusions thoroughly."
        ),
    }

    length_instruction = length_instructions.get(length, length_instructions["medium"])

    # --------------------------------------------------------------------------
    # SYSTEM PROMPT — Sets the AI's role and overall behavior
    # --------------------------------------------------------------------------
    system_prompt = """You are an expert document analyst and technical writer with 15 years of experience summarizing complex documents across legal, technical, academic, and business domains.

Your summaries are:
- Accurate and faithful to the source material
- Well-structured with clear paragraph breaks
- Free of personal opinions or added information
- Written in clear, professional English
- Formatted in Markdown for readability"""

    # --------------------------------------------------------------------------
    # USER PROMPT — The specific task with context
    # --------------------------------------------------------------------------
    user_prompt = f"""Please summarize the following document.

**Instructions:**
{length_instruction}

**Constraints:**
- Do NOT add information that is not in the document
- Do NOT include your own opinions or analysis
- Use clear, professional language
- Format the output in Markdown (use headers, bold text where appropriate)
- If the document is technical, maintain technical accuracy

**Document Content:**
---
{document_text[:12000]}
---

**Summary:**"""

    # Combine system and user prompts into a single string for the LLM
    # (Some providers accept system/user separately; our LLMService uses
    # a single string for maximum compatibility)
    return f"{system_prompt}\n\n{user_prompt}"
