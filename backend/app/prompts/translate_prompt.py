# ==============================================================================
# app/prompts/translate_prompt.py
# ==============================================================================
# PROMPT ENGINEERING — Translation
#
# TECHNIQUE: Context-Aware Translation
#   We provide the document context alongside the selected text.
#   This allows the model to choose domain-appropriate terminology.
#   (e.g. a medical doc → medical terminology in the target language)
#
# TECHNIQUE: Preservation Instructions
#   We explicitly tell the model what NOT to change — formatting, structure,
#   technical terms. Without this, models often over-translate.
#
# Recommended Temperature: 0.2 (accuracy over creativity)
# ==============================================================================


def build_translate_prompt(
    selected_text: str,
    target_language: str,
    document_context: str = "",
) -> str:
    """
    Builds a professional translation prompt with document context awareness.

    Args:
        selected_text: The text passage to translate.
        target_language: Target language name (e.g. "Spanish", "French").
        document_context: Optional excerpt from the broader document for context.

    Returns:
        A formatted prompt string.
    """

    context_section = ""
    if document_context:
        # Provide first 1000 chars as context to help with domain-specific translation
        context_section = f"""
**Document Context (for reference only — do NOT translate this):**
---
{document_context[:1000]}
---
"""

    system_prompt = f"""You are a professional translator fluent in {target_language} with deep expertise in technical, legal, academic, and business translation.

Your translations are:
- Precise and faithful to the original meaning
- Naturally fluent in the target language (not word-for-word literal)
- Appropriate in tone and formality to match the source text
- Preserving of technical terms, proper nouns, and special formatting"""

    user_prompt = f"""Translate the following text into **{target_language}**.
{context_section}
**Rules:**
1. Translate ONLY the text in the "Text to Translate" section below
2. Preserve the original formatting (paragraphs, bullet points, etc.)
3. Keep proper nouns, brand names, and technical terms as-is unless a standard translation exists
4. Match the tone and formality of the source text
5. Do NOT add explanations, footnotes, or commentary
6. Output ONLY the translation — nothing else

**Text to Translate:**
---
{selected_text}
---

**{target_language} Translation:**"""

    return f"{system_prompt}\n\n{user_prompt}"
