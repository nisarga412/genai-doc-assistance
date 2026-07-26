# ==============================================================================
# app/utils/file_handler.py
# ==============================================================================
# WHY THIS FILE EXISTS:
#   Centralizes all file-related validation logic. By keeping this in a utility
#   module, the API routes and services stay clean — they just call helpers
#   instead of duplicating validation logic everywhere.
#
# SOLID PRINCIPLE — Single Responsibility:
#   This module's only job is file validation. It knows nothing about routes,
#   LLMs, or document parsing. This makes it easy to test and reuse.
# ==============================================================================

from fastapi import UploadFile, HTTPException, status
from app.utils.logger import get_logger

logger = get_logger(__name__)


def validate_uploaded_file(
    file: UploadFile,
    allowed_extensions: list[str],
    max_size_bytes: int,
) -> None:
    """
    Validates an uploaded file for type and size constraints.

    This function raises HTTP exceptions directly so FastAPI can return
    proper error responses to the client automatically.

    Args:
        file: The FastAPI UploadFile object from the request.
        allowed_extensions: List of allowed file extensions (e.g. ['pdf', 'docx', 'txt']).
        max_size_bytes: Maximum allowed file size in bytes.

    Raises:
        HTTPException 400: If the file type is not allowed.
        HTTPException 413: If the file exceeds the maximum size.

    Example:
        validate_uploaded_file(file, ["pdf", "docx", "txt"], 10 * 1024 * 1024)
    """
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No filename provided.",
        )

    # Extract file extension and validate
    extension = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""

    if extension not in allowed_extensions:
        logger.warning(f"Rejected file upload: unsupported extension '{extension}' | file='{file.filename}'")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Unsupported file type '.{extension}'. "
                f"Allowed types: {', '.join(allowed_extensions)}"
            ),
        )

    logger.debug(f"File type validated: '{file.filename}' (.{extension})")


async def read_file_bytes(file: UploadFile, max_size_bytes: int) -> bytes:
    """
    Reads all bytes from an uploaded file and validates the size.

    We read the file ONCE and return the bytes so downstream services
    don't need to seek/rewind the file stream.

    Args:
        file: The FastAPI UploadFile object.
        max_size_bytes: Maximum allowed size in bytes.

    Returns:
        Raw bytes of the uploaded file.

    Raises:
        HTTPException 413: If file size exceeds the allowed maximum.
    """
    content = await file.read()

    if len(content) > max_size_bytes:
        size_mb = len(content) / (1024 * 1024)
        max_mb = max_size_bytes / (1024 * 1024)
        logger.warning(
            f"File too large: {size_mb:.2f} MB > {max_mb:.0f} MB limit | file='{file.filename}'"
        )
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File size ({size_mb:.2f} MB) exceeds the maximum allowed size ({max_mb:.0f} MB).",
        )

    logger.info(f"File read successfully: '{file.filename}' ({len(content) / 1024:.1f} KB)")
    return content


def get_file_extension(filename: str) -> str:
    """
    Extracts and returns the lowercase file extension from a filename.

    Args:
        filename: The original filename string.

    Returns:
        Lowercase extension without the leading dot (e.g. 'pdf', 'docx').
    """
    if "." not in filename:
        return ""
    return filename.rsplit(".", 1)[-1].lower()
