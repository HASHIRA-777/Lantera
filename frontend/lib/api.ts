export const API_URL = 
 "https://effective-capybara-jw67ww95794hqxwx-5000.app.github.dev/api"

export const apiFetch = async (path: string, options: RequestInit = {}) => {

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-distributor-id": "test-distributor",
      ...(options.headers || {})
    }
  })

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`)
  }

  return res.json()
}