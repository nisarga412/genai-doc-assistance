# ==============================================================================
# app/api/routes.py
# ==============================================================================
# WHY ROUTES ARE THIN:
#   This file contains ONLY request routing logic — receiving HTTP requests,
#   calling services, and returning responses. ALL business logic lives in
#   services/ and prompts/. This is the Controller layer in MVC pattern.
#
# WHY NO BUSINESS LOGIC IN ROUTES?
#   1. Routes are harder to unit test (they need HTTP context)
#   2. Business logic in routes can't be reused by other routes
#   3. Routes should be "boring" — just wire things together
#
# HOW FASTAPI PROCESSES REQUESTS:
#   1. Client sends HTTP request to an endpoint (e.g. POST /chat)
#   2. FastAPI validates the request body against the Pydantic schema
#   3. If validation fails → auto 422 error (no code needed from us)
#   4. If validation passes → our function is called with the parsed object
#   5. Our function calls services → gets result → returns response schema
#   6. FastAPI serializes the response to JSON automatically
#
# HOW DEPENDENCY INJECTION WORKS:
#   FastAPI's Depends() is used to inject shared resources (settings, services)
#   into route functions. This avoids global state and makes testing easy:
#   just override the dependency in tests with a mock.
# ==============================================================================

import uuid
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status

from app.config.settings import Settings, get_settings
from app.schemas.document import (
    UploadResponse,
    ChatRequest,
    SummaryRequest,
    KeyPointsRequest,
    RewriteRequest,
    TranslateRequest,
    ExplainRequest,
    ActionItemsRequest,
    InterviewRequest,
    AIResponse,
    HealthResponse,
)
from app.services.document_parser import document_parser
from app.services.llm_service import llm_service
from app.utils.file_handler import validate_uploaded_file, read_file_bytes, get_file_extension
from app.utils.logger import get_logger

# Import all prompt builders
from app.prompts.summarize_prompt import build_summary_prompt
from app.prompts.qa_prompt import build_qa_prompt
from app.prompts.key_points_prompt import build_key_points_prompt
from app.prompts.action_items_prompt import build_action_items_prompt
from app.prompts.translate_prompt import build_translate_prompt
from app.prompts.rewrite_prompt import build_rewrite_prompt
from app.prompts.explain_prompt import build_explain_prompt
from app.prompts.interview_prompt import build_interview_prompt

logger = get_logger(__name__)

# ------------------------------------------------------------------------------
# In-Memory Session Store
# WHY: Per requirements, no database. We store uploaded document text in a
# Python dict keyed by a generated document_id (UUID).
# LIMITATION: Data is lost on server restart — this is acceptable for a
# learning project. A production app would use Redis or a database.
# ------------------------------------------------------------------------------
# Structure: { document_id: { "text": str, "filename": str, "file_type": str } }
document_store: dict[str, dict] = {}

# Create the APIRouter — this is mounted in main.py under /api/v1
router = APIRouter()


# ==============================================================================
# HEALTH CHECK — GET /health
# ==============================================================================

@router.get(
    "/health",
    response_model=HealthResponse,
    tags=["Health"],
    summary="Check API health status",
)
def health_check(settings: Settings = Depends(get_settings)) -> HealthResponse:
    """
    Simple health check endpoint.
    Used by monitoring tools to verify the service is running.
    Dependency Injection: `settings` is injected by FastAPI's Depends() system.
    """
    return HealthResponse(
        status="ok",
        app_name=settings.app_name,
        version=settings.app_version,
        ai_provider="gemini",
        model=llm_service.model_name,
    )


# ==============================================================================
# UPLOAD DOCUMENT — POST /upload
# ==============================================================================

@router.post(
    "/upload",
    response_model=UploadResponse,
    tags=["Document"],
    summary="Upload a PDF, DOCX, or TXT document",
    status_code=status.HTTP_201_CREATED,
)
async def upload_document(
    file: UploadFile = File(..., description="The document file to upload"),
    settings: Settings = Depends(get_settings),
) -> UploadResponse:
    """
    Accepts a file upload, validates it, extracts the text, and stores it
    in the in-memory session store. Returns a document_id for subsequent requests.

    HOW FILE UPLOAD WORKS IN FASTAPI:
    - `UploadFile` is FastAPI's file upload type
    - `python-multipart` must be installed to handle multipart/form-data
    - The file is available as a stream — we read it with `await file.read()`
    """
    # Step 1: Validate file type and size
    validate_uploaded_file(
        file=file,
        allowed_extensions=settings.allowed_extensions_list,
        max_size_bytes=settings.max_upload_size_bytes,
    )

    # Step 2: Read file bytes (also validates size)
    file_bytes = await read_file_bytes(file, max_size_bytes=settings.max_upload_size_bytes)

    # Step 3: Determine file extension
    extension = get_file_extension(file.filename or "")

    # Step 4: Parse document text using the document parser service
    try:
        extracted_text = document_parser.parse(file_bytes, extension)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e),
        )

    # Step 5: Generate a unique document ID for this session
    document_id = str(uuid.uuid4())

    # Step 6: Store document in memory
    document_store[document_id] = {
        "text": extracted_text,
        "filename": file.filename,
        "file_type": extension,
    }

    logger.info(
        f"Document stored | id={document_id} | file='{file.filename}' "
        f"| chars={len(extracted_text)} | words≈{len(extracted_text.split())}"
    )

    return UploadResponse(
        document_id=document_id,
        filename=file.filename or "unknown",
        file_type=extension,
        character_count=len(extracted_text),
        word_count=len(extracted_text.split()),
        preview=extracted_text[:500],
    )


# ==============================================================================
# HELPER — Gets document text from store, raises 404 if not found
# ==============================================================================

def get_document_text(document_id: str) -> str:
    """
    Retrieves document text from the in-memory store.
    Raises HTTP 404 if the document_id is not found.

    This is a helper used by all AI endpoint handlers below.
    It's a plain function (not a FastAPI Depends) because it needs
    the document_id parameter, which comes from the request body.
    """
    doc = document_store.get(document_id)
    if not doc:
        logger.warning(f"Document not found | id={document_id}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                f"Document '{document_id}' not found. "
                "Please upload a document first using POST /upload. "
                "Note: documents are stored in memory and are lost on server restart."
            ),
        )
    return doc["text"]


def run_ai_task(prompt: str, task_name: str, document_id: str) -> AIResponse:
    """
    Wrapper that calls the LLM service and handles errors consistently.
    All AI endpoints use this helper to avoid duplicating error handling.

    This is the DRY principle (Don't Repeat Yourself) in action.
    """
    try:
        result = llm_service.generate(prompt)
        logger.info(f"AI task completed | task='{task_name}' | doc_id={document_id}")
        return AIResponse(
            success=True,
            result=result,
            task=task_name,
            document_id=document_id,
            model_used=llm_service.model_name,
        )
    except RuntimeError as e:
        logger.error(f"AI task failed | task='{task_name}' | error={e}")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI service error: {str(e)}",
        )


# ==============================================================================
# CHAT — POST /chat
# ==============================================================================

@router.post(
    "/chat",
    response_model=AIResponse,
    tags=["AI Features"],
    summary="Ask a question about the uploaded document",
)
def chat_with_document(body: ChatRequest) -> AIResponse:
    """Answers free-form questions about the document using grounded Q&A."""
    doc_text = get_document_text(body.document_id)
    prompt = build_qa_prompt(document_text=doc_text, question=body.question)
    return run_ai_task(prompt, task_name="chat", document_id=body.document_id)


# ==============================================================================
# SUMMARY — POST /summary
# ==============================================================================

@router.post(
    "/summary",
    response_model=AIResponse,
    tags=["AI Features"],
    summary="Generate a document summary",
)
def generate_summary(body: SummaryRequest) -> AIResponse:
    """Generates a summary of the document at the requested length."""
    doc_text = get_document_text(body.document_id)
    prompt = build_summary_prompt(document_text=doc_text, length=body.length)
    return run_ai_task(prompt, task_name="summary", document_id=body.document_id)


# ==============================================================================
# KEY POINTS — POST /key-points
# ==============================================================================

@router.post(
    "/key-points",
    response_model=AIResponse,
    tags=["AI Features"],
    summary="Extract key points from the document",
)
def extract_key_points(body: KeyPointsRequest) -> AIResponse:
    """Extracts the most important key points from the document."""
    doc_text = get_document_text(body.document_id)
    prompt = build_key_points_prompt(document_text=doc_text, max_points=body.max_points)
    return run_ai_task(prompt, task_name="key_points", document_id=body.document_id)


# ==============================================================================
# ACTION ITEMS — POST /action-items
# ==============================================================================

@router.post(
    "/action-items",
    response_model=AIResponse,
    tags=["AI Features"],
    summary="Extract action items from the document",
)
def extract_action_items(body: ActionItemsRequest) -> AIResponse:
    """Extracts concrete tasks and action items from the document."""
    doc_text = get_document_text(body.document_id)
    prompt = build_action_items_prompt(document_text=doc_text)
    return run_ai_task(prompt, task_name="action_items", document_id=body.document_id)


# ==============================================================================
# REWRITE — POST /rewrite
# ==============================================================================

@router.post(
    "/rewrite",
    response_model=AIResponse,
    tags=["AI Features"],
    summary="Rewrite selected text in a specified style",
)
def rewrite_text(body: RewriteRequest) -> AIResponse:
    """Rewrites a selected passage in a specified writing style."""
    # Verify the document exists (even though we use selected_text for rewriting)
    get_document_text(body.document_id)
    prompt = build_rewrite_prompt(selected_text=body.selected_text, style=body.style)
    return run_ai_task(prompt, task_name="rewrite", document_id=body.document_id)


# ==============================================================================
# TRANSLATE — POST /translate
# ==============================================================================

@router.post(
    "/translate",
    response_model=AIResponse,
    tags=["AI Features"],
    summary="Translate selected text to another language",
)
def translate_text(body: TranslateRequest) -> AIResponse:
    """Translates selected text into the specified target language."""
    doc_text = get_document_text(body.document_id)
    # Pass document context (first 1000 chars) for domain-aware translation
    prompt = build_translate_prompt(
        selected_text=body.selected_text,
        target_language=body.target_language,
        document_context=doc_text[:1000],
    )
    return run_ai_task(prompt, task_name="translate", document_id=body.document_id)


# ==============================================================================
# EXPLAIN — POST /explain
# ==============================================================================

@router.post(
    "/explain",
    response_model=AIResponse,
    tags=["AI Features"],
    summary="Explain a difficult paragraph in simple terms",
)
def explain_text(body: ExplainRequest) -> AIResponse:
    """Explains a complex or difficult text passage using the Feynman technique."""
    doc_text = get_document_text(body.document_id)
    prompt = build_explain_prompt(
        selected_text=body.selected_text,
        document_context=doc_text[:800],
    )
    return run_ai_task(prompt, task_name="explain", document_id=body.document_id)


# ==============================================================================
# INTERVIEW QUESTIONS — POST /interview-questions
# ==============================================================================

@router.post(
    "/interview-questions",
    response_model=AIResponse,
    tags=["AI Features"],
    summary="Generate interview questions from the document",
)
def generate_interview_questions(body: InterviewRequest) -> AIResponse:
    """Generates interview questions based on the document content."""
    doc_text = get_document_text(body.document_id)
    prompt = build_interview_prompt(
        document_text=doc_text,
        num_questions=body.num_questions,
        difficulty=body.difficulty,
    )
    return run_ai_task(prompt, task_name="interview_questions", document_id=body.document_id)
