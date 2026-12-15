import { l } from "@/data/mock/helpers";
import type { Localized } from "@/data/mock/helpers";
import { photos } from "@/data/mock/photos";
import type { Photo, PlaceCategory } from "@/data/types";
import {
  ISLAND_SIZE,
  islandDots,
  onIsland,
} from "@/features/home/island-dots.ts";

/**
 * Fictional businesses in real towns of Madeira. Each town is a share of
 * the island's width and height (from its longitude and latitude), snapped
 * to the nearest dot so it always lands on land.
 */

export const TOWNS = {
  arieiro: { u: 0.55, v: 0.56 },
  calheta: { u: 0.16, v: 0.66 },
  camaraDeLobos: { u: 0.47, v: 0.9 },
  canical: { u: 0.88, v: 0.52 },
  canico: { u: 0.69, v: 0.9 },
  funchal: { u: 0.58, v: 0.9 },
  jardimDoMar: { u: 0.1, v: 0.6 },
  machico: { u: 0.81, v: 0.62 },
  monte: { u: 0.6, v: 0.8 },
  pontaDoSol: { u: 0.28, v: 0.8 },
  portoMoniz: { u: 0.15, v: 0.08 },
  ribeiraBrava: { u: 0.34, v: 0.84 },
  santana: { u: 0.65, v: 0.3 },
  saoVicente: { u: 0.37, v: 0.3 },
} as const;

export type Town = keyof typeof TOWNS;

const DOTS = islandDots(ISLAND_SIZE.width / 70);

export const CATEGORY_LABELS: Record<PlaceCategory, Localized> = {
  activities: l("Activities", "Atividades"),
  bar: l("Bar", "Bar"),
  cafe: l("Café", "Café"),
  restaurant: l("Restaurant", "Restaurante"),
  services: l("Services", "Serviços"),
  shop: l("Shop", "Loja"),
  stay: l("Stay", "Alojamento"),
  tours: l("Tours", "Passeios"),
  wellness: l("Wellness", "Bem-estar"),
};

export interface PlaceFixture {
  address: string;
  category: PlaceCategory;
  description: Localized;
  hours: Localized;
  id: string;
  lightning: boolean;
  /** A small nudge from the town's centre, in shares of the island. */
  nudge?: { u: number; v: number };
  name: string;
  onchain: boolean;
  photos: readonly Photo[];
  rating: { average: number; count: number };
  staffPick: boolean;
  town: Town;
  townName: string;
  website?: string;
}

const DAILY = l("Daily, 9:00–19:00", "Todos os dias, 9:00–19:00");
const LATE = l("Daily, 17:00–1:00", "Todos os dias, 17:00–1:00");
const WEEKDAYS = l("Mon–Sat, 10:00–19:00", "Seg–Sáb, 10:00–19:00");
const BOOKING = l("By booking", "Por marcação");

export const placeFixtures: readonly PlaceFixture[] = [
  {
    address: "Pico do Arieiro, 9000-000 Funchal",
    category: "cafe",
    description: l(
      "Coffee and bolo do caco above the clouds, at the island's third-highest peak. Come for sunrise; pay in sats at the counter.",
      "Café e bolo do caco acima das nuvens, no terceiro pico mais alto da ilha. Venha ao nascer do sol; pague em sats ao balcão."
    ),
    hours: l("Daily, 6:00–18:00", "Todos os dias, 6:00–18:00"),
    id: "miradouro",
    lightning: true,
    name: "Miradouro Café",
    onchain: false,
    photos: [photos.arieiroPortrait, photos.cafeTerrace, photos.arieiroClouds],
    rating: { average: 4.8, count: 37 },
    staffPick: true,
    town: "arieiro",
    townName: "Pico do Arieiro",
  },
  {
    address: "Rua da Praia 14, 9125-020 Caniço",
    category: "activities",
    description: l(
      "PADI dives in the Garajau marine reserve, from first-timers to night dives. Groupers, rays and the Christ statue from below.",
      "Mergulhos PADI na reserva marinha do Garajau, do batismo ao mergulho noturno. Meros, raias e o Cristo Rei visto de baixo."
    ),
    hours: BOOKING,
    id: "atlantico",
    lightning: true,
    name: "Atlântico Dive Center",
    onchain: true,
    photos: [photos.diving],
    rating: { average: 4.9, count: 52 },
    staffPick: false,
    town: "canico",
    townName: "Caniço",
    website: "https://example.com/atlantico",
  },
  {
    address: "Estrada do Cabo Girão, 9300-000 Câmara de Lobos",
    category: "bar",
    description: l(
      "Poncha and petiscos at the edge of one of Europe's highest sea cliffs. The glass floor is next door.",
      "Poncha e petiscos à beira de uma das falésias mais altas da Europa. O miradouro de vidro fica ao lado."
    ),
    hours: LATE,
    id: "girao",
    lightning: true,
    name: "Girão Sky Bar",
    onchain: false,
    photos: [photos.caboGirao],
    rating: { average: 4.6, count: 21 },
    staffPick: false,
    town: "camaraDeLobos",
    townName: "Câmara de Lobos",
  },
  {
    address: "Sítio da Prainha, 9200-031 Caniçal",
    category: "stay",
    description: l(
      "Four rooms looking out at Ponta de São Lourenço, a short walk from the island's only sandy beach. Book directly and pay in bitcoin.",
      "Quatro quartos com vista para a Ponta de São Lourenço, a dois passos da única praia de areia da ilha. Reserve direto e pague em bitcoin."
    ),
    hours: l("Check-in 15:00–20:00", "Check-in 15:00–20:00"),
    id: "ponta",
    lightning: true,
    name: "Casa da Ponta",
    onchain: true,
    photos: [photos.canicalPortrait, photos.pontaSaoLourenco],
    rating: { average: 4.9, count: 18 },
    staffPick: true,
    town: "canical",
    townName: "Caniçal",
  },
  {
    address: "Largo da Igreja, 9230-116 Santana",
    category: "tours",
    description: l(
      "Small-group levada walks and sunrise hikes from Pico do Arieiro to Pico Ruivo, with pickup in Funchal.",
      "Caminhadas em levadas e subidas ao nascer do sol do Pico do Arieiro ao Pico Ruivo, em grupos pequenos, com recolha no Funchal."
    ),
    hours: BOOKING,
    id: "nuvem",
    lightning: true,
    name: "Nuvem Hiking Tours",
    onchain: false,
    photos: [photos.levadaWalk, photos.arieiroSunrise],
    rating: { average: 4.7, count: 64 },
    staffPick: false,
    town: "santana",
    townName: "Santana",
  },
  {
    address: "Rua de Santa Maria 112, 9060-291 Funchal",
    category: "restaurant",
    description: l(
      "Espetada on laurel skewers and fresh scabbard fish under the painted doors of the old town.",
      "Espetada em pau de louro e peixe-espada fresco, entre as portas pintadas da Zona Velha."
    ),
    hours: l("Tue–Sun, 12:00–23:00", "Ter–Dom, 12:00–23:00"),
    id: "porta-pintada",
    lightning: true,
    name: "Porta Pintada",
    nudge: { u: 0.015, v: 0 },
    onchain: false,
    photos: [photos.zonaVelha, photos.espetada],
    rating: { average: 4.5, count: 88 },
    staffPick: true,
    town: "funchal",
    townName: "Funchal",
  },
  {
    address: "Largo dos Lavradores 5, 9050-020 Funchal",
    category: "shop",
    description: l(
      "Passion fruit, custard apples and bananas from the north coast, at a stall in the farmers' market.",
      "Maracujá, anona e banana da costa norte, numa banca do Mercado dos Lavradores."
    ),
    hours: WEEKDAYS,
    id: "banca-bom-dia",
    lightning: true,
    name: "Banca Bom Dia",
    nudge: { u: 0.008, v: -0.01 },
    onchain: false,
    photos: [photos.mercadoLavradores],
    rating: { average: 4.4, count: 12 },
    staffPick: false,
    town: "funchal",
    townName: "Funchal",
  },
  {
    address: "Avenida do Mar 40, 9000-050 Funchal",
    category: "services",
    description: l(
      "E-bikes and road bikes by the day or week, with routes up to Monte and along the south coast.",
      "Bicicletas elétricas e de estrada ao dia ou à semana, com percursos até ao Monte e pela costa sul."
    ),
    hours: DAILY,
    id: "levada-bikes",
    lightning: true,
    name: "Levada Bikes",
    nudge: { u: -0.01, v: 0.01 },
    onchain: true,
    photos: [photos.levadaWalk],
    rating: { average: 4.6, count: 29 },
    staffPick: false,
    town: "funchal",
    townName: "Funchal",
  },
  {
    address: "Praia da Calheta, 9370-133 Calheta",
    category: "activities",
    description: l(
      "Surf and stand-up paddle lessons on the sunny side of the island, boards included.",
      "Aulas de surf e stand-up paddle no lado mais soalheiro da ilha, pranchas incluídas."
    ),
    hours: BOOKING,
    id: "calheta-surf",
    lightning: true,
    name: "Calheta Surf School",
    onchain: false,
    photos: [photos.calhetaBeach],
    rating: { average: 4.8, count: 33 },
    staffPick: false,
    town: "calheta",
    townName: "Calheta",
  },
  {
    address: "Rua das Piscinas 2, 9270-095 Porto Moniz",
    category: "cafe",
    description: l(
      "Galão and pastéis de nata beside the volcanic rock pools.",
      "Galão e pastéis de nata ao lado das piscinas naturais de lava."
    ),
    hours: DAILY,
    id: "piscinas-cafe",
    lightning: true,
    name: "Café das Piscinas",
    onchain: false,
    photos: [photos.portoMoniz, photos.cafeTerrace],
    rating: { average: 4.3, count: 41 },
    staffPick: false,
    town: "portoMoniz",
    townName: "Porto Moniz",
  },
  {
    address: "Rua do Mercado 7, 9200-098 Machico",
    category: "tours",
    description: l(
      "Kayak trips along the cliffs from Machico bay, with a stop to snorkel.",
      "Passeios de caiaque junto às falésias, a partir da baía de Machico, com paragem para snorkel."
    ),
    hours: BOOKING,
    id: "machico-kayaks",
    lightning: true,
    name: "Machico Bay Kayaks",
    onchain: false,
    photos: [photos.machicoBay],
    rating: { average: 4.7, count: 26 },
    staffPick: false,
    town: "machico",
    townName: "Machico",
  },
  {
    address: "Rua dos Ferreiros 23, 9000-082 Funchal",
    category: "shop",
    description: l(
      "Malmsey, Boal and Verdelho from a family lodge, with tastings in the cellar.",
      "Malvasia, Boal e Verdelho de uma adega familiar, com provas na cave."
    ),
    hours: WEEKDAYS,
    id: "adega",
    lightning: true,
    name: "Adega Velha",
    nudge: { u: -0.004, v: -0.02 },
    onchain: true,
    photos: [photos.madeiraWine],
    rating: { average: 4.8, count: 57 },
    staffPick: true,
    town: "funchal",
    townName: "Funchal",
  },
  {
    address: "Caminho do Monte 31, 9050-288 Funchal",
    category: "wellness",
    description: l(
      "Morning yoga in a garden studio above Funchal, with views across the bay.",
      "Yoga de manhã num estúdio no jardim, sobre o Funchal, com vista para a baía."
    ),
    hours: l("Mon–Fri, 7:30 and 18:30", "Seg–Sex, 7:30 e 18:30"),
    id: "jardim-yoga",
    lightning: true,
    name: "Jardim Yoga Studio",
    onchain: false,
    photos: [photos.montePalace],
    rating: { average: 4.9, count: 15 },
    staffPick: false,
    town: "monte",
    townName: "Monte",
  },
  {
    address: "Avenida Marginal 9, 9350-000 Ribeira Brava",
    category: "cafe",
    description: l(
      "A bakery on the seafront: bolo do caco straight from the stone, and coffee.",
      "Padaria na marginal: bolo do caco acabado de sair da pedra, e café."
    ),
    hours: l("Daily, 7:00–20:00", "Todos os dias, 7:00–20:00"),
    id: "padaria-brava",
    lightning: true,
    name: "Padaria da Brava",
    onchain: false,
    photos: [photos.cafeTerrace],
    rating: { average: 4.5, count: 22 },
    staffPick: false,
    town: "ribeiraBrava",
    townName: "Ribeira Brava",
  },
  {
    address: "Cais da Ponta do Sol, 9360-000 Ponta do Sol",
    category: "stay",
    description: l(
      "A small hotel on the sunniest bay of the south coast, popular with remote workers.",
      "Um pequeno hotel na baía mais soalheira da costa sul, procurado por nómadas digitais."
    ),
    hours: l("Reception 24 h", "Receção 24 h"),
    id: "sol-lodge",
    lightning: true,
    name: "Sol Lodge",
    onchain: true,
    photos: [photos.pontaDoSol],
    rating: { average: 4.6, count: 74 },
    staffPick: false,
    town: "pontaDoSol",
    townName: "Ponta do Sol",
  },
  {
    address: "Rua da Carreira 66, 9000-042 Funchal",
    category: "services",
    description: l(
      "Phone and laptop repairs while you wait, and hardware wallets set up with you.",
      "Reparação de telemóveis e portáteis na hora, e carteiras de hardware configuradas consigo."
    ),
    hours: WEEKDAYS,
    id: "tech-repair",
    lightning: true,
    name: "Carreira Tech Repair",
    nudge: { u: -0.012, v: -0.005 },
    onchain: true,
    photos: [photos.funchalHarbour],
    rating: { average: 4.4, count: 19 },
    staffPick: false,
    town: "funchal",
    townName: "Funchal",
  },
  {
    address: "Marina do Funchal, 9000-055 Funchal",
    category: "tours",
    description: l(
      "Dolphin and whale watching on a catamaran, two departures a day.",
      "Observação de golfinhos e baleias em catamarã, duas saídas por dia."
    ),
    hours: l("Daily, 10:30 and 15:00", "Todos os dias, 10:30 e 15:00"),
    id: "barco-azul",
    lightning: true,
    name: "Barco Azul",
    nudge: { u: 0.004, v: 0.012 },
    onchain: false,
    photos: [photos.funchalHarbour, photos.diving],
    rating: { average: 4.7, count: 112 },
    staffPick: false,
    town: "funchal",
    townName: "Funchal",
  },
  {
    address: "Rua do Bispo 18, 9000-073 Funchal",
    category: "shop",
    description: l(
      "Madeira embroidery, hand-stitched in Câmara de Lobos and Camacha.",
      "Bordado Madeira, feito à mão em Câmara de Lobos e na Camacha."
    ),
    hours: WEEKDAYS,
    id: "bordado",
    lightning: true,
    name: "Ateliê do Bordado",
    nudge: { u: 0.002, v: -0.015 },
    onchain: false,
    photos: [photos.zonaVelha],
    rating: { average: 4.8, count: 9 },
    staffPick: false,
    town: "funchal",
    townName: "Funchal",
  },
  {
    address: "Sítio das Queimadas, 9230-000 Santana",
    category: "stay",
    description: l(
      "Two A-frame cottages in the laurel forest, with a fireplace and a vegetable garden.",
      "Duas casas de colmo na floresta Laurissilva, com lareira e horta."
    ),
    hours: l("Check-in from 16:00", "Check-in a partir das 16:00"),
    id: "casas-santana",
    lightning: true,
    name: "Casas do Colmo",
    nudge: { u: -0.02, v: 0.02 },
    onchain: true,
    photos: [photos.santanaHouses],
    rating: { average: 4.9, count: 31 },
    staffPick: false,
    town: "santana",
    townName: "Santana",
  },
  {
    address: "Largo do Pelourinho 3, 9060-000 Funchal",
    category: "cafe",
    description: l(
      "Specialty coffee and a reading corner, a few steps from the cathedral.",
      "Café de especialidade e um canto de leitura, a poucos passos da Sé."
    ),
    hours: DAILY,
    id: "cafe-largo",
    lightning: true,
    name: "Café do Largo",
    nudge: { u: 0.01, v: -0.006 },
    onchain: false,
    photos: [photos.cafeTerrace, photos.funchalHarbour],
    rating: { average: 4.6, count: 46 },
    staffPick: false,
    town: "funchal",
    townName: "Funchal",
  },
  {
    address: "Cais do Caniçal, 9200-032 Caniçal",
    category: "restaurant",
    description: l(
      "Grilled limpets and the catch of the day at the fishing port.",
      "Lapas grelhadas e o peixe do dia no porto de pesca."
    ),
    hours: l("Daily, 12:00–22:00", "Todos os dias, 12:00–22:00"),
    id: "sabores-mar",
    lightning: true,
    name: "Sabores do Mar",
    nudge: { u: -0.02, v: 0.03 },
    onchain: false,
    photos: [photos.camaraLobosBoats],
    rating: { average: 4.5, count: 38 },
    staffPick: false,
    town: "canical",
    townName: "Caniçal",
  },
  {
    address: "Rua da Ribeira 4, 9300-138 Câmara de Lobos",
    category: "bar",
    description: l(
      "The poncha is shaken with a caralhinho, the way it has been for a hundred years.",
      "A poncha é batida com caralhinho, como há cem anos."
    ),
    hours: LATE,
    id: "poncha-ribeira",
    lightning: true,
    name: "Poncha da Ribeira",
    nudge: { u: 0.01, v: 0.01 },
    onchain: false,
    photos: [photos.camaraLobosBoats, photos.caboGirao],
    rating: { average: 4.7, count: 63 },
    staffPick: false,
    town: "camaraDeLobos",
    townName: "Câmara de Lobos",
  },
  {
    address: "Rua do Porto 1, 9385-000 São Vicente",
    category: "restaurant",
    description: l(
      "Home cooking in the north: milho frito, tuna steak and passion-fruit pudding.",
      "Comida caseira no norte: milho frito, bife de atum e pudim de maracujá."
    ),
    hours: l("Wed–Mon, 12:00–21:00", "Qua–Seg, 12:00–21:00"),
    id: "casa-norte",
    lightning: true,
    name: "Casa do Norte",
    onchain: false,
    photos: [photos.espetada],
    rating: { average: 4.4, count: 27 },
    staffPick: false,
    town: "saoVicente",
    townName: "São Vicente",
  },
  {
    address: "Paul do Mar 12, 9370-000 Jardim do Mar",
    category: "shop",
    description: l(
      "Wax, leashes and second-hand boards for the left-hand point break.",
      "Parafina, leashes e pranchas usadas para a esquerda do Jardim do Mar."
    ),
    hours: WEEKDAYS,
    id: "lava-surf",
    lightning: true,
    name: "Lava Surf Shop",
    onchain: false,
    photos: [photos.portoMoniz],
    rating: { average: 4.6, count: 14 },
    staffPick: false,
    town: "jardimDoMar",
    townName: "Jardim do Mar",
  },
];

/** Where a place sits on the dot map. */
export const placeLocation = (fixture: PlaceFixture) => {
  const town = TOWNS[fixture.town];
  return onIsland(
    {
      u: town.u + (fixture.nudge?.u ?? 0),
      v: town.v + (fixture.nudge?.v ?? 0),
    },
    DOTS
  );
};

/** Madeira's extent, to turn a town's share of the island back into degrees. */
const EXTENT = {
  east: -16.65,
  north: 32.87,
  south: 32.63,
  west: -17.27,
} as const;

/** Roughly where a place really is, from its town's share of the island. */
export const placeCoordinates = (fixture: PlaceFixture) => {
  const town = TOWNS[fixture.town];
  const u = town.u + (fixture.nudge?.u ?? 0);
  const v = town.v + (fixture.nudge?.v ?? 0);
  return {
    lat: EXTENT.north - v * (EXTENT.north - EXTENT.south),
    lng: EXTENT.west + u * (EXTENT.east - EXTENT.west),
  };
};

/** Home's featured carousel, picked and scheduled in freehub. */
export const featuredIds = [
  "miradouro",
  "atlantico",
  "girao",
  "ponta",
  "nuvem",
] as const;
