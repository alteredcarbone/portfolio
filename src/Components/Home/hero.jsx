import { Link } from "react-router-dom";
import "../../assets/Style/components/Home/hero.scss";

export default function Hero() {
    return (
        <section className="hero" aria-labelledby="home-title">
            <h1 id="home-title">Maxime Dupont</h1>
            <p className="hero_role">Développeur web junior</p>
            <p className="hero_intro">
                Ancien pâtissier formé au développement full stack, je crée des interfaces
                React et des outils web pour des besoins métier.
            </p>
            <div className="hero_actions">
                <Link to="/projects" className="hero_primary">Voir mes projets</Link>
                <a href="/CV_Maxime_Dupont.0.1.pdf" className="hero_secondary">Voir mon CV (PDF)</a>
            </div>
        </section>
    );
}