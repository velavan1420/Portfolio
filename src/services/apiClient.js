
const API_BASE = import.meta.env.VITE_API_BASE || "/api";

function getCookie(name) {
  const cookies = document.cookie.split(";");

  for (const cookie of cookies) {
    const [key, ...value] = cookie.trim().split("=");

    if (key === name) {
      return decodeURIComponent(value.join("="));
    }
  }

  return null;
}

export async function apiRequest(path, options = {}) {
  const {
    body,
    headers = {},
    isFormData = false,
    ...rest
  } = options;

  const method = (rest.method || "GET").toUpperCase();

  const finalHeaders = new Headers(headers);

  if (
    !isFormData &&
    body !== undefined &&
    !finalHeaders.has("Content-Type")
  ) {
    finalHeaders.set("Content-Type", "application/json");
  }

  // CSRF protection for unsafe HTTP methods
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (!safeMethods.includes(method)) {
    const csrfToken = getCookie("vel_csrf");

    if (csrfToken) {
      finalHeaders.set("X-CSRF-Token", csrfToken);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    method,
    credentials: "include",
    headers: finalHeaders,
    body:
      body !== undefined
        ? isFormData
          ? body
          : JSON.stringify(body)
        : undefined
  });

  const contentType = response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const message =
      data?.message ||
      data?.errors?.[0]?.msg ||
      `Request failed with status ${response.status}`;

    const error = new Error(message);

    error.status = response.status;
    error.details = data?.errors || null;

    throw error;
  }

  return data;
}
