export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem("access");

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  // Don't set Content-Type for FormData — browser sets it automatically with boundary
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  if (res.status === 401) {
    localStorage.clear();
    window.location.href = "/auth/login?session=expired";
  }

  return res;
}
