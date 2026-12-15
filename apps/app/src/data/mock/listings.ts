import { at, l } from "@/data/mock/helpers";
import type { Localized } from "@/data/mock/helpers";
import { mockMe, people } from "@/data/mock/people";
import { photos } from "@/data/mock/photos";
import type {
  ListingCategory,
  ListingCondition,
  ListingStatus,
  MeetingPlace,
  Photo,
  Profile,
} from "@/data/types";
import { ISLAND_SIZE } from "@/features/home/island-dots.ts";

/** Town Square's listings: neighbours selling things for sats. */

export const LISTING_CATEGORY_LABELS: Record<ListingCategory, Localized> = {
  books: l("Books & Magazines", "Livros e revistas"),
  clothing: l("Clothing", "Roupa"),
  cosmetics: l("Cosmetics", "Cosmética"),
  food: l("Food & Drinks", "Comida e bebidas"),
  other: l("Other", "Outros"),
  services: l("Services", "Serviços"),
  tech: l("Tech", "Tecnologia"),
  tools: l("Tools & Gadgets", "Ferramentas"),
};

/** Meeting places as shares of the island, like the towns. */
const meet = (name: string, u: number, v: number): MeetingPlace => ({
  name,
  x: u * ISLAND_SIZE.width,
  y: v * ISLAND_SIZE.height,
});

export const MEETING_PLACES = {
  camara: meet("Câmara de Lobos", 0.47, 0.9),
  canico: meet("Caniço", 0.69, 0.9),
  machico: meet("Machico", 0.81, 0.62),
  marina: meet("Marina do Funchal", 0.59, 0.91),
  mercado: meet("Mercado dos Lavradores", 0.6, 0.89),
  ribeiraBrava: meet("Ribeira Brava", 0.34, 0.84),
  santana: meet("Santana", 0.65, 0.3),
} as const;

export interface ListingFixture {
  activeDaysLeft?: number;
  category: ListingCategory;
  condition: ListingCondition;
  /** Days ago it was posted. */
  daysAgo: number;
  description: Localized;
  id: string;
  meetingPlaces: readonly MeetingPlace[];
  messageCount: number;
  photos: readonly Photo[];
  priceSats: number;
  seller: Profile;
  status: ListingStatus;
  title: Localized;
}

export const listingFixtures: readonly ListingFixture[] = [
  {
    activeDaysLeft: 11,
    category: "tools",
    condition: "used",
    daysAgo: 2,
    description: l(
      "Aluminium road bike, size 54, 18 gears. New tyres in October; a few scratches on the frame. Great for the climb to Monte if you're brave.",
      "Bicicleta de estrada em alumínio, tamanho 54, 18 mudanças. Pneus novos em outubro; alguns riscos no quadro. Ótima para subir ao Monte, para os corajosos."
    ),
    id: "bike",
    meetingPlaces: [MEETING_PLACES.marina, MEETING_PLACES.mercado],
    messageCount: 0,
    photos: [photos.itemBicycle],
    priceSats: 310_000,
    seller: people.rui,
    status: "active",
    title: l("Road bike, size 54", "Bicicleta de estrada, 54"),
  },
  {
    activeDaysLeft: 13,
    category: "other",
    condition: "used",
    daysAgo: 1,
    description: l(
      "Three 8' soft-top boards from a surf school that closed for the winter. Great for learning at Calheta or Machico. Price is for one.",
      "Três pranchas soft-top de 8' de uma escola de surf que fechou no inverno. Ótimas para aprender na Calheta ou em Machico. O preço é por uma."
    ),
    id: "surfboard",
    meetingPlaces: [MEETING_PLACES.ribeiraBrava],
    messageCount: 0,
    photos: [photos.itemSurfboard],
    priceSats: 180_000,
    seller: people.duarte,
    status: "active",
    title: l("Soft-top surfboard, 8'", "Prancha soft-top, 8'"),
  },
  {
    activeDaysLeft: 9,
    category: "food",
    condition: "new",
    daysAgo: 5,
    description: l(
      "Sugar-cane honey (mel de cana) from our family's press in Porto da Cruz. 500 ml jars.",
      "Mel de cana da prensa da família, no Porto da Cruz. Frascos de 500 ml."
    ),
    id: "honey",
    meetingPlaces: [MEETING_PLACES.santana, MEETING_PLACES.mercado],
    messageCount: 0,
    photos: [photos.itemHoney],
    priceSats: 9000,
    seller: people.ines,
    status: "active",
    title: l("Mel de cana, 500 ml", "Mel de cana, 500 ml"),
  },
  {
    activeDaysLeft: 12,
    category: "tech",
    condition: "used",
    daysAgo: 3,
    description: l(
      "Classic 35 mm film camera with a 50 mm f/1.8 lens. Light meter works; new battery.",
      "Câmara analógica de 35 mm com objetiva 50 mm f/1.8. O fotómetro funciona; pilha nova."
    ),
    id: "camera",
    meetingPlaces: [MEETING_PLACES.marina],
    messageCount: 0,
    photos: [photos.itemFilmCamera],
    priceSats: 145_000,
    seller: people.joao,
    status: "active",
    title: l("35 mm film camera + 50 mm", "Câmara de 35 mm + 50 mm"),
  },
  {
    activeDaysLeft: 6,
    category: "books",
    condition: "used",
    daysAgo: 8,
    description: l(
      "Four leather-bound books from my grandfather's shelf, with marbled edges. Old Portuguese poetry and a history of the island.",
      "Quatro livros encadernados em pele da estante do meu avô, com cortes marmoreados. Poesia portuguesa antiga e uma história da ilha."
    ),
    id: "books",
    meetingPlaces: [MEETING_PLACES.canico],
    messageCount: 0,
    photos: [photos.itemBooks],
    priceSats: 25_000,
    seller: people.marta,
    status: "active",
    title: l("Old leather-bound books, 4", "Livros antigos encadernados, 4"),
  },
  {
    activeDaysLeft: 10,
    category: "other",
    condition: "new",
    daysAgo: 4,
    description: l(
      "A hand-painted bowl with green leaves, glazed in the colours of the north coast. Each one I make is different.",
      "Uma taça pintada à mão com folhas verdes, vidrada nas cores da costa norte. Cada uma que faço é diferente."
    ),
    id: "ceramics",
    meetingPlaces: [MEETING_PLACES.mercado],
    messageCount: 0,
    photos: [photos.itemCeramics],
    priceSats: 18_000,
    seller: people.sofia,
    status: "active",
    title: l("Hand-painted ceramic bowl", "Taça de cerâmica pintada à mão"),
  },
  {
    activeDaysLeft: 13,
    category: "tech",
    condition: "used",
    daysAgo: 1,
    description: l(
      "13-inch laptop, 16 GB RAM, 512 GB. Battery at 89%. Wiped and ready; charger included.",
      "Portátil de 13 polegadas, 16 GB de RAM, 512 GB. Bateria a 89%. Formatado e pronto; inclui carregador."
    ),
    id: "laptop",
    meetingPlaces: [MEETING_PLACES.marina],
    messageCount: 0,
    photos: [photos.itemLaptop],
    priceSats: 620_000,
    seller: people.tiago,
    status: "active",
    title: l('13" laptop, 16 GB', 'Portátil 13", 16 GB'),
  },
  {
    activeDaysLeft: 7,
    category: "clothing",
    condition: "used",
    daysAgo: 7,
    description: l(
      "Denim jacket, size M, barely worn.",
      "Casaco de ganga, tamanho M, quase sem uso."
    ),
    id: "jacket",
    meetingPlaces: [MEETING_PLACES.camara],
    messageCount: 0,
    photos: [photos.itemJacket],
    priceSats: 22_000,
    seller: people.ana,
    status: "active",
    title: l("Denim jacket, M", "Casaco de ganga, M"),
  },
  {
    activeDaysLeft: 12,
    category: "services",
    condition: "new",
    daysAgo: 0,
    description: l(
      "Portuguese lessons for newcomers, one hour, in person in Funchal or online.",
      "Aulas de português para quem chega, uma hora, presencial no Funchal ou online."
    ),
    id: "lessons",
    meetingPlaces: [MEETING_PLACES.mercado],
    messageCount: 0,
    photos: [],
    priceSats: 30_000,
    seller: people.ana,
    status: "active",
    title: l("Portuguese lessons, 1 h", "Aulas de português, 1 h"),
  },
  {
    activeDaysLeft: 5,
    category: "other",
    condition: "used",
    daysAgo: 9,
    description: l(
      "Steel-string acoustic guitar with a soft case.",
      "Guitarra acústica com cordas de aço e saco."
    ),
    id: "guitar",
    meetingPlaces: [MEETING_PLACES.machico],
    messageCount: 0,
    photos: [photos.itemGuitar],
    priceSats: 95_000,
    seller: people.duarte,
    status: "active",
    title: l("Acoustic guitar", "Guitarra acústica"),
  },
  // The signed-in person's own listings, in every state.
  {
    activeDaysLeft: 14,
    category: "clothing",
    condition: "used",
    daysAgo: 0,
    description: l(
      "Waterproof hiking boots, size 42. Walked the PR1 twice; plenty of grip left.",
      "Botas de caminhada impermeáveis, tamanho 42. Fizeram o PR1 duas vezes; muita aderência ainda."
    ),
    id: "boots",
    meetingPlaces: [MEETING_PLACES.marina, MEETING_PLACES.canico],
    messageCount: 3,
    photos: [photos.itemBoots],
    priceSats: 40_000,
    seller: mockMe,
    status: "active",
    title: l("Hiking boots, size 42", "Botas de caminhada, 42"),
  },
  {
    category: "other",
    condition: "new",
    daysAgo: 0,
    description: l(
      "Succulents in terracotta pots, grown on our balcony in Funchal.",
      "Suculentas em vasos de barro, criadas na nossa varanda no Funchal."
    ),
    id: "plants",
    meetingPlaces: [MEETING_PLACES.mercado],
    messageCount: 0,
    photos: [photos.itemPlants],
    priceSats: 6000,
    seller: mockMe,
    status: "pending",
    title: l("Succulents in clay pots", "Suculentas em vasos de barro"),
  },
  {
    category: "tools",
    condition: "used",
    daysAgo: 30,
    description: l(
      "Camping stove with two gas canisters.",
      "Fogão de campismo com duas botijas."
    ),
    id: "stove",
    meetingPlaces: [MEETING_PLACES.santana],
    messageCount: 1,
    photos: [],
    priceSats: 15_000,
    seller: mockMe,
    status: "expired",
    title: l("Camping stove", "Fogão de campismo"),
  },
];

const activeUntil = (fixture: ListingFixture) => {
  if (fixture.activeDaysLeft !== undefined) {
    return at(fixture.activeDaysLeft);
  }
  return fixture.status === "expired" ? at(-fixture.daysAgo + 14) : undefined;
};

/** The fixture's dates, from today. */
export const listingDates = (fixture: ListingFixture) => ({
  activeFrom: fixture.status === "pending" ? undefined : at(-fixture.daysAgo),
  activeUntil: activeUntil(fixture),
  createdAt: at(-fixture.daysAgo, 9),
});

export const mineIds = new Set(
  listingFixtures
    .filter((each) => each.seller === mockMe)
    .map((each) => each.id)
);
