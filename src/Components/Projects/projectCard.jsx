import apiLogo from "../../assets/Style/stack/api.png";
import discordLogo from "../../assets/Style/stack/botdiscord.png";
import csharpLogo from "../../assets/Style/stack/csharp.png";
import cssLogo from "../../assets/Style/stack/css3.png";
import databaseLogo from "../../assets/Style/stack/database.png";
import fullstackLogo from "../../assets/Style/stack/fullstack.png";
import htmlLogo from "../../assets/Style/stack/html5.png";
import javascriptLogo from "../../assets/Style/stack/javascript.png";
import reactLogo from "../../assets/Style/stack/react.png";
import responsiveLogo from "../../assets/Style/stack/responsive.png";
import sassLogo from "../../assets/Style/stack/sass.png";
import typescriptLogo from "../../assets/Style/stack/typescript.svg";
import { projectDetails } from "./projectContent.js";
import "../../assets/Style/components/projects/projects.scss";

const stackLogos = new Map([
    ["api", apiLogo],
    ["bases de données", databaseLogo],
    ["bot discord", discordLogo],
    ["c#", csharpLogo],
    ["css", cssLogo],
    ["css3", cssLogo],
    ["full stack", fullstackLogo],
    ["html", htmlLogo],
    ["html5", htmlLogo],
    ["javascript", javascriptLogo],
    ["react", reactLogo],
    ["responsive", responsiveLogo],
    ["responsive design", responsiveLogo],
    ["sass", sassLogo],
    ["scss", sassLogo],
    ["typescript", typescriptLogo],
]);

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
                        {project.stacks.map((stack) => {
                            const logo = stackLogos.get(String(stack).trim().toLowerCase());
                            return (
                                <li key={stack}>
                                    {logo ? <img src={logo} alt={stack} title={stack} width="28" height="28" /> : stack}
                                </li>
                            );
                        })}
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
