# ==============================================================================
# app/schemas/document.py
# ==============================================================================
# WHY SCHEMAS EXIST:
#   Schemas are Pydantic models that define the "contract" between the client
#   (frontend) and the server (backend). They:
#     1. VALIDATE incoming request data automatically
#     2. SERIALIZE outgoing response data into JSON
#     3. DOCUMENT the API (FastAPI auto-generates OpenAPI/Swagger from schemas)
#     4. Separate API data shapes from internal data models
#
# WHY NOT USE PLAIN DICTS?
#   Pydantic schemas give you free type checking, validation errors with clear
#   messages, and auto-documentation — plain dicts give you none of that.
#
# SEPARATION OF CONCERNS:
#   Schemas only describe data shapes. They contain NO business logic.
#   Business logic lives in services/.
# ==============================================================================

from pydantic import BaseModel, Field, field_validator
from typing import Optional
from enum import Enum


# ==============================================================================
# ENUMS — Used to restrict field values to a fixed set of options
# ==============================================================================

class SupportedLanguage(str, Enum):
    """Supported target languages for translation."""
    SPANISH = "Spanish"
    FRENCH = "French"
    GERMAN = "German"
    ITALIAN = "Italian"
    PORTUGUESE = "Portuguese"
    HINDI = "Hindi"
    ARABIC = "Arabic"
    CHINESE = "Chinese (Simplified)"
    JAPANESE = "Japanese"
    KOREAN = "Korean"
    RUSSIAN = "Russian"
    DUTCH = "Dutch"
    TURKISH = "Turkish"


# ==============================================================================
# UPLOAD RESPONSE
# ==============================================================================

class UploadResponse(BaseModel):
    """
    Response returned after a successful file upload.
    The document_id is a session-level identifier used for all subsequent requests.
    """
    document_id: str = Field(..., description="Unique identifier for this document in the current session")
    filename: str = Field(..., description="Original filename of the uploaded document")
    file_type: str = Field(..., description="File extension: pdf | docx | txt")
    character_count: int = Field(..., description="Total number of characters extracted from the document")
    word_count: int = Field(..., description="Approximate word count of the document")
    preview: str = Field(..., description="First 500 characters of the extracted text as a preview")
    message: str = Field(default="Document uploaded and parsed successfully")


# ==============================================================================
# COMMON REQUEST BASE — All AI task requests share these fields
# ==============================================================================

class DocumentRequest(BaseModel):
    """
    Base class for all AI task requests.
    Every AI feature requires a document_id to identify the uploaded document.
    """
    document_id: str = Field(..., description="The document ID returned from the /upload endpoint")

    @field_validator("document_id")
    @classmethod
    def document_id_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("document_id cannot be empty")
        return v.strip()


# ==============================================================================
# AI TASK REQUEST SCHEMAS
# ==============================================================================

class ChatRequest(DocumentRequest):
    """Request body for the /chat endpoint — ask a free-form question."""
    question: str = Field(
        ...,
        min_length=3,
        max_length=1000,
        description="The question to ask about the document",
    )

    @field_validator("question")
    @classmethod
    def question_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Question cannot be empty")
        return v.strip()


class SummaryRequest(DocumentRequest):
    """Request body for the /summary endpoint."""
    length: str = Field(
        default="medium",
        description="Summary length: 'short' | 'medium' | 'detailed'",
    )

    @field_validator("length")
    @classmethod
    def validate_length(cls, v: str) -> str:
        allowed = {"short", "medium", "detailed"}
        if v.lower() not in allowed:
            raise ValueError(f"length must be one of: {', '.join(allowed)}")
        return v.lower()


class KeyPointsRequest(DocumentRequest):
    """Request body for the /key-points endpoint."""
    max_points: int = Field(
        default=10,
        ge=3,
        le=20,
        description="Maximum number of key points to extract (3-20)",
    )


class RewriteRequest(DocumentRequest):
    """Request body for the /rewrite endpoint — rewrite selected text."""
    selected_text: str = Field(
        ...,
        min_length=10,
        max_length=5000,
        description="The text passage to rewrite",
    )
    style: str = Field(
        default="professional",
        description="Writing style: 'professional' | 'simple' | 'academic' | 'casual'",
    )

    @field_validator("style")
    @classmethod
    def validate_style(cls, v: str) -> str:
        allowed = {"professional", "simple", "academic", "casual"}
        if v.lower() not in allowed:
            raise ValueError(f"style must be one of: {', '.join(allowed)}")
        return v.lower()


class TranslateRequest(DocumentRequest):
    """Request body for the /translate endpoint — translate selected text."""
    selected_text: str = Field(
        ...,
        min_length=5,
        max_length=5000,
        description="The text to translate",
    )
    target_language: str = Field(
        ...,
        description="Target language for translation",
    )


class ExplainRequest(DocumentRequest):
    """Request body for the /explain endpoint — explain a difficult paragraph."""
    selected_text: str = Field(
        ...,
        min_length=10,
        max_length=3000,
        description="The difficult paragraph to explain",
    )


class ActionItemsRequest(DocumentRequest):
    """Request body for the /action-items endpoint."""
    pass  # Only document_id is needed — extract action items from full document


class InterviewRequest(DocumentRequest):
    """Request body for the /interview-questions endpoint."""
    num_questions: int = Field(
        default=10,
        ge=5,
        le=20,
        description="Number of interview questions to generate (5-20)",
    )
    difficulty: str = Field(
        default="mixed",
        description="Question difficulty: 'easy' | 'medium' | 'hard' | 'mixed'",
    )

    @field_validator("difficulty")
    @classmethod
    def validate_difficulty(cls, v: str) -> str:
        allowed = {"easy", "medium", "hard", "mixed"}
        if v.lower() not in allowed:
            raise ValueError(f"difficulty must be one of: {', '.join(allowed)}")
        return v.lower()


# ==============================================================================
# COMMON AI RESPONSE SCHEMA — All AI endpoints return this structure
# ==============================================================================

class AIResponse(BaseModel):
    """
    Unified response format for all AI-powered endpoints.
    Having a consistent response shape makes the frontend simpler —
    it always knows where to find the result.
    """
    success: bool = Field(..., description="Whether the AI call succeeded")
    result: str = Field(..., description="The AI-generated response text")
    task: str = Field(..., description="The task that was performed (e.g. 'summary', 'chat')")
    document_id: str = Field(..., description="The document ID this result belongs to")
    model_used: Optional[str] = Field(default=None, description="The AI model name used")


# ==============================================================================
# HEALTH CHECK RESPONSE
# ==============================================================================

class HealthResponse(BaseModel):
    """Response for the GET /health endpoint."""
    status: str = Field(default="ok")
    app_name: str
    version: str
    ai_provider: str
    model: str


# ==============================================================================
# ERROR RESPONSE
# ==============================================================================

class ErrorResponse(BaseModel):
    """Standard error response shape (used in OpenAPI documentation)."""
    detail: str = Field(..., description="Human-readable error message")
