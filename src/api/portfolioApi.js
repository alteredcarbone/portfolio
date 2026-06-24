const configuredApiUrl = import.meta.env.VITE_API_URL;
const API_BASE_URL = (configuredApiUrl || "http://localhost:8787").replace(/\/$/, "");

export async function fetchProjects() {
  const data = await request("/api/projects");
  return Array.isArray(data.projects) ? data.projects : [];
}

export async function sendContactMessage(payload) {
  return request("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchContactMessages(token, status = "") {
  const searchParams = new URLSearchParams();

  if (status) {
    searchParams.set("status", status);
  }

  const query = searchParams.toString();
  const data = await adminRequest(`/api/contact-messages${query ? `?${query}` : ""}`, token);
  return Array.isArray(data.contactMessages) ? data.contactMessages : [];
}

export async function updateContactMessageStatus(id, status, token) {
  return adminRequest(`/api/contact-messages/${id}/status`, token, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function createProject(payload, token) {
  return adminRequest("/api/projects", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateProject(id, payload, token) {
  return adminRequest(`/api/projects/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function archiveProject(id, token) {
  return adminRequest(`/api/projects/${id}`, token, {
    method: "DELETE",
  });
}

async function adminRequest(path, token, options = {}) {
  if (!token) {
    throw new Error("Token admin manquant");
  }

  return request(path, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
}

async function request(path, options = {}) {
  const headers = options.body
    ? { "Content-Type": "application/json", ...options.headers }
    : options.headers;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || "Erreur API");
  }

  return data;
}
