import { projectDetails } from "./projectContent.js";
import "../../assets/Style/components/projects/projects.scss";

export default function ProjectCard({ project, featured = false }) {
    const demoKey = project.demo?.replace(/\/?$/, "/");
    const details = projectDetails[demoKey];

    return (
        <article className={featured ? "project_card project_featured" : "project_card"}>
            <div className="project_content">
                <h2>{project.title}</h2>
                <p>{project.description}</p>

                {details && (
                    featured ? <p>{details.result}</p> : (
                        <dl className="project_details">
                            <dt>Mon rôle</dt>
                            <dd>{details.contribution}</dd>
                            <dt>Résultat</dt>
                            <dd>{details.result}</dd>
                        </dl>
                    )
                )}

                {project.stacks.length > 0 && (
                    <ul className="project_stack" aria-label="Technologies">
                        {project.stacks.map((stack) => <li key={stack}>{stack}</li>)}
                    </ul>
                )}

                {(project.github || project.demo) && (
                    <div className="project_links">
                        {project.demo && (
                            <a
                                className="project_demo"
                                href={project.demo}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Voir la démo – ${project.title}`}
                            >
                                Voir la démo
                            </a>
                        )}
                        {project.github && (
                            <a
                                href={project.github}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Code sur GitHub – ${project.title}`}
                            >
                                Code sur GitHub
                            </a>
                        )}
                    </div>
                )}
            </div>

            {details?.steps && (
                <ol className="project_flow" aria-label="Étapes du calculateur">
                    {details.steps.map(([title, description]) => (
                        <li key={title}>
                            <strong>{title}</strong>
                            <span>{description}</span>
                        </li>
                    ))}
                </ol>
            )}
        </article>
    );
}
