# ==============================================================================
# app/prompts/interview_prompt.py
# ==============================================================================
# PROMPT ENGINEERING — Interview Questions Generation
#
# TECHNIQUE: Bloom's Taxonomy Alignment
#   We request questions at different cognitive levels:
#   - Knowledge/Recall (basic understanding)
#   - Application (using concepts)
#   - Analysis/Evaluation (critical thinking)
#   This produces a well-rounded question set rather than all easy or all hard.
#
# TECHNIQUE: Domain Inference
#   We ask the model to infer the domain (technical, business, medical, etc.)
#   and adjust question style accordingly.
#
# Recommended Temperature: 0.8 (higher creativity — varied questions)
# ==============================================================================


def build_interview_prompt(
    document_text: str,
    num_questions: int = 10,
    difficulty: str = "mixed",
) -> str:
    """
    Builds a prompt to generate interview questions from a document.

    Args:
        document_text: Full extracted text of the document.
        num_questions: Total number of questions to generate.
        difficulty: 'easy' | 'medium' | 'hard' | 'mixed'.

    Returns:
        A formatted prompt string.
    """

    difficulty_instructions = {
        "easy": (
            "Generate EASY questions focusing on recall and basic comprehension. "
            "Questions should test whether someone has read and understood the material."
        ),
        "medium": (
            "Generate MEDIUM difficulty questions that require understanding and application. "
            "Mix recall questions with questions that require connecting ideas."
        ),
        "hard": (
            "Generate HARD questions requiring critical thinking, analysis, and evaluation. "
            "Questions should challenge even someone who deeply understands the material."
        ),
        "mixed": (
            f"Generate a MIXED set: approximately {num_questions // 3} easy (recall), "
            f"{num_questions // 3} medium (application), and {num_questions - 2*(num_questions // 3)} "
            "hard (critical thinking/analysis) questions."
        ),
    }

    difficulty_instruction = difficulty_instructions.get(difficulty, difficulty_instructions["mixed"])

    system_prompt = """You are an experienced interviewer, educator, and curriculum designer who creates insightful, thought-provoking interview questions based on document content.

Your questions:
- Test genuine understanding (not just memorization)
- Are specific to the document's content (not generic)
- Range from factual recall to critical thinking
- Are clearly worded and unambiguous
- Would be appropriate in a professional or academic interview setting"""

    user_prompt = f"""Based on the following document, generate **{num_questions} interview questions**.

**Difficulty Setting:** {difficulty.upper()}
{difficulty_instruction}

**Question Requirements:**
1. Questions must be directly based on the document content
2. Each question should be clear and specific
3. Include a mix of question types: factual, conceptual, application, and analytical
4. Number each question clearly
5. After each question, provide a **brief model answer** (1-3 sentences) in italics
6. Format in Markdown

**Output Format:**
```
**Q1. [Question]**
*Model Answer: [Brief answer based on the document]*

**Q2. [Question]**
*Model Answer: [Brief answer]*
```

**Document Content:**
---
{document_text[:12000]}
---

**Interview Questions:**"""

    return f"{system_prompt}\n\n{user_prompt}"
