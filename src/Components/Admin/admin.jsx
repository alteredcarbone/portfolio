import { useCallback, useEffect, useMemo, useState } from "react";
import {
    archiveProject,
    createProject,
    fetchContactMessages,
    fetchProjects,
    loginAdmin,
    logoutAdmin,
    updateContactMessageStatus,
    updateProject,
    verifyAdminSession,
} from "../../api/portfolioApi.js";
import "../../assets/Style/components/Admin/admin.scss";

const emptyProjectForm = {
    title: "",
    description: "",
    stacks: "",
    github: "",
    demo: "",
    featured: false,
    sortOrder: 0,
};

const statusLabels = {
    new: "Nouveau",
    read: "Lu",
    archived: "Archive",
};

const sessionKey = "portfolio_admin_session";

function readSessionToken() {
    try {
        return sessionStorage.getItem(sessionKey);
    } catch {
        return null;
    }
}

function saveSessionToken(token) {
    try {
        if (token) {
            sessionStorage.setItem(sessionKey, token);
        } else {
            sessionStorage.removeItem(sessionKey);
        }
    } catch {
        // La session reste utilisable dans l’onglet sans stockage navigateur.
    }
}

function loginErrorMessage(error) {
    if (error.code === "ADMIN_MIGRATION_REQUIRED") {
        return "Le Worker répond, mais la table des sessions admin manque. Applique la migration D1 0004 sur sa base.";
    }
    if (error.code === "ADMIN_RATE_LIMITER_MISSING") {
        return "Le Worker n’a pas reçu sa configuration de connexion. Redéploie-le depuis le dossier Backend.";
    }
    if (error.code === "INVALID_API_RESPONSE") {
        return "Le serveur ne renvoie pas de réponse API. Vérifie VITE_API_URL dans le build du frontend et la route /api.";
    }
    if (error.name === "TypeError" || error.name === "TimeoutError") {
        return "Le navigateur n’a pas pu joindre l’API. Vérifie l’URL HTTPS du Worker et les origines autorisées.";
    }
    const messages = {
        400: "Vérifie le mot de passe saisi.",
        401: "Mot de passe incorrect.",
        403: "L’API refuse les connexions depuis ce site. Vérifie la configuration du Worker.",
        404: "La route de connexion est introuvable. Vérifie le déploiement du Worker.",
        405: "Le site ne trouve pas l’API de connexion. Vérifie l’adresse du Worker.",
        429: "Trop de tentatives. Réessaie dans une minute.",
        500: "Le Worker a renvoyé une erreur interne. Consulte ses journaux Cloudflare.",
        503: "Le mot de passe admin doit être configuré sur le Worker.",
    };
    return messages[error.status] || "La connexion n’a pas renvoyé de session valide. Vérifie le déploiement du Worker.";
}

export default function Admin() {
    const [session, setSession] = useState(() => {
        const token = readSessionToken();
        return token ? { token, verified: false } : null;
    });
    const [password, setPassword] = useState("");
    const [isSigningIn, setIsSigningIn] = useState(false);
    const [loginError, setLoginError] = useState("");

    const endSession = useCallback((token, message = "") => {
        if (readSessionToken() === token) saveSessionToken(null);
        setSession((current) => current?.token === token ? null : current);
        setLoginError(message);
    }, []);

    useEffect(() => {
        try {
            sessionStorage.removeItem("portfolio_admin_token");
        } catch {
            // Le navigateur peut bloquer le stockage de session.
        }
    }, []);

    useEffect(() => {
        if (!session || session.verified) return;
        const controller = new AbortController();

        verifyAdminSession(session.token, controller.signal).then(() => {
            if (!controller.signal.aborted) setSession({ ...session, verified: true });
        }).catch((error) => {
            if (!controller.signal.aborted) {
                endSession(session.token, error.status === 401
                    ? "Ta session a expiré. Reconnecte-toi."
                    : loginErrorMessage(error));
            }
        });

        return () => controller.abort();
    }, [session, endSession]);

    const handleLogin = async (event) => {
        event.preventDefault();
        if (isSigningIn) return;
        setIsSigningIn(true);
        setLoginError("");

        try {
            const token = await loginAdmin(password);
            saveSessionToken(token);
            setSession({ token, verified: true });
            setPassword("");
        } catch (error) {
            setLoginError(loginErrorMessage(error));
        } finally {
            setIsSigningIn(false);
        }
    };

    if (session?.verified) {
        return <AdminDashboard key={session.token} token={session.token} endSession={endSession} />;
    }

    return (
        <section className="admin_page admin_login_page">
            <div className="admin_login">
                <h1>Connexion à l’administration</h1>
                {session ? (
                    <p className="admin_status" role="status">Vérification de la session…</p>
                ) : (
                    <form onSubmit={handleLogin} className="admin_login_form">
                        <label htmlFor="admin_password">Mot de passe administrateur</label>
                        <input
                            id="admin_password"
                            name="password"
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            autoComplete="current-password"
                            maxLength={256}
                            required
                        />
                        <button type="submit" disabled={isSigningIn}>
                            {isSigningIn ? "Connexion…" : "Se connecter"}
                        </button>
                    </form>
                )}
                {loginError && <p className="admin_status admin_error" role="alert">{loginError}</p>}
            </div>
        </section>
    );
}

function AdminDashboard({ token, endSession }) {
    const [activeTab, setActiveTab] = useState("messages");
    const [messageFilter, setMessageFilter] = useState("");
    const [messages, setMessages] = useState([]);
    const [projects, setProjects] = useState([]);
    const [projectForm, setProjectForm] = useState(emptyProjectForm);
    const [editingProjectId, setEditingProjectId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const stats = useMemo(() => {
        const newMessages = messages.filter((message) => message.status === "new").length;

        return {
            messages: messages.length,
            newMessages,
            projects: projects.length,
        };
    }, [messages, projects]);

    const handleAdminError = useCallback((requestError, fallback) => {
        if (requestError.status === 401) {
            endSession(token, "Ta session a expiré. Reconnecte-toi.");
        } else {
            setError(requestError.message || fallback);
        }
    }, [token, endSession]);

    const loadAdminData = useCallback(async () => {
        setIsLoading(true);
        setError("");

        try {
            const [contactMessages, apiProjects] = await Promise.all([
                fetchContactMessages(token, messageFilter),
                fetchProjects(),
            ]);

            setMessages(contactMessages);
            setProjects(apiProjects);
        } catch (loadError) {
            handleAdminError(loadError, "Impossible de charger les données admin.");
        } finally {
            setIsLoading(false);
        }
    }, [messageFilter, token, handleAdminError]);

    useEffect(() => {
        loadAdminData();
    }, [loadAdminData]);

    const handleLogout = async () => {
        setIsSigningOut(true);
        try {
            await logoutAdmin(token);
            endSession(token);
        } catch (logoutError) {
            if (logoutError.status === 401) {
                endSession(token);
            } else {
                setError("Déconnexion impossible. Réessaie.");
            }
        } finally {
            setIsSigningOut(false);
        }
    };

    const changeMessageStatus = async (id, status) => {
        setError("");
        setSuccess("");

        try {
            await updateContactMessageStatus(id, status, token);
            setSuccess("Statut du message mis a jour.");
            await loadAdminData();
        } catch (statusError) {
            handleAdminError(statusError, "Impossible de mettre à jour le message.");
        }
    };

    const handleProjectFieldChange = (event) => {
        const { name, type, checked, value } = event.target;

        setProjectForm((currentForm) => ({
            ...currentForm,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const startProjectEdit = (project) => {
        setEditingProjectId(project.id);
        setProjectForm({
            title: project.title || "",
            description: project.description || "",
            stacks: Array.isArray(project.stacks) ? project.stacks.join(", ") : "",
            github: project.github || "",
            demo: project.demo || "",
            featured: Boolean(project.featured),
            sortOrder: project.sortOrder || 0,
        });
        setActiveTab("projects");
        setSuccess("");
        setError("");
    };

    const resetProjectForm = () => {
        setEditingProjectId(null);
        setProjectForm(emptyProjectForm);
    };

    const handleProjectSubmit = async (event) => {
        event.preventDefault();
        setIsSaving(true);
        setError("");
        setSuccess("");

        const payload = {
            title: projectForm.title,
            description: projectForm.description,
            stacks: projectForm.stacks,
            github: projectForm.github,
            demo: projectForm.demo,
            featured: projectForm.featured,
            sortOrder: projectForm.sortOrder,
        };

        try {
            if (editingProjectId) {
                await updateProject(editingProjectId, payload, token);
                setSuccess("Projet mis a jour.");
            } else {
                await createProject(payload, token);
                setSuccess("Projet ajoute.");
            }

            resetProjectForm();
            await loadAdminData();
        } catch (projectError) {
            handleAdminError(projectError, "Impossible d’enregistrer le projet.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleArchiveProject = async (project) => {
        const shouldArchive = window.confirm(`Archiver le projet "${project.title}" ?`);

        if (!shouldArchive) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            await archiveProject(project.id, token);
            setSuccess("Projet archive.");
            await loadAdminData();
        } catch (archiveError) {
            handleAdminError(archiveError, "Impossible d’archiver le projet.");
        }
    };

    return (
        <section className="admin_page">
            <div className="admin_container">
                <div className="admin_topbar">
                    <div>
                        <p className="admin_kicker">Portfolio</p>
                        <h1>Admin</h1>
                    </div>
                    <div className="admin_topbar_actions">
                        <button type="button" onClick={() => loadAdminData()} disabled={isLoading}>
                            {isLoading ? "Chargement..." : "Actualiser"}
                        </button>
                        <button type="button" className="admin_button_secondary" onClick={handleLogout} disabled={isSigningOut}>
                            {isSigningOut ? "Déconnexion…" : "Se déconnecter"}
                        </button>
                    </div>
                </div>

                {(success || error) && (
                    <div className={`admin_alert ${error ? "admin_error" : "admin_success"}`}>
                        {error || success}
                    </div>
                )}

                <div className="admin_stats">
                    <div>
                        <span>{stats.messages}</span>
                        <p>Messages</p>
                    </div>
                    <div>
                        <span>{stats.newMessages}</span>
                        <p>Nouveaux</p>
                    </div>
                    <div>
                        <span>{stats.projects}</span>
                        <p>Projets</p>
                    </div>
                </div>

                <div className="admin_tabs" role="tablist" aria-label="Sections admin">
                    <button
                        type="button"
                        className={activeTab === "messages" ? "active" : ""}
                        onClick={() => setActiveTab("messages")}
                    >
                        Messages
                    </button>
                    <button
                        type="button"
                        className={activeTab === "projects" ? "active" : ""}
                        onClick={() => setActiveTab("projects")}
                    >
                        Projets
                    </button>
                </div>

                {activeTab === "messages" ? (
                    <div className="admin_section">
                        <div className="admin_section_header">
                            <h2>Messages recus</h2>
                            <select
                                value={messageFilter}
                                onChange={(event) => setMessageFilter(event.target.value)}
                                aria-label="Filtrer les messages"
                            >
                                <option value="">Tous</option>
                                <option value="new">Nouveaux</option>
                                <option value="read">Lus</option>
                                <option value="archived">Archives</option>
                            </select>
                        </div>

                        <div className="admin_messages">
                            {messages.length === 0 ? (
                                <p className="admin_empty">Aucun message.</p>
                            ) : (
                                messages.map((message) => (
                                    <article className="admin_message" key={message.id}>
                                        <div className="admin_message_header">
                                            <div>
                                                <h3>
                                                    {message.first_name} {message.last_name}
                                                </h3>
                                                <a href={`mailto:${message.user_email}`}>{message.user_email}</a>
                                            </div>
                                            <span className={`admin_badge ${message.status}`}>
                                                {statusLabels[message.status] || message.status}
                                            </span>
                                        </div>

                                        <div className="admin_message_meta">
                                            {message.company && <span>{message.company}</span>}
                                            {message.created_at && (
                                                <time dateTime={message.created_at}>
                                                    {new Date(message.created_at).toLocaleString("fr-FR")}
                                                </time>
                                            )}
                                        </div>

                                        <p className="admin_message_body">{message.message}</p>

                                        <div className="admin_row_actions">
                                            <button
                                                type="button"
                                                onClick={() => changeMessageStatus(message.id, "new")}
                                                disabled={message.status === "new"}
                                            >
                                                Nouveau
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => changeMessageStatus(message.id, "read")}
                                                disabled={message.status === "read"}
                                            >
                                                Lu
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => changeMessageStatus(message.id, "archived")}
                                                disabled={message.status === "archived"}
                                            >
                                                Archiver
                                            </button>
                                        </div>
                                    </article>
                                ))
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="admin_projects_layout">
                        <form className="admin_project_form" onSubmit={handleProjectSubmit}>
                            <div className="admin_section_header">
                                <h2>{editingProjectId ? "Modifier un projet" : "Ajouter un projet"}</h2>
                                {editingProjectId && (
                                    <button type="button" onClick={resetProjectForm}>
                                        Annuler
                                    </button>
                                )}
                            </div>

                            <label>
                                Titre
                                <input
                                    type="text"
                                    name="title"
                                    value={projectForm.title}
                                    onChange={handleProjectFieldChange}
                                    required
                                />
                            </label>

                            <label>
                                Description
                                <textarea
                                    name="description"
                                    value={projectForm.description}
                                    onChange={handleProjectFieldChange}
                                    rows="6"
                                    required
                                />
                            </label>

                            <label>
                                Stack
                                <input
                                    type="text"
                                    name="stacks"
                                    value={projectForm.stacks}
                                    onChange={handleProjectFieldChange}
                                    placeholder="React, SCSS, JavaScript"
                                    required
                                />
                            </label>

                            <div className="admin_form_grid">
                                <label>
                                    GitHub
                                    <input
                                        type="url"
                                        name="github"
                                        value={projectForm.github}
                                        onChange={handleProjectFieldChange}
                                        placeholder="https://github.com/..."
                                    />
                                </label>

                                <label>
                                    Demo
                                    <input
                                        type="url"
                                        name="demo"
                                        value={projectForm.demo}
                                        onChange={handleProjectFieldChange}
                                        placeholder="https://..."
                                    />
                                </label>
                            </div>

                            <div className="admin_form_grid compact">
                                <label>
                                    Ordre
                                    <input
                                        type="number"
                                        name="sortOrder"
                                        value={projectForm.sortOrder}
                                        onChange={handleProjectFieldChange}
                                    />
                                </label>

                                <label className="admin_checkbox">
                                    <input
                                        type="checkbox"
                                        name="featured"
                                        checked={projectForm.featured}
                                        onChange={handleProjectFieldChange}
                                    />
                                    Projet important
                                </label>
                            </div>

                            <button type="submit" disabled={isSaving}>
                                {isSaving ? "Enregistrement..." : editingProjectId ? "Mettre a jour" : "Ajouter"}
                            </button>
                        </form>

                        <div className="admin_project_list">
                            <div className="admin_section_header">
                                <h2>Projets publies</h2>
                            </div>

                            {projects.length === 0 ? (
                                <p className="admin_empty">Aucun projet.</p>
                            ) : (
                                projects.map((project) => (
                                    <article className="admin_project" key={project.id}>
                                        <div>
                                            <h3>{project.title}</h3>
                                            <p>{project.description}</p>
                                            <div className="admin_project_stack">
                                                {(project.stacks || []).map((stack) => (
                                                    <span key={stack}>{stack}</span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="admin_row_actions">
                                            <button type="button" onClick={() => startProjectEdit(project)}>
                                                Modifier
                                            </button>
                                            <button
                                                type="button"
                                                className="danger"
                                                onClick={() => handleArchiveProject(project)}
                                            >
                                                Archiver
                                            </button>
                                        </div>
                                    </article>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
