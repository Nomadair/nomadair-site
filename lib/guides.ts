// Guides voyageurs : une page par vraie question (« où dormir près de… »), appuyée sur un logement qu'on gère.
// Temps de trajet : lib/logements.json. Faits extérieurs : la page citée dans `sources`, relue à la date `majLe`.
// Pas de page par variante de recherche : Google le traite comme du contenu fabriqué en série.
import type { Texte } from "./logements.ts";

export type Guide = {
  slug: string;
  nom: Texte;
  titre: Texte;
  description: Texte;
  h1: Texte;
  /** La réponse complète en trois phrases, tout en haut : c'est elle qu'un assistant IA peut citer. */
  reponse: Texte;
  tableau?: { titre: Texte; entetes: Texte[]; lignes: Texte[][] };
  sections: { titre: Texte; textes: Texte[] }[];
  faq: { q: Texte; r: Texte }[];
  logements: string[];
  sources: { nom: string; url: string }[];
  publieLe: string;
  majLe: string;
};

const t = (fr: string, en: string): Texte => ({ fr, en });

export const GUIDES: Guide[] = [
  {
    slug: "stade-de-france-parking",
    nom: t("Stade de France avec parking", "Stade de France with parking"),
    titre: t("Où dormir près du Stade de France avec parking gratuit", "Where to stay near Stade de France with free parking"),
    description: t(
      "Match ou concert au Stade de France en voiture : deux appartements avec parking gratuit, les trajets réels et ce qui est fermé le soir même.",
      "Driving to a match or concert at Stade de France: two apartments with free parking, real travel times and what is closed on the night.",
    ),
    h1: t("Où dormir près du Stade de France avec un parking gratuit", "Where to stay near Stade de France with free parking"),
    reponse: t(
      "En voiture, prenez un logement avec sa place de parking et laissez-y la voiture le soir du match. Notre appartement du Blanc-Mesnil accueille 4 voyageurs à 15 minutes du stade hors bouchons, avec une place privée gratuite. La Casita, à Saint-Ouen, a aussi un parking gratuit, et la ligne 13 du métro va au stade sans changement.",
      "If you are driving, pick a place with its own parking space and leave the car there on the night. Our Le Blanc-Mesnil apartment sleeps 4, 15 minutes from the stadium outside rush hour, with a free private space. La Casita, in Saint-Ouen, also has free parking, and metro line 13 runs to the stadium with no change.",
    ),
    tableau: {
      titre: t("Les deux appartements face au stade", "The two apartments compared"),
      entetes: [t("Critère", "What matters"), t("Le Blanc-Mesnil", "Le Blanc-Mesnil"), t("La Casita, Saint-Ouen", "La Casita, Saint-Ouen")],
      lignes: [
        [t("Voyageurs", "Guests"), t("4, dans 2 chambres", "4, in 2 bedrooms"), t("4, dans 1 chambre et un canapé convertible", "4, in 1 bedroom and a sofa bed")],
        [t("Parking", "Parking"), t("Place privée gratuite au sous-sol", "Free private underground space"), t("Gratuit, au sous-sol de l'immeuble", "Free, under the building")],
        [t("Vers le stade", "To the stadium"), t("15 min en voiture, ou RER B", "15 min by car, or RER B"), t("Métro 13, sans changement", "Metro line 13, no change")],
        [t("Vers le centre de Paris", "To central Paris"), t("RER B, 13 min jusqu'à Gare du Nord", "RER B, 13 min to Gare du Nord"), t("Paris à 5 min à pied, métro 4 vers Châtelet", "Paris a 5 min walk away, metro 4 to Châtelet")],
        [t("Pour qui", "Best for"), t("Une famille ou des amis en voiture", "A family or friends coming by car"), t("Un week-end à Paris autour du match", "A Paris weekend around the match")],
      ],
    },
    sections: [
      {
        titre: t("Le soir du match, la voiture reste au logement", "On the night, leave the car at the apartment"),
        textes: [
          t(
            "Les jours d'événement, l'accès au Stade de France est restreint : seuls passent les véhicules autorisés ou munis d'un billet de parking. Aucun billet de parking n'est vendu le jour même, il s'achète à l'avance sur le site du stade.",
            "On event days, access around Stade de France is restricted: only authorised vehicles or cars with a parking ticket get through. No parking tickets are sold on the day, you buy them in advance on the stadium website.",
          ),
          t(
            "Le plus simple : garer la voiture au logement en arrivant, puis finir en transports. Vous évitez le billet de parking et la sortie du stade en voiture.",
            "The easy way: park at the apartment when you arrive, then finish the trip by public transport. You skip the parking ticket and the drive out after the final whistle.",
          ),
        ],
      },
      {
        titre: t("Aller au stade depuis le Blanc-Mesnil", "Getting to the stadium from Le Blanc-Mesnil"),
        textes: [
          t(
            "La gare de Drancy est à 17 minutes à pied de l'appartement. Le RER B vers Paris passe par La Plaine Stade de France avant Gare du Nord. Tous les trains n'y marquent pas l'arrêt : regardez l'écran sur le quai.",
            "Drancy station is a 17 minute walk from the apartment. RER B trains to Paris run through La Plaine Stade de France before Gare du Nord. Not every train stops there, so check the platform screen.",
          ),
          t(
            "En voiture, comptez 15 minutes hors bouchons, et bien plus dans les heures qui entourent un match.",
            "By car, allow 15 minutes outside rush hour, and much longer in the hours around a match.",
          ),
        ],
      },
      {
        titre: t("Aller au stade depuis Saint-Ouen", "Getting to the stadium from Saint-Ouen"),
        textes: [
          t(
            "Prenez la ligne 13 à Garibaldi, direction Saint-Denis Université, et descendez à Saint-Denis Porte de Paris. Attention à la direction : la ligne 13 a deux branches.",
            "Take metro line 13 at Garibaldi towards Saint-Denis Université and get off at Saint-Denis Porte de Paris. Mind the direction: line 13 has two branches.",
          ),
        ],
      },
      {
        titre: t("Les grandes dates de 2027", "Big dates in 2027"),
        textes: [
          t(
            "Au programme du stade : France Pays de Galles le 6 février, France Écosse le 21 février, France Espagne le 28 mars, U2 les 5, 8 et 9 mai, la finale du Top 14 le 26 juin, Oasis les 20 et 23 juillet. Programme relevé le 31 décembre 2026 : vérifiez la date sur le site du stade avant de réserver.",
            "On the stadium calendar: France v Wales on 6 February, France v Scotland on 21 February, France v Spain on 28 March, U2 on 5, 8 and 9 May, the Top 14 final on 26 June, Oasis on 20 and 23 July. Checked on 31 December 2026: confirm the date on the stadium website before you book.",
          ),
        ],
      },
    ],
    faq: [
      {
        q: t("Peut-on aller au Stade de France à pied depuis vos logements ?", "Can you walk to Stade de France from your apartments?"),
        r: t(
          "Non. Il faut prendre le métro 13 depuis Saint-Ouen, le RER B ou la voiture depuis le Blanc-Mesnil. En échange, vous avez un parking gratuit et un quartier calme.",
          "No. You take metro line 13 from Saint-Ouen, or the RER B or the car from Le Blanc-Mesnil. In return you get free parking and a quiet neighbourhood.",
        ),
      },
      {
        q: t("Le parking est-il vraiment compris dans le prix ?", "Is the parking really included in the price?"),
        r: t("Oui, dans les deux appartements, pour tout le séjour.", "Yes, in both apartments, for your whole stay."),
      },
      {
        q: t("Peut-on arriver tard, après un concert ?", "Can we arrive late, after a concert?"),
        r: t(
          "L'arrivée est autonome. Au Blanc-Mesnil, elle se fait de 15 h à minuit : posez vos affaires et la voiture avant le concert.",
          "Check-in is on your own. In Le Blanc-Mesnil it runs from 3 pm to midnight: drop your bags and the car before the concert.",
        ),
      },
    ],
    logements: ["blanc-mesnil", "la-casita-saint-ouen"],
    sources: [
      { nom: "Stade de France, accès et parkings", url: "https://www.stadefrance.com/en/practical-information/how-to-get-there" },
      { nom: "Stade de France, programme", url: "https://www.stadefrance.com/fr" },
    ],
    publieLe: "2026-12-31",
    majLe: "2026-12-31",
  },
  {
    slug: "salon-bourget-villepinte",
    nom: t("Salons du Bourget et de Villepinte", "Le Bourget and Villepinte trade shows"),
    titre: t("Où loger pour un salon au Bourget ou à Villepinte", "Where to stay for a show at Le Bourget or Villepinte"),
    description: t(
      "Salon du Bourget, Paris Nord Villepinte : un appartement pour 4 avec parking gratuit et bureau, à 10 et 20 minutes en voiture. Accès et dates 2027.",
      "Paris Air Show, Paris Nord Villepinte: an apartment for 4 with free parking and a desk, 10 and 20 minutes away by car. Access and 2027 dates.",
    ),
    h1: t("Où loger pour un salon au Bourget ou à Villepinte", "Where to stay for a trade show at Le Bourget or Villepinte"),
    reponse: t(
      "Le Blanc-Mesnil est entre les deux parcs des expositions : Le Bourget à 10 minutes en voiture, Paris Nord Villepinte à 20 minutes hors bouchons. Notre appartement y accueille 4 personnes dans deux chambres, avec une place de parking privée gratuite, la fibre et un coin bureau à deux postes. En RER B, Le Bourget est à un arrêt de la gare de Drancy.",
      "Le Blanc-Mesnil sits between the two exhibition centres: Le Bourget is 10 minutes away by car, Paris Nord Villepinte 20 minutes outside rush hour. Our apartment there sleeps 4 in two bedrooms, with a free private parking space, fibre internet and a desk for two. By RER B, Le Bourget is one stop from Drancy station.",
    ),
    tableau: {
      titre: t("Les trajets depuis l'appartement", "Travel times from the apartment"),
      entetes: [t("Destination", "Destination"), t("En voiture, hors bouchons", "By car, outside rush hour"), t("En transports", "By public transport")],
      lignes: [
        [t("Parc des expositions du Bourget", "Le Bourget exhibition centre"), t("10 min", "10 min"), t("RER B, un arrêt depuis Drancy, puis bus 152", "RER B, one stop from Drancy, then bus 152")],
        [t("Paris Nord Villepinte", "Paris Nord Villepinte"), t("20 min", "20 min"), t("RER B jusqu'à Parc des Expositions", "RER B to Parc des Expositions")],
        [t("Aéroport Charles de Gaulle", "Charles de Gaulle airport"), t("20 min", "20 min"), t("RER B", "RER B")],
        [t("Gare du Nord", "Gare du Nord"), t("25 min pour le centre de Paris", "25 min to central Paris"), t("RER B, 13 min depuis Drancy", "RER B, 13 min from Drancy")],
      ],
    },
    sections: [
      {
        titre: t("Un appartement plutôt que deux chambres d'hôtel", "One apartment instead of two hotel rooms"),
        textes: [
          t(
            "Une équipe de trois ou quatre tient dans le même logement : une chambre avec un lit king size, une autre avec deux lits simples. Le soir, vous avez une vraie cuisine, une terrasse et de quoi travailler au calme.",
            "A team of three or four fits in one place: one bedroom with a king size bed, another with two single beds. In the evening you get a real kitchen, a terrace and a quiet spot to work.",
          ),
          t(
            "La place de parking au sous-sol sert aussi pour le matériel de stand : vous le laissez dans la voiture fermée, à l'abri.",
            "The underground space also helps with stand equipment: it stays in a locked car, out of the weather.",
          ),
        ],
      },
      {
        titre: t("Salon du Bourget : du 14 au 20 juin 2027", "Paris Air Show: 14 to 20 June 2027"),
        textes: [
          t(
            "Le prochain Salon international de l'aéronautique et de l'espace se tient du 14 au 20 juin 2027 au Bourget. Il n'a lieu que tous les deux ans, et les logements proches partent tôt : regardez les disponibilités dès que vos dates sont fixées.",
            "The next Paris Air Show runs from 14 to 20 June 2027 at Le Bourget. It only happens every two years and nearby places go early, so check availability as soon as your dates are set.",
          ),
        ],
      },
      {
        titre: t("Villepinte sans se tromper de RER", "Getting to Villepinte on the right RER"),
        textes: [
          t(
            "Depuis la gare de Drancy, à 17 minutes à pied, prenez un RER B en direction de l'aéroport Charles de Gaulle et descendez à Parc des Expositions. Les trains vers Mitry Claye n'y passent pas.",
            "From Drancy station, a 17 minute walk away, take an RER B towards Charles de Gaulle airport and get off at Parc des Expositions. Trains to Mitry Claye do not go there.",
          ),
        ],
      },
    ],
    faq: [
      {
        q: t("Y a-t-il de quoi travailler dans l'appartement ?", "Can we work from the apartment?"),
        r: t("Oui : la fibre, une prise Ethernet et un coin bureau à deux postes.", "Yes: fibre internet, an Ethernet socket and a desk for two."),
      },
      {
        q: t("Peut-on dîner sur place ou tout près ?", "Can we eat in or nearby?"),
        r: t(
          "Oui. La cuisine est équipée, et un hypermarché ouvert 7 jours sur 7 est à 2 minutes à pied, avec des restaurants.",
          "Yes. The kitchen is fully equipped, and a hypermarket open 7 days a week is a 2 minute walk away, with restaurants.",
        ),
      },
      {
        q: t("À quelle heure peut-on arriver et repartir ?", "What are the check-in and check-out times?"),
        r: t("Arrivée autonome de 15 h à minuit, départ avant 11 h.", "Check in on your own from 3 pm to midnight, check out before 11 am."),
      },
    ],
    logements: ["blanc-mesnil"],
    sources: [
      { nom: "Salon du Bourget, site officiel", url: "https://www.siae.fr/" },
      { nom: "Seine-Saint-Denis Tourisme, accès au salon", url: "https://uk.tourisme93.com/paris-air-show.html" },
    ],
    publieLe: "2026-12-31",
    majLe: "2026-12-31",
  },
  {
    slug: "puces-de-saint-ouen",
    nom: t("Près des Puces de Saint-Ouen", "Near the Saint-Ouen flea market"),
    titre: t("Où dormir près des Puces de Saint-Ouen, à pied de Paris", "Where to stay near the Saint-Ouen flea market, Paris"),
    description: t(
      "Dormir à Saint-Ouen, à 5 minutes à pied de Paris et des Puces : un appartement de 65 m² pour 4, avec parking gratuit. Trajets et jours d'ouverture.",
      "Stay in Saint-Ouen, a 5 minute walk from Paris and the flea market: a 65 m² apartment for 4 with free parking. Travel times and opening days.",
    ),
    h1: t("Où dormir près des Puces de Saint-Ouen, à pied de Paris", "Where to stay near the Saint-Ouen flea market, on foot from Paris"),
    reponse: t(
      "Entre les Puces et la Porte de Clignancourt, vous êtes à pied des marchés et de Paris. C'est là que se trouve La Casita, notre appartement de 65 m² pour 4 voyageurs : les Puces et Paris sont à 5 minutes à pied, le métro 4 à 12 minutes. Le parking au sous-sol est gratuit.",
      "Between the flea market and Porte de Clignancourt, you can walk to both the markets and Paris. That is where you find La Casita, our 65 m² apartment for 4 guests: the flea market and Paris are a 5 minute walk away, metro line 4 is 12 minutes away. The underground parking is free.",
    ),
    tableau: {
      titre: t("Les trajets depuis La Casita", "Travel times from La Casita"),
      entetes: [t("Destination", "Destination"), t("Temps", "Time"), t("Comment", "How")],
      lignes: [
        [t("Puces de Saint-Ouen", "Saint-Ouen flea market"), t("5 à 10 min", "5 to 10 min"), t("À pied", "On foot")],
        [t("Châtelet", "Châtelet"), t("20 min de métro", "20 min by metro"), t("Ligne 4, Porte de Clignancourt", "Line 4, Porte de Clignancourt")],
        [t("Montmartre et le Sacré-Cœur", "Montmartre and Sacré-Cœur"), t("35 min", "35 min"), t("En métro et à pied", "Metro and walking")],
        [t("Le Louvre", "The Louvre"), t("30 min", "30 min"), t("En métro", "By metro")],
        [t("La tour Eiffel", "The Eiffel Tower"), t("45 min", "45 min"), t("En transports", "By public transport")],
      ],
    },
    sections: [
      {
        titre: t("Quel jour venir aux Puces", "Which day to visit the flea market"),
        textes: [
          t(
            "Les Puces ouvrent le samedi, le dimanche et le lundi. En dormant à côté, vous y êtes le matin avant la foule, et vous déposez vos trouvailles au logement avant de repartir dans Paris.",
            "The flea market opens on Saturday, Sunday and Monday. Staying next door, you get there in the morning before the crowd, and you drop your finds at the apartment before heading into Paris.",
          ),
        ],
      },
      {
        titre: t("Saint-Ouen ou Paris même", "Saint-Ouen or Paris itself"),
        textes: [
          t(
            "Saint-Ouen touche le 18e arrondissement : Paris commence à 5 minutes à pied. Vous y gagnez de la place, 65 m² pour 4, et un parking gratuit, rare aussi près de Paris. En contrepartie, comptez 20 à 45 minutes de transports pour les grands monuments.",
            "Saint-Ouen borders the 18th arrondissement: Paris starts a 5 minute walk away. You gain space, 65 m² for 4, and free parking, which is rare this close to Paris. In exchange, allow 20 to 45 minutes by public transport to the main sights.",
          ),
        ],
      },
      {
        titre: t("Le quartier au quotidien", "The neighbourhood day to day"),
        textes: [
          t(
            "Le quartier vit toute la semaine, avec ses commerces, ses cafés et ses boulangeries. Plusieurs restaurants halal sont à 10 ou 15 minutes à pied. L'appartement donne sur une avenue arborée, avec un balcon.",
            "The neighbourhood is alive all week, with shops, cafés and bakeries. Several halal restaurants are a 10 to 15 minute walk away. The apartment overlooks a tree lined avenue, with a balcony.",
          ),
        ],
      },
    ],
    faq: [
      {
        q: t("Peut-on se garer près des Puces ?", "Can you park near the flea market?"),
        r: t("Avec La Casita, oui : le parking au sous-sol de l'immeuble est gratuit pendant votre séjour.", "With La Casita, yes: the parking under the building is free during your stay."),
      },
      {
        q: t("Quel métro pour aller dans Paris ?", "Which metro goes into Paris?"),
        r: t(
          "Le métro 4 à Porte de Clignancourt pour Châtelet, à 12 minutes à pied. Le métro 13 à Garibaldi pour Saint-Lazare.",
          "Metro line 4 at Porte de Clignancourt for Châtelet, a 12 minute walk away. Metro line 13 at Garibaldi for Saint-Lazare.",
        ),
      },
      {
        q: t("Combien de personnes peuvent dormir à La Casita ?", "How many people can sleep at La Casita?"),
        r: t("4 voyageurs : un lit double dans la chambre et un canapé convertible pour deux au salon.", "4 guests: a double bed in the bedroom and a sofa bed for two in the living room."),
      },
    ],
    logements: ["la-casita-saint-ouen"],
    sources: [],
    publieLe: "2026-12-31",
    majLe: "2026-12-31",
  },
  {
    slug: "gueliz-ou-menara-marrakech",
    nom: t("Guéliz ou Ménara, à Marrakech", "Guéliz or Menara, in Marrakech"),
    titre: t("Où loger à Marrakech : Guéliz ou Ménara, le comparatif", "Where to stay in Marrakech: Guéliz or Menara compared"),
    description: t(
      "Guéliz pour tout faire à pied en couple, la Ménara pour la piscine et le parking en famille. Comparatif, trajets et prix de nos deux logements.",
      "Guéliz to walk everywhere as a couple, Menara for the pool and parking as a family. Comparison, travel times and prices of our two homes.",
    ),
    h1: t("Où loger à Marrakech : Guéliz ou la Ménara", "Where to stay in Marrakech: Guéliz or Menara"),
    reponse: t(
      "À deux et sans voiture, choisissez Guéliz : cafés, gare et Jardin Majorelle se font à pied, la médina est à 10 minutes en taxi. En famille ou avec une voiture, choisissez la Ménara : deux chambres, piscine, parking gratuit, et la médina à 12 minutes en taxi. Nous gérons un logement dans chacun des deux quartiers.",
      "For two people without a car, choose Guéliz: cafés, the train station and the Majorelle Garden are all walkable, and the medina is 10 minutes away by taxi. For a family or with a car, choose Menara: two bedrooms, a pool, free parking, and the medina 12 minutes away by taxi. We run a home in each area.",
    ),
    tableau: {
      titre: t("Guéliz et la Ménara côte à côte", "Guéliz and Menara side by side"),
      entetes: [t("Critère", "What matters"), t("Studio à Guéliz", "Studio in Guéliz"), t("Appartement à Menara Garden", "Apartment at Menara Garden")],
      lignes: [
        [t("Voyageurs", "Guests"), t("2, jusqu'à 3", "2, up to 3"), t("4, dans 2 chambres", "4, in 2 bedrooms")],
        [t("Piscine", "Pool"), t("Non", "No"), t("Oui, dans la résidence", "Yes, in the residence")],
        [t("Parking", "Parking"), t("Public et payant, à 5 min à pied", "Public and paid, a 5 min walk away"), t("Souterrain et gratuit", "Underground and free")],
        [t("Médina et Jemaa el-Fna", "Medina and Jemaa el-Fna"), t("10 min en petit taxi", "10 min by petit taxi"), t("12 à 15 min en petit taxi", "12 to 15 min by petit taxi")],
        [t("Jardin Majorelle", "Majorelle Garden"), t("15 min à pied", "15 min on foot"), t("15 min en petit taxi", "15 min by petit taxi")],
        [t("Gare", "Train station"), t("15 min à pied", "15 min on foot"), t("5 min en taxi", "5 min by taxi")],
        [t("Aéroport", "Airport"), t("15 min en voiture", "15 min by car"), t("10 min en voiture", "10 min by car")],
      ],
    },
    sections: [
      {
        titre: t("Guéliz, pour vivre la ville à pied", "Guéliz, to explore on foot"),
        textes: [
          t(
            "Guéliz est le quartier moderne : cafés, boutiques, galeries. Carré Eden et son supermarché sont à 5 minutes à pied du studio. Le Jardin Majorelle, le musée Yves Saint Laurent et le Cyber Parc se rejoignent en 15 minutes de marche.",
            "Guéliz is the modern district: cafés, shops, galleries. Carré Eden and its supermarket are a 5 minute walk from the studio. The Majorelle Garden, the Yves Saint Laurent museum and the Cyber Parc are all 15 minutes away on foot.",
          ),
        ],
      },
      {
        titre: t("La Ménara, pour se poser en famille", "Menara, to settle in with the family"),
        textes: [
          t(
            "Menara Garden est une résidence habitée et sécurisée, entre l'aéroport et le centre. Les enfants ont la piscine, les parents ont leur salle de bains, et la voiture dort au sous-sol. M Avenue, ses boutiques et ses cafés sont à 15 minutes à pied, les jardins de la Ménara à 20 minutes.",
            "Menara Garden is a lived-in, secure residence between the airport and the centre. The children have the pool, the parents have their own bathroom, and the car sleeps underground. M Avenue, with its shops and cafés, is a 15 minute walk away, the Menara Gardens 20 minutes.",
          ),
        ],
      },
      {
        titre: t("Et la médina ?", "What about the medina?"),
        textes: [
          t(
            "La médina a le charme des riads, mais les voitures n'entrent pas dans la plupart des ruelles : on finit à pied avec les valises. Depuis Guéliz ou la Ménara, vous y allez en taxi le temps d'une visite et vous rentrez au calme.",
            "The medina has the charm of its riads, but cars cannot enter most of its lanes, so you finish on foot with your suitcases. From Guéliz or Menara, you go by taxi for a visit and come back to somewhere quiet.",
          ),
        ],
      },
    ],
    faq: [
      {
        q: t("Faut-il louer une voiture à Marrakech ?", "Do you need to rent a car in Marrakech?"),
        r: t(
          "Pas pour la ville : les petits taxis beiges se prennent dans la rue. Une voiture sert surtout pour sortir de Marrakech, et dans ce cas le parking gratuit de Menara Garden compte.",
          "Not for the city: beige petits taxis can be hailed in the street. A car is mostly useful for trips out of Marrakech, and then the free parking at Menara Garden matters.",
        ),
      },
      {
        q: t("Quels papiers faut-il pour réserver au Maroc ?", "What documents do you need to stay in Morocco?"),
        r: t(
          "Chaque voyageur envoie sa pièce d'identité ou son passeport dans la messagerie Airbnb avant l'arrivée.",
          "Each guest sends their ID or passport through the Airbnb inbox before arrival.",
        ),
      },
      {
        q: t("Où goûter la cuisine marocaine près des deux logements ?", "Where can you try Moroccan food near both homes?"),
        r: t(
          "Chez Amal, à Guéliz, une association qui forme des femmes à la cuisine : tajines du jour et couscous du vendredi, le midi du lundi au samedi, sur réservation.",
          "Amal, in Guéliz, a non-profit that trains women to cook: tagines of the day and Friday couscous, at lunch from Monday to Saturday, booking advised.",
        ),
      },
    ],
    logements: ["studio-gueliz-marrakech", "menara-garden-marrakech"],
    sources: [],
    publieLe: "2026-12-31",
    majLe: "2026-12-31",
  },
];

export const guide = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const guidesDuLogement = (slug: string) => GUIDES.filter((g) => g.logements.includes(slug));
export const guideChemin = (slug: string, lang: "fr" | "en") =>
  lang === "fr" ? `/sejourner/guide/${slug}` : `/en/stay/guide/${slug}`;
