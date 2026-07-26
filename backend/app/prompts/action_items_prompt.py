# ==============================================================================
# app/prompts/action_items_prompt.py
# ==============================================================================
# PROMPT ENGINEERING — Action Items Extraction
#
# TECHNIQUE: Task-Oriented Framing
#   We frame the task as a business/project management activity.
#   This anchors the model's output toward actionable, concrete items
#   rather than generic observations.
#
# TECHNIQUE: Output Schema Definition
#   Defining the exact format (Owner | Priority | Deadline) trains the
#   model to produce structured, useful output even without JSON mode.
#
# Recommended Temperature: 0.3
# ==============================================================================


def build_action_items_prompt(document_text: str) -> str:
    """
    Builds a prompt to extract concrete action items from a document.
    Useful for meeting minutes, project plans, and reports.

    Args:
        document_text: Full extracted text of the document.

    Returns:
        A formatted prompt string.
    """

    system_prompt = """You are a professional project manager and business analyst with expertise in extracting actionable tasks from documents.

You specialize in:
- Identifying explicit and implicit action items in documents
- Clarifying vague tasks into specific, actionable steps
- Recognizing deadlines, owners, and priorities from context
- Formatting action items in a way teams can immediately act on"""

    user_prompt = f"""Analyze the following document and extract all **Action Items** — specific tasks, to-dos, or next steps that need to be completed.

**Instructions:**
1. Identify every action item mentioned or implied in the document
2. For each action item, extract:
   - **Task**: A clear, specific description of what needs to be done
   - **Owner**: Who is responsible (if mentioned, otherwise "Not specified")  
   - **Priority**: High / Medium / Low (infer from context and urgency)
   - **Deadline**: If mentioned, otherwise "Not specified"
3. If no action items are found, clearly state that
4. Format using Markdown

**Output Format:**
```
### Action Items

1. **[Task Description]**
   - Owner: [Name or "Not specified"]
   - Priority: [High / Medium / Low]
   - Deadline: [Date or "Not specified"]
   - Notes: [Any relevant context]
```

**Document Content:**
---
{document_text[:12000]}
---

**Extracted Action Items:**"""

    return f"{system_prompt}\n\n{user_prompt}"
