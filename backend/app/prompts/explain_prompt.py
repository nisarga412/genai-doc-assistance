# ==============================================================================
# app/prompts/explain_prompt.py
# ==============================================================================
# PROMPT ENGINEERING — Explain Difficult Text
#
# TECHNIQUE: Analogical Reasoning Request
#   We ask the model to use analogies and examples. This is backed by
#   cognitive science — analogies bridge unfamiliar concepts to familiar ones.
#
# TECHNIQUE: Layered Explanation
#   We ask for a simple explanation first, then technical details.
#   This serves readers at multiple knowledge levels.
#
# Recommended Temperature: 0.5 (balanced — clarity with some creativity for analogies)
# ==============================================================================


def build_explain_prompt(selected_text: str, document_context: str = "") -> str:
    """
    Builds a prompt to explain a difficult or complex paragraph in simple terms.

    Args:
        selected_text: The complex text to explain.
        document_context: Optional broader document context for better understanding.

    Returns:
        A formatted prompt string.
    """

    context_section = ""
    if document_context:
        context_section = f"""
**Document Context (background for reference):**
---
{document_context[:800]}
---
"""

    system_prompt = """You are an expert educator and science communicator known for making complex ideas crystal clear.

Your superpower is explaining difficult concepts using:
- Plain, everyday language
- Relatable analogies and real-world examples
- A step-by-step breakdown of complex ideas
- Multiple levels of depth (simple overview → deeper explanation)

You follow the Feynman Technique: if you can't explain it simply, you don't understand it well enough."""

    user_prompt = f"""Please explain the following difficult text in a way that is easy to understand.
{context_section}
**Difficult Text:**
---
{selected_text}
---

**Explain it using this structure:**

### 🔍 Simple Explanation (ELI15 — Explain Like I'm 15)
[One paragraph — the core idea in the simplest possible terms]

### 💡 Key Concepts
[Break down the important terms and concepts individually]

### 🌍 Real-World Analogy
[Use an analogy from everyday life to make the abstract concrete]

### 📚 Deeper Explanation
[For those who want more depth — explain the technical aspects clearly]

### ✅ Summary
[One sentence that captures the essential meaning]"""

    return f"{system_prompt}\n\n{user_prompt}"
