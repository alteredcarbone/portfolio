import { useState } from "react";
import ProjectCard from "./projectCard.jsx";
import { useProjects } from "./useProjects.js";

const stackOrder = ["HTML", "CSS", "Responsive", "React", "SCSS", "JavaScript", "API"];

export default function Projects() {
    const [activeFilter, setActiveFilter] = useState("");
    const projects = useProjects();
    const availableStacks = new Set(projects.flatMap((project) => project.stacks));
    const filters = [
        ...stackOrder.filter((stack) => availableStacks.has(stack)),
        ...[...availableStacks].filter((stack) => !stackOrder.includes(stack)).sort(),
    ];
    const selectedFilter = availableStacks.has(activeFilter) ? activeFilter : "";
    const visibleProjects = selectedFilter
        ? projects.filter((project) => project.stacks.includes(selectedFilter))
        : projects;

    return (
        <section className="projects_page" aria-labelledby="projects-title">
            <h1 id="projects-title">Mes projets</h1>

            {filters.length > 0 && (
                <div className="projects_filters" role="group" aria-label="Filtrer par technologie">
                    <button type="button" aria-pressed={selectedFilter === ""} onClick={() => setActiveFilter("")}>
                        Tous
                    </button>
                    {filters.map((filter) => (
                        <button
                            key={filter}
                            type="button"
                            aria-pressed={selectedFilter === filter}
                            onClick={() => setActiveFilter(filter)}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            )}

            <div className="projects_grid">
                {visibleProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                ))}
            </div>

            {projects.length === 0 && <p>Aucun projet publié pour le moment.</p>}
        </section>
    );
}