const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Shared fetch wrapper that always sends HttpOnly cookies and parses JSON errors
export async function apiRequest(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const firstValidationMsg = data.errors?.[0]?.message;
    throw new Error(firstValidationMsg || data.message || 'Request failed.');
  }

  return data;
}
