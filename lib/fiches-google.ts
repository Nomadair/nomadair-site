// Ce que Google attend d'une fiche VacationRental et que les textes du site ne disent pas en champs séparés :
// horaires, code postal, types de lits, équipements (noms imposés, toujours en anglais).
// Source : lib/logements.json (équipements et FAQ). Un équipement non confirmé n'est pas listé.
// Liste des noms : developers.google.com/search/docs/appearance/structured-data/vacation-rental
export type FicheGoogle = {
  codePostal: string;
  arrivee: string;
  depart: string;
  surface?: number;
  lits: { type: "King" | "Queen" | "Double" | "Single" | "Sofa bed"; nombre: number }[];
  equipements: string[];
  parking: "Free" | "None";
  piscine?: "Outdoor";
};

const COMMUNS = ["wifi", "kitchen", "ovenStove", "tv", "washerDryer", "selfCheckinCheckout"];

export const FICHES_GOOGLE: Record<string, FicheGoogle> = {
  "blanc-mesnil": {
    codePostal: "93150",
    arrivee: "15:00:00",
    depart: "11:00:00",
    lits: [{ type: "King", nombre: 1 }, { type: "Single", nombre: 2 }],
    equipements: [...COMMUNS, "microwave", "heating", "patio", "outdoorGrill", "childFriendly"],
    parking: "Free",
  },
  "la-casita-saint-ouen": {
    codePostal: "93400",
    arrivee: "15:00:00",
    depart: "11:00:00",
    surface: 65,
    lits: [{ type: "Double", nombre: 1 }, { type: "Sofa bed", nombre: 1 }],
    equipements: [...COMMUNS, "microwave", "balcony", "elevator"],
    parking: "Free",
  },
  "menara-garden-marrakech": {
    codePostal: "40000",
    arrivee: "15:00:00",
    depart: "11:00:00",
    lits: [{ type: "Double", nombre: 1 }, { type: "Single", nombre: 2 }],
    equipements: [...COMMUNS, "microwave", "ac", "heating", "pool", "childFriendly"],
    parking: "Free",
    piscine: "Outdoor",
  },
  "studio-gueliz-marrakech": {
    codePostal: "40000",
    arrivee: "16:00:00",
    depart: "11:00:00",
    lits: [{ type: "Double", nombre: 1 }],
    equipements: [...COMMUNS, "ac", "heating", "balcony"],
    parking: "None",
  },
};
