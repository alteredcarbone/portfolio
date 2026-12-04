const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_BASE_URL = (configuredApiUrl || (import.meta.env.DEV ? "http://localhost:8787" : "")).replace(/\/$/, "");

export async function fetchProjects(signal) {
  const data = await request("/api/projects", { signal });
  if (!Array.isArray(data.projects)) {
    throw new Error("Catalogue de projets indisponible.");
  }
  return data.projects;
}

export async function sendContactMessage(payload) {
  const data = await request("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  if (data.ok !== true) {
    throw new Error("Envoi non confirmé.");
  }
  return data;
}

export async function loginAdmin(password) {
  const data = await request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ password }),
    signal: AbortSignal.timeout(10000),
  });
  if (typeof data.token !== "string" || !/^[0-9a-f]{64}$/.test(data.token)) {
    throw new Error("Session admin invalide.");
  }
  return data.token;
}

export async function verifyAdminSession(token, signal) {
  const data = await adminRequest("/api/admin/session", token, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  if (data.ok !== true) throw new Error("Session admin invalide.");
}

export async function logoutAdmin(token) {
  const data = await adminRequest("/api/admin/session", token, {
    method: "DELETE",
    signal: AbortSignal.timeout(10000),
  });
  if (data.ok !== true) throw new Error("Déconnexion non confirmée.");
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
    const error = new Error(data?.error || "Erreur API");
    error.status = response.status;
    error.code = data?.details?.code || (data === null ? "INVALID_API_RESPONSE" : undefined);
    throw error;
  }
  if (!data || typeof data !== "object") {
    const error = new Error("Réponse inattendue de l’API.");
    error.code = "INVALID_API_RESPONSE";
    throw error;
  }

  return data;
}
