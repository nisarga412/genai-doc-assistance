# ==============================================================================
# app/utils/logger.py
# ==============================================================================
# WHY THIS FILE EXISTS:
#   Centralized logging configuration ensures consistent log format across the
#   entire application. Instead of every module using print(), they all use
#   the same structured logger — making it easy to search, filter, and monitor.
#
# PRODUCTION PRACTICE:
#   In production, you'd send logs to a service like CloudWatch, Datadog, or
#   a log aggregator. The centralized logger makes that switch trivial.
# ==============================================================================

import logging
import sys
from typing import Optional


def get_logger(name: Optional[str] = None) -> logging.Logger:
    """
    Creates and returns a configured logger instance.

    Args:
        name: Logger name — use __name__ in each module for traceability.
              E.g. get_logger(__name__) in document_parser.py gives
              'app.services.document_parser' as the logger name.

    Returns:
        A configured Logger instance.

    Example:
        logger = get_logger(__name__)
        logger.info("Document parsed successfully")
        logger.error("Failed to call LLM API", exc_info=True)
    """
    logger = logging.getLogger(name or "genai_doc_assistant")

    # Avoid adding duplicate handlers if logger is already configured
    if logger.handlers:
        return logger

    logger.setLevel(logging.DEBUG)

    # ------------------------------------------------------------------
    # Console Handler — outputs to stdout (visible in terminal)
    # ------------------------------------------------------------------
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(logging.DEBUG)

    # Format: timestamp | level | module | message
    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)

    return logger
