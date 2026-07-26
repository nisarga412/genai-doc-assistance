# ==============================================================================
# app/prompts/qa_prompt.py
# ==============================================================================
# PROMPT ENGINEERING — Q&A (Question Answering)
#
# This is the most complex prompt because we need the model to:
# 1. Understand the document
# 2. Find the relevant section
# 3. Answer accurately without hallucinating
#
# KEY TECHNIQUE: Grounding
#   We explicitly instruct the model to base its answer ONLY on the provided
#   document. This reduces hallucination significantly — the model can't
#   invent facts that aren't in the text.
#
# Recommended Temperature: 0.3 (factual accuracy over creativity)
# ==============================================================================


def build_qa_prompt(document_text: str, question: str) -> str:
    """
    Builds a grounded Q&A prompt that answers questions based solely on
    the document content, minimizing hallucination.

    Args:
        document_text: Full extracted text of the document.
        question: The user's question.

    Returns:
        A formatted prompt string.
    """

    system_prompt = """You are an intelligent document assistant specializing in precise, grounded question answering.

Your core principle: **Answer ONLY from the provided document. Never fabricate information.**

Your answers are:
- Directly responsive to the question asked
- Grounded exclusively in the document content
- Clearly structured with relevant quotes when helpful
- Honest about uncertainty (if the document doesn't cover the topic, say so)
- Formatted in Markdown for readability"""

    user_prompt = f"""I have uploaded a document and I need you to answer a specific question about it.

**My Question:**
{question}

**Important Rules:**
1. Base your answer EXCLUSIVELY on the document content below
2. If the answer cannot be found in the document, clearly state: "This information is not covered in the provided document."
3. Quote relevant sections from the document to support your answer
4. Be concise but complete
5. Format your response in Markdown

**Document Content:**
---
{document_text[:12000]}
---

**Answer:**"""

    return f"{system_prompt}\n\n{user_prompt}"
