import ampandramitsivalanaImg from "@/assets/ampandramitsivalana.webp";
import ampasikiraImg from "@/assets/ampasikira.webp";
import ampasimamitakaImg from "@/assets/ampasimamitaka.webp";
import idaotyImg from "@/assets/idaoty.webp";
import MangatokanaImg from "@/assets/mangatokana.webp";
import manombobeImg from "@/assets/manombobe.webp";
import mavoilaImg from "@/assets/mavoila.webp";
import sakavatoyImg from "@/assets/sakavatoy.webp";

export type CircuitDay = { day: string; text: string };

export type Circuit = {
  n: string;
  name: string;
  tag: string;
  desc: string;
  img: string;
  imageKey: string;
  duration?: string;
  intro?: string;
  days?: CircuitDay[];
};

export const circuits: Circuit[] = [
  {
    n: "01",
    name: "Mangatokana",
    tag: "Patrimoine",
    desc: "Musée et ancienne mine de saphirs, mémoire vivante de la ruée vers la pierre bleue.",
    img: MangatokanaImg,
    imageKey: "mangatokana",
    intro: "Visite du musée et de l'ancienne mine de saphirs, témoins de la ruée vers la pierre bleue qui a marqué l'histoire récente du Sud malgache.",
  },
  {
    n: "02",
    name: "Ampandramitsivalana",
    tag: "Mine",
    desc: "Mine de saphirs à exploitation à ciel ouvert. Plongée au cœur d'un savoir-faire local.",
    img: ampandramitsivalanaImg,
    imageKey: "ampandramitsivalana",
    intro: "Découverte d'une mine de saphirs à exploitation à ciel ouvert. Échanges avec les mineurs et démonstration du tamisage.",
  },
  {
    n: "03",
    name: "Manombobe",
    tag: "Découverte",
    desc: "Gisements de saphirs et tamisage de remblais. Tentez votre chance dans la terre rouge.",
    img: manombobeImg,
    imageKey: "manombobe",
    intro: "Gisements de saphirs et initiation au tamisage de remblais. Tentez votre chance dans la terre rouge du grand sud.",
  },
  {
    n: "04",
    name: "Idaoty",
    tag: "Culture",
    desc: "Évènements culturels sur un grand banc de sable : danses, lutte traditionnelle Ringa, panorama 360°.",
    img: idaotyImg,
    imageKey: "idaoty",
    intro: "Grand banc de sable transformé en scène culturelle : danses, lutte traditionnelle Ringa et panorama à 360° sur les massifs.",
  },
  {
    n: "05",
    name: "Ampasikira",
    tag: "Coucher de soleil",
    desc: "L'Horizon de l'Isalo Sud. Lémurs sauvages, canyons secs et un coucher de soleil incroyable.",
    img: ampasikiraImg,
    imageKey: "ampasikira",
    intro: "Le belvédère de l'Isalo Sud. Lémurs sauvages, canyons secs et un coucher de soleil parmi les plus beaux du pays.",
  },
  {
    n: "06",
    name: "Mavoila",
    tag: "Aventure · 4J/3N",
    desc: "Randonnées dans des canyons inondés et secs, escalade, kayak, bivouacs au bord du fleuve.",
    img: mavoilaImg,
    imageKey: "mavoila",
    duration: "4J / 3N",
    intro:
      "Depuis 2021, nous arpentons le site de Mavoila, à 18 km d'Andohanilakaka. Canyons secs et inondés, oasis, escalades, kayak sur les méandres, bivouacs sur banc de sable et nuitées chez l'habitant.",
    days: [
      { day: "Jour 1", text: "Canyons secs, faune & flore en crevasses, pique-nique aux oasis d'Andranomadio, bivouac sur banc de sable." },
      { day: "Jour 2", text: "Randonnée en canyons inondés, escalade pour vues panoramiques, baignade en source chaude, nuit en village Beranovohitry." },
      { day: "Jour 3", text: "Canyons inondés, plage de Tsitondroina, charrette à zébus jusqu'à Nagnarena, nuit chez le président du quartier." },
      { day: "Jour 4", text: "Retour par les hauteurs, derniers panoramas et immersion villageoise." },
    ],
  },
  {
    n: "07",
    name: "Ampasimamitaka",
    tag: "Sacré",
    desc: "Lieu de cultes aux ancêtres, gardé par des crocodiles sacrés. Rite et mystère.",
    img: ampasimamitakaImg,
    imageKey: "ampasimamitaka",
    intro: "Lieu de cultes aux ancêtres, gardé par des crocodiles sacrés. Rite, mystère et transmission orale.",
  },
  {
    n: "08",
    name: "Sakavatoy",
    tag: "Nature",
    desc: "Roussettes sauvages, cascade et piscine naturelle. Une oasis cachée du grand sud.",
    img: sakavatoyImg,
    imageKey: "sakavatoy",
    intro: "Roussettes sauvages, cascade et piscine naturelle. Une oasis cachée à découvrir en demi-journée.",
  },
];
