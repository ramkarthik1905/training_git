export const API_BASE_URL = "/api";

export async function parseErrorResponse(response, fallbackMessage = "Request failed.") {
  const text = (await response.text()).trim();

  if (response.status >= 500 && (!text || text.startsWith("<"))) {
    return "Cannot reach server at localhost:3003. Make sure the Spring Boot backend is running.";
  }

  if (!text) return fallbackMessage;

  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed.errors) && parsed.errors.length > 0) {
      return parsed.errors.map((err) => err.defaultMessage || err.message).filter(Boolean).join(". ") || fallbackMessage;
    }
    return parsed.detail || parsed.message || parsed.error || fallbackMessage;
  } catch {
    return text;
  }
}
