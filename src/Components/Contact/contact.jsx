import { useState } from "react";
import { sendContactMessage } from "../../api/portfolioApi.js";
import "../../assets/Style/components/Contact/contact.scss";

import github from "../../assets/Style/icon/github.png";
import instagram from "../../assets/Style/icon/instagram.png";
import twitter from "../../assets/Style/icon/twitter.png";
import linkedin from "../../assets/Style/icon/linkedin.png";

const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() || "maximedupont464646@gmail.com";
const linkedInUrl = "https://www.linkedin.com/in/maxime-dupont-402ab1242/";

export default function Contact() {
    const [isSending, setIsSending] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (isSending) return;

        const currentForm = e.currentTarget;
        const formData = new FormData(currentForm);
        const payload = {
            last_name: formData.get("last_name") || "",
            first_name: formData.get("first_name") || "",
            company: formData.get("company") || "",
            user_email: formData.get("user_email") || "",
            message: formData.get("message") || "",
            website: formData.get("website") || "",
        };

        setIsSending(true);
        setFeedback(null);

        try {
            await sendContactMessage(payload);
            currentForm.reset();
            setFeedback({ type: "success", text: "Merci, ton message a bien été envoyé." });
        } catch (error) {
            setFeedback({
                type: "error",
                text: error.status === 429
                    ? "Trop de tentatives. Réessaie dans une minute ou contacte-moi directement."
                    : "L’envoi n’a pas pu être confirmé. Tu peux réessayer ou me contacter directement.",
            });
            console.warn("Envoi du formulaire non confirmé.", error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <section className="contact">
            <div className="contact_layout">
                <div className="contact_container">
                    <h1>Contact</h1>
                    <p>Tu peux me laisser un message ici.</p>

                    <form onSubmit={sendMessage} className="contact_form" aria-busy={isSending}>
                        <fieldset disabled={isSending}>
                            <div hidden>
                                <label htmlFor="website">Laisser ce champ vide</label>
                                <input id="website" name="website" type="text" autoComplete="off" tabIndex={-1} />
                            </div>
                            <div className="form_row">
                                <div className="form_group">
                                    <label htmlFor="last_name">Nom</label>
                                    <input
                                        id="last_name"
                                        type="text"
                                        name="last_name"
                                        autoComplete="family-name"
                                        maxLength={100}
                                        placeholder="Ton nom"
                                        required
                                    />
                                </div>

                                <div className="form_group">
                                    <label htmlFor="first_name">Prénom</label>
                                    <input
                                        id="first_name"
                                        type="text"
                                        name="first_name"
                                        autoComplete="given-name"
                                        maxLength={100}
                                        placeholder="Ton prénom"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form_group">
                                <label htmlFor="company">Entreprise</label>
                                <input
                                    id="company"
                                    type="text"
                                    name="company"
                                    autoComplete="organization"
                                    maxLength={160}
                                    placeholder="Nom de l'entreprise"
                                />
                            </div>

                            <div className="form_group">
                                <label htmlFor="user_email">Adresse email</label>
                                <input
                                    id="user_email"
                                    type="email"
                                    name="user_email"
                                    autoComplete="email"
                                    maxLength={255}
                                    placeholder="Adresse Mail"
                                    required
                                />
                            </div>

                            <div className="form_group">
                                <label htmlFor="message">Message</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    rows="7"
                                    maxLength={3000}
                                    placeholder="Écris ton message ici..."
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSending}
                                className="contact_button"
                            >
                                {isSending ? "Envoi en cours…" : "Envoyer le message"}
                            </button>
                        </fieldset>
                    </form>

                    <div className="form_status" role="status" aria-atomic="true">
                        {feedback && (
                            <p className={feedback.type}>{feedback.text}</p>
                        )}
                    </div>
                </div>

                <aside className="contact_social">
                    <h2>Me contacter directement</h2>

                    <a href={`mailto:${contactEmail}`}>{contactEmail}</a>

                    <a href={linkedInUrl} target="_blank" rel="noreferrer">
                        <img src={linkedin} alt="" className="social_logo" />
                        LinkedIn
                    </a>

                    <a
                        href="https://github.com/alteredcarbone"
                        target="_blank"
                        rel="noreferrer"
                    >
                        <img src={github} alt="" className="social_logo" />
                        GitHub
                    </a>

                    <a
                        href="https://www.instagram.com/maxime_dupont_46/"
                        target="_blank"
                        rel="noreferrer"
                    >
                        <img src={instagram} alt="" className="social_logo" />
                        Instagram
                    </a>

                    <a
                        href="https://x.com/altered_carbone"
                        target="_blank"
                        rel="noreferrer"
                    >
                        <img src={twitter} alt="" className="social_logo" />
                        Twitter / X
                    </a>

                </aside>
            </div>
        </section>
    );
}
