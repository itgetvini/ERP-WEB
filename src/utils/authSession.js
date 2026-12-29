const SESSION_KEY = 'auth-session';
const SENSITIVE_DRAFT_PREFIXES = ['project_staffing_requests_', 'project_staffing_req_'];
const SENSITIVE_DRAFT_KEYS = ['opportunity-create-draft'];

export const hasSessionMarker = () => localStorage.getItem(SESSION_KEY) === 'active';
export const markSessionActive = () => localStorage.setItem(SESSION_KEY, 'active');
export const clearSessionMarker = () => {
  localStorage.removeItem(SESSION_KEY);
  try {
    SENSITIVE_DRAFT_KEYS.forEach((k) => localStorage.removeItem(k));
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const key = localStorage.key(i);
      if (key && SENSITIVE_DRAFT_PREFIXES.some((prefix) => key.startsWith(prefix))) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage access errors in restricted browser contexts
  }
};
