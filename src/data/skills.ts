/** Stack visible dans le hero — aligné sur le CV de référence. */
export const skillsStrip = ["SQL", "Excel", "Power BI", "Python", "Tableau", "GA4"] as const;

/** Bande de capacités affichée sous le hero. */
export const capabilityBand = [
  "SQL",
  "Power BI",
  "Tableau",
  "Excel",
  "Python",
  "Power Query",
  "GA4",
  "Looker Studio",
] as const;

export const skillsByCategory = [
  {
    category: "Analyse de données",
    skills: ["SQL", "Python", "Excel"],
    summary: "Comparer les indicateurs et repérer les écarts de performance.",
    projectSlugs: ["profit-leak", "rfm-segmentation"],
  },
  {
    category: "Visualisation et reporting",
    skills: ["Power BI", "Tableau", "Looker Studio"],
    summary: "Construire des tableaux de bord pour suivre les indicateurs métier.",
    projectSlugs: ["renewalos", "profit-leak"],
  },
  {
    category: "Analyse web",
    skills: ["Google Analytics 4", "Search Console"],
    summary: "Comparer les canaux d’acquisition et repérer les abandons dans le parcours d’achat.",
    projectSlugs: ["funnel-analysis"],
  },
  {
    category: "Qualité des données",
    skills: ["Power Query", "pandas"],
    summary: "Nettoyer, transformer et contrôler les données avant l’analyse.",
    projectSlugs: ["renewalos", "rfm-segmentation"],
  },
] as const;

export const languages = ["Français bilingue", "Anglais bilingue"] as const;
