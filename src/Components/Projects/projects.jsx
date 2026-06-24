import { useEffect, useState } from "react";
import { fetchProjects } from "../../api/portfolioApi.js";
import "../../assets/Style/components/projects/projects.scss";

import htmlLogo from "../../assets/Style/stack/html5.png";
import cssLogo from "../../assets/Style/stack/css3.png";
import scssLogo from "../../assets/Style/stack/sass.png";
import jsLogo from "../../assets/Style/stack/javascript.png";
import reactLogo from "../../assets/Style/stack/react.png";
import apiLogo from "../../assets/Style/stack/api.png";
import responsiveLogo from "../../assets/Style/stack/responsive.png";



const stackIcons = {
    HTML: htmlLogo,
    CSS: cssLogo,
    SCSS: scssLogo,
    JavaScript: jsLogo,
    React: reactLogo,
    API: apiLogo,
    Responsive: responsiveLogo,
};

const projectsData = [
    {
        id: 1,
        title: "Booki",
        description: `Intégration d’une page d’accueil responsive en HTML et CSS.
Ce projet pourra évoluer avec l’ajout de fonctionnalités et d’améliorations futures.`,
        stacks: ["HTML", "CSS", "Responsive"],
        github: "https://github.com/alteredcarbone/Projet-1",
        demo: "https://projet-1-5es.pages.dev/",
    },
    {
        id: 2,
        title: "Kasa",
        description: `Application React avec composants, routing et SCSS.
Une évolution future est envisagée pour améliorer certaines fonctionnalités et le confort d’utilisation.`,
        stacks: ["React", "SCSS", "JavaScript"],
        github: "https://github.com/alteredcarbone/Projet-4",
        demo: "https://projet-4.pages.dev/",
    },
    {
        id: 3,
        title: "E.Leclerc Stockage",
        description: 'Application de gestion de stocks et de matieres premieres. Calculateur pour crée les recettes qui geres automatiquement la gestion des matières premieres',
        stacks: ["HTML", "CSS", "JavaScript"],
        demo: "https://sotckageinvetory.pages.dev/",
    }
];

const stackOrder = ["HTML", "CSS", "Responsive", "React", "SCSS", "JavaScript", "API"];

function buildFilters(projects) {
    const availableStacks = new Set(
        projects.flatMap((project) => (Array.isArray(project.stacks) ? project.stacks : []))
    );
    const orderedStacks = stackOrder.filter((stack) => availableStacks.has(stack));
    const extraStacks = [...availableStacks].filter((stack) => !stackOrder.includes(stack)).sort();

    return ["Tous", ...orderedStacks, ...extraStacks];
}

export default function Projects() {
    const [activeFilter, setActiveFilter] = useState("Tous");
    const [projects, setProjects] = useState(projectsData);

    useEffect(() => {
        let isMounted = true;

        fetchProjects()
            .then((apiProjects) => {
                if (isMounted && apiProjects.length > 0) {
                    setProjects(apiProjects);
                }
            })
            .catch((error) => {
                console.error("Impossible de charger les projets depuis l'API", error);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const filters = buildFilters(projects);

    const filteredProjects =
        activeFilter === "Tous"
            ? projects
            : projects.filter((project) =>
                Array.isArray(project.stacks) && project.stacks.includes(activeFilter)
            );

    return (
        <section className="projects_page">
            <div className="projects_container">
                <h1>Mes projets</h1>

                <div className="projects_filters">
                    {filters.map((filter) => (
                        <button
                            key={filter}
                            className={activeFilter === filter ? "active" : ""}
                            onClick={() => setActiveFilter(filter)}
                        >
                            {filter}
                        </button>
                    ))}
                </div>

                <div className="projects_grid">
                    {filteredProjects.map((project) => {
                        const stacks = Array.isArray(project.stacks) ? project.stacks : [];

                        return (
                            <article className="project_card" key={project.id}>
                                <h2>{project.title}</h2>
                                <p>{project.description}</p>

                                <div className="project_stacks">
                                    {stacks.map((stack) => (
                                        <img
                                            key={stack}
                                            src={stackIcons[stack]}
                                            alt={stack}
                                            title={stack}
                                            className="stack_icon"
                                        />
                                    ))}
                                </div>

                                <div className="project_links">
                                    {project.github && (
                                        <a href={project.github} target="_blank" rel="noreferrer">
                                            GitHub
                                        </a>
                                    )}
                                    {project.demo && (
                                        <a href={project.demo} target="_blank" rel="noreferrer">
                                            Voir le projet
                                        </a>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
