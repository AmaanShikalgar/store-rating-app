const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (response.status === 401 && token) {
    localStorage.clear();
    window.location.href = "/login";
  }

  if (!response.ok) {
    const message =
      data.errors?.map((e) => e.message).join(" ") ||
      data.message ||
      "Something went wrong.";
    throw new Error(message);
  }

  return data;
}
