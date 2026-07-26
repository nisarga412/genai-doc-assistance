# ==============================================================================
# app/services/document_parser.py
# ==============================================================================
# WHY THIS SERVICE EXISTS:
#   Separates document parsing logic from route handlers. The API route just
#   calls parse_document() — it doesn't need to know HOW parsing works for
#   each file type. This is the Open/Closed Principle: add new file types
#   without changing existing code.
#
# SUPPORTED FORMATS:
#   - PDF (.pdf)   — uses PyPDF2
#   - DOCX (.docx) — uses python-docx
#   - TXT (.txt)   — uses Python built-in with chardet for encoding detection
#
# WHY NOT USE LANGCHAIN'S LOADERS?
#   Project requirements explicitly exclude LangChain. These parsers are
#   lightweight, direct, and educational — you can see exactly how text
#   extraction works.
# ==============================================================================

import io
import chardet
import PyPDF2
import docx
from app.utils.logger import get_logger

logger = get_logger(__name__)


class DocumentParser:
    """
    Parses raw file bytes into plain text for AI processing.

    This class uses the Strategy-like pattern:
    - A single public method `parse()` dispatches to the correct private
      method based on file extension.
    - Each private method handles one file format.

    This makes it easy to add new formats: just add a new private method
    and a new branch in `parse()`.
    """

    def parse(self, file_bytes: bytes, file_extension: str) -> str:
        """
        Main entry point — parses file bytes into plain text.

        Args:
            file_bytes: Raw binary content of the uploaded file.
            file_extension: Lowercase extension without dot ('pdf', 'docx', 'txt').

        Returns:
            Extracted text as a plain string.

        Raises:
            ValueError: If the extension is unsupported or the document is empty.
        """
        logger.info(f"Parsing document | extension='{file_extension}' | size={len(file_bytes)} bytes")

        parser_map = {
            "pdf": self._parse_pdf,
            "docx": self._parse_docx,
            "txt": self._parse_txt,
        }

        parser_fn = parser_map.get(file_extension.lower())
        if not parser_fn:
            raise ValueError(f"Unsupported file type: '{file_extension}'")

        text = parser_fn(file_bytes)

        # Guard against empty documents — an empty doc would confuse the LLM
        cleaned = text.strip()
        if not cleaned:
            raise ValueError(
                "The uploaded document appears to be empty or contains no readable text. "
                "Please check the file and try again."
            )

        logger.info(f"Document parsed successfully | chars={len(cleaned)} | words≈{len(cleaned.split())}")
        return cleaned

    # --------------------------------------------------------------------------
    # Private: PDF Parser
    # Uses PyPDF2 to iterate over each page and extract text.
    # --------------------------------------------------------------------------
    def _parse_pdf(self, file_bytes: bytes) -> str:
        """
        Extracts text from a PDF file using PyPDF2.

        Limitation: PyPDF2 works well for text-based PDFs but cannot
        extract text from image-based (scanned) PDFs — OCR would be needed
        for that (excluded per project scope).
        """
        try:
            # Wrap bytes in a BytesIO stream (PyPDF2 expects a file-like object)
            pdf_stream = io.BytesIO(file_bytes)
            reader = PyPDF2.PdfReader(pdf_stream)

            pages_text = []
            for page_num, page in enumerate(reader.pages):
                page_text = page.extract_text()
                if page_text:
                    pages_text.append(page_text)
                else:
                    logger.debug(f"PDF page {page_num + 1} yielded no text (possibly image-only)")

            full_text = "\n\n".join(pages_text)
            logger.debug(f"PDF parsed | pages={len(reader.pages)} | text_pages={len(pages_text)}")
            return full_text

        except PyPDF2.errors.PdfReadError as e:
            logger.error(f"PDF read error: {e}")
            raise ValueError(f"Could not read the PDF file. It may be corrupted or password-protected. Detail: {e}")
        except Exception as e:
            logger.error(f"Unexpected PDF parse error: {e}", exc_info=True)
            raise ValueError(f"An unexpected error occurred while parsing the PDF: {e}")

    # --------------------------------------------------------------------------
    # Private: DOCX Parser
    # Uses python-docx to iterate over paragraphs in the document.
    # --------------------------------------------------------------------------
    def _parse_docx(self, file_bytes: bytes) -> str:
        """
        Extracts text from a DOCX file using python-docx.

        DOCX files are ZIP archives containing XML. python-docx handles
        that complexity — we just iterate over paragraphs.
        """
        try:
            docx_stream = io.BytesIO(file_bytes)
            document = docx.Document(docx_stream)

            # Each paragraph is a block of text. Filter empty paragraphs.
            paragraphs = [para.text for para in document.paragraphs if para.text.strip()]
            full_text = "\n\n".join(paragraphs)

            # Also extract text from tables in the document
            for table in document.tables:
                for row in table.rows:
                    row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                    if row_text:
                        full_text += "\n" + row_text

            logger.debug(f"DOCX parsed | paragraphs={len(paragraphs)} | tables={len(document.tables)}")
            return full_text

        except Exception as e:
            logger.error(f"DOCX parse error: {e}", exc_info=True)
            raise ValueError(f"Could not parse the DOCX file. It may be corrupted. Detail: {e}")

    # --------------------------------------------------------------------------
    # Private: TXT Parser
    # Uses chardet to detect encoding (UTF-8, Latin-1, etc.) before decoding.
    # --------------------------------------------------------------------------
    def _parse_txt(self, file_bytes: bytes) -> str:
        """
        Extracts text from a plain text file.

        Uses chardet to detect the encoding because not all text files are
        UTF-8 — some use Latin-1, Windows-1252, etc. Without detection,
        decoding would fail or produce garbage characters.
        """
        try:
            # Detect encoding with high confidence
            detection = chardet.detect(file_bytes)
            encoding = detection.get("encoding") or "utf-8"
            confidence = detection.get("confidence", 0)

            logger.debug(f"TXT encoding detected: '{encoding}' (confidence={confidence:.0%})")

            # Decode bytes to string using detected encoding
            # errors='replace' replaces undecodable bytes with ? instead of crashing
            text = file_bytes.decode(encoding, errors="replace")
            return text

        except Exception as e:
            logger.error(f"TXT parse error: {e}", exc_info=True)
            raise ValueError(f"Could not read the text file. Detail: {e}")


# ------------------------------------------------------------------------------
# Module-level singleton instance
# WHY: We don't need multiple instances of DocumentParser — it's stateless.
# Services that need parsing just import this instance.
# ------------------------------------------------------------------------------
document_parser = DocumentParser()
