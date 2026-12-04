import AboutPreview from "./about_preview.jsx";
import ContactPreview from "./contact_preview.jsx";
import Hero from "./hero.jsx";
import { useProjects } from "../Projects/useProjects.js";
import ProjectCard from "../Projects/projectCard.jsx";

export default function Home() {
    const projects = useProjects();
    const featuredProject = projects.find((project) => project.featured);

    return (
        <>
            <Hero />
            {featuredProject && <ProjectCard project={featuredProject} featured />}
            <AboutPreview />
            <ContactPreview />
        </>
    );
}