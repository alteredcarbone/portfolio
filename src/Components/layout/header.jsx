import { NavLink } from "react-router-dom";
import logo from "../../assets/Style/icon/logo.png";
import "../../assets/Style/layout/header.scss";

export default function Header() {
    return (
        <header className="header">
            <NavLink
                to="/"
                className={({ isActive }) =>
                    `header_lin ${isActive ? "is-active" : ""}`
                }
            >
                <img src={logo} alt="Maxime Dupont – Accueil" className="header_logo" width="100" height="100" />
            </NavLink>

            <nav className="header_nav" aria-label="Navigation principale">
                <NavLink
                    to="/"
                    className={({ isActive }) =>
                        `header_link ${isActive ? "is-active" : ""}`
                    }
                >
                    Accueil
                </NavLink>

                <NavLink
                    to="/about"
                    className={({ isActive }) =>
                        `header_link ${isActive ? "is-active" : ""}`
                    }
                >
                    À propos
                </NavLink>

                <NavLink
                    to="/contact"
                    className={({ isActive }) =>
                        `header_link ${isActive ? "is-active" : ""}`
                    }
                >
                    Contact
                </NavLink>

                <NavLink
                    to="/projects"
                    className={({ isActive }) =>
                        `header_link ${isActive ? "is-active" : ""}`
                    }
                >
                    Mes projets
                </NavLink>

                <a
                    href="/CV_Maxime_Dupont.0.1.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="header_link header_cv"
                >
                    CV
                </a>
            </nav>
        </header>
    );
}
