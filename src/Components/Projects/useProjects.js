import { useEffect, useState } from "react";
import { fetchProjects } from "../../api/portfolioApi.js";
import { fallbackProjects } from "./projectContent.js";

export function useProjects() {
    const [projects, setProjects] = useState(fallbackProjects);

    useEffect(() => {
        const controller = new AbortController();

        fetchProjects(controller.signal)
            .then((publishedProjects) => {
                if (!controller.signal.aborted) {
                    setProjects(publishedProjects);
                }
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    console.warn("Impossible de charger le catalogue de projets.", error);
                }
            });

        return () => controller.abort();
    }, []);

    return projects;
}