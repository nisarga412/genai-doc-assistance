# ==============================================================================
# main.py — FastAPI Application Entry Point
# ==============================================================================
# WHY THIS FILE EXISTS:
#   This is the application's "bootstrapper". Its only job is to:
#   1. Create the FastAPI application instance
#   2. Configure middleware (CORS, error handlers)
#   3. Mount routers
#   4. Provide the ASGI-compatible `app` object that Uvicorn runs
#
# HOW TO RUN:
#   Development:  uvicorn main:app --reload --host 0.0.0.0 --port 8000
#   Production:   uvicorn main:app --workers 4 --host 0.0.0.0 --port 8000
#
# WHY UVICORN?
#   FastAPI is an async framework. Uvicorn is an ASGI server — it's the
#   runtime that actually listens for HTTP connections and passes them to
#   FastAPI. Think of FastAPI as the engine and Uvicorn as the car body.
# ==============================================================================

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import router
from app.config.settings import get_settings
from app.utils.logger import get_logger

logger = get_logger(__name__)
settings = get_settings()

# ==============================================================================
# FastAPI App Instance
# ==============================================================================

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "A Gemini-powered document assistant for uploaded PDF, DOCX, and TXT files."
    ),
    docs_url="/docs",          # Swagger UI — great for exploring the API
    redoc_url="/redoc",        # ReDoc — alternative API documentation
    openapi_url="/openapi.json",
)

# ==============================================================================
# CORS Middleware
# WHY CORS IS NEEDED:
#   The frontend (React on port 5173) and backend (FastAPI on port 8000) run
#   on different origins. Browsers block cross-origin requests by default
#   (security feature). CORS middleware tells the browser our API is
#   intentionally accessible from the frontend origin.
#
#   In production, replace "*" allow_headers with specific headers and
#   restrict allow_origins to your actual domain.
# ==============================================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],           # Allow GET, POST, OPTIONS, etc.
    allow_headers=["*"],           # Allow Content-Type, Authorization, etc.
)

# ==============================================================================
# Global Exception Handler
# WHY: Catches any unhandled exceptions and returns a consistent JSON error
# response instead of a 500 Internal Server Error with a Python traceback.
# ==============================================================================

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch-all exception handler for unexpected errors."""
    logger.error(
        f"Unhandled exception | path={request.url.path} | error={exc}",
        exc_info=True,
    )
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected error occurred. Please try again or contact support.",
            "error_type": type(exc).__name__,
        },
    )


# ==============================================================================
# Mount API Router
# All routes are prefixed with /api/v1 — versioning makes it easy to add
# /api/v2 later without breaking existing clients.
# ==============================================================================

app.include_router(router, prefix="/api/v1")


# ==============================================================================
# Root Endpoint — Useful sanity check
# ==============================================================================

@app.get("/", tags=["Root"])
def root() -> dict:
    """Root endpoint — confirms the API is running."""
    return {
        "message": f"Welcome to {settings.app_name}",
        "version": settings.app_version,
        "docs": "/docs",
        "health": "/api/v1/health",
    }


# ==============================================================================
# Application Startup/Shutdown Events
# WHY LIFESPAN EVENTS?
#   Startup: Initialize resources (DB connections, warm up models, etc.)
#   Shutdown: Clean up resources (close connections, flush buffers, etc.)
#   Even if we don't use a DB, it's good practice to log lifecycle events.
# ==============================================================================

@app.on_event("startup")
async def startup_event() -> None:
    """Called once when the application starts."""
    logger.info("=" * 60)
    logger.info(f"  {settings.app_name} v{settings.app_version}")
    logger.info("  AI Provider : GEMINI")
    logger.info(f"  Model       : {settings.gemini_model}")
    logger.info(f"  Debug Mode  : {settings.debug}")
    logger.info(f"  Docs        : http://{settings.app_host}:{settings.app_port}/docs")
    logger.info("=" * 60)


@app.on_event("shutdown")
async def shutdown_event() -> None:
    """Called once when the application shuts down."""
    logger.info("Application shutting down — goodbye!")


# ==============================================================================
# Entry point for running directly with `python main.py`
# Normally you'd use: uvicorn main:app --reload
# ==============================================================================

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.app_host,
        port=settings.app_port,
        reload=settings.debug,
        log_level="debug" if settings.debug else "info",
    )
