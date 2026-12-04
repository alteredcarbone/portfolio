const stockProject = {
    id: 3,
    title: "E.Leclerc Stockage",
    description: "Un outil pour gérer les recettes et les matières premières d’un atelier de pâtisserie.",
    stacks: ["HTML", "CSS", "JavaScript"],
    demo: "https://sotckageinvetory.pages.dev/",
    featured: true,
};

export const fallbackProjects = [
    {
        id: 1,
        title: "Booki",
        description: "Intégration d’une maquette de réservation d’hébergements en HTML et CSS.",
        stacks: ["HTML", "CSS", "Responsive"],
        github: "https://github.com/alteredcarbone/Projet-1",
        demo: "https://projet-1-5es.pages.dev/",
    },
    {
        id: 2,
        title: "Kasa",
        description: "Application de location de logements réalisée avec React, React Router et SCSS.",
        stacks: ["React", "SCSS", "JavaScript"],
        github: "https://github.com/alteredcarbone/Projet-4",
        demo: "https://projet-4.pages.dev/",
    },
    stockProject,
];

export const projectDetails = {
    "https://projet-1-5es.pages.dev/": {
        contribution: "J’ai intégré la recherche, les filtres visuels et les cartes d’hébergements à partir de la maquette.",
        result: "La mise en page s’adapte aux écrans mobiles, tablettes et ordinateurs.",
    },
    "https://projet-4.pages.dev/": {
        contribution: "J’ai créé les routes du catalogue et des fiches de logement, ainsi que des composants réutilisables pour la galerie et les sections dépliantes.",
        result: "Chaque logement dispose d’une fiche accessible depuis le catalogue.",
    },
    [stockProject.demo]: {
        contribution: "J’ai relié les fiches recettes, le calculateur de production et le suivi des ingrédients.",
        result: "L’outil calcule les quantités à prévoir et affiche l’impact sur le stock avant de valider la production.",
        steps: [
            ["Choisir une recette", "Sélectionner la fiche et saisir la quantité à produire."],
            ["Calculer les besoins", "Afficher les quantités de matières premières nécessaires."],
            ["Vérifier le stock", "Consulter l’impact avant de valider la production."],
        ],
    },
};
