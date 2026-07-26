# ==============================================================================
# app/services/llm_service.py
# ==============================================================================
from app.config.settings import get_settings
from app.utils.logger import get_logger

logger = get_logger(__name__)


class LLMService:
    """Minimal Gemini-only LLM adapter."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self._client = None

        if self.settings.gemini_api_key.strip():
            logger.info("LLMService initializing | provider='gemini'")
            self._client = self._init_gemini()
        else:
            logger.warning("GEMINI_API_KEY is missing from backend/.env; AI calls will fail until it is set")

    def _init_gemini(self):
        """Initialize Google Gemini SDK using google-genai."""
        try:
            from google import genai

            client = genai.Client(api_key=self.settings.gemini_api_key)
            logger.info(f"Gemini client ready | model='{self.settings.gemini_model}'")
            return client
        except ImportError:
            raise ImportError(
                "google-genai is not installed. Run: pip install -r requirements.txt"
            )

    @property
    def model_name(self) -> str:
        """Returns the active model name for logging/response metadata."""
        return self.settings.gemini_model

    def generate(self, prompt: str) -> str:
        """Sends a prompt to Gemini and returns plain text."""
        logger.info(f"Sending prompt to Gemini | prompt_length={len(prompt)} chars")

        try:
            return self._call_gemini(prompt)
        except RuntimeError:
            raise
        except Exception as e:
            logger.error(f"Gemini API call failed | error={e}", exc_info=True)
            raise RuntimeError(
                f"The AI service encountered an error: {str(e)}. "
                "Please check your API key and try again."
            )

    def _call_gemini(self, prompt: str) -> str:
        """Calls Google Gemini API using the google-genai SDK."""
        if not self._client:
            raise RuntimeError("Gemini client is not initialized.")

        from google.genai import types

        config = types.GenerateContentConfig(
            temperature=self.settings.llm_temperature,
            max_output_tokens=self.settings.llm_max_tokens,
        )

        response = self._client.models.generate_content(
            model=self.settings.gemini_model,
            contents=prompt,
            config=config,
        )

        # Safety check — Gemini may block harmful content
        if not response.text:
            raise RuntimeError(
                "Gemini returned an empty response. The content may have been blocked by safety filters."
            )

        logger.info(f"Gemini response received | response_length={len(response.text)} chars")
        return response.text.strip()

llm_service = LLMService()
