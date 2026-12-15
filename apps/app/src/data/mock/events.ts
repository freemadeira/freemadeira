import { at, l, nextWeekday } from "@/data/mock/helpers";
import type { Localized } from "@/data/mock/helpers";
import { photos } from "@/data/mock/photos";
import type { EventKind, Photo } from "@/data/types";

/** Upcoming events, dated from today so the fixtures never go stale. */

export const EVENT_KIND_LABELS: Record<EventKind, Localized> = {
  "bitcoin-walk": l("Bitcoin Walk", "Bitcoin Walk"),
  meetup: l("Meetup", "Meetup"),
  other: l("Event", "Evento"),
  workshop: l("Workshop", "Workshop"),
};

export interface EventFixture {
  description: Localized;
  end: string;
  id: string;
  image?: Photo;
  kind: EventKind;
  link?: string;
  location: { address: string; name: string };
  start: string;
  summary: Localized;
  title: Localized;
}

const FRIDAY = 5;
const SATURDAY = 6;
const TUESDAY = 2;
const WEDNESDAY = 3;

const SATLANTIS = "https://satlantis.io";

export const eventFixtures: readonly EventFixture[] = [
  {
    description: l(
      "The monthly meetup: newcomers welcome. Short talks, a Q&A for anyone setting up a first wallet, and drinks paid in sats at the bar.",
      "O meetup mensal: quem chega pela primeira vez é bem-vindo. Conversas curtas, perguntas e respostas para quem está a criar a primeira carteira, e bebidas pagas em sats no bar."
    ),
    end: at(nextWeekday(FRIDAY), 22),
    id: "meetup-funchal",
    image: photos.arieiroClouds,
    kind: "meetup",
    link: SATLANTIS,
    location: {
      address: "Rua da Alfândega 10, Funchal",
      name: "Cowork Funchal",
    },
    start: at(nextWeekday(FRIDAY), 19),
    summary: l(
      "Talks, questions and sats at the bar.",
      "Conversas, perguntas e sats no bar."
    ),
    title: l("Bitcoin Meetup Funchal", "Meetup Bitcoin Funchal"),
  },
  {
    description: l(
      "A two-hour walk through the old town's painted doors, stopping at the cafés and shops that take bitcoin. Bring a phone with a Lightning wallet; we'll help you set one up at the start.",
      "Um passeio de duas horas pelas portas pintadas da Zona Velha, com paragens nos cafés e lojas que aceitam bitcoin. Traga um telemóvel com uma carteira Lightning; ajudamos a criar uma no início."
    ),
    end: at(nextWeekday(SATURDAY), 12, 30),
    id: "walk-zona-velha",
    image: photos.pontaSaoLourenco,
    kind: "bitcoin-walk",
    location: { address: "Largo do Corpo Santo, Funchal", name: "Zona Velha" },
    start: at(nextWeekday(SATURDAY), 10, 30),
    summary: l(
      "Pay your way through the old town.",
      "Pague o percurso pela Zona Velha."
    ),
    title: l("Bitcoin Walk: the old town", "Bitcoin Walk: a Zona Velha"),
  },
  {
    description: l(
      "For shop and restaurant owners: set up a Lightning point of sale, price in euros, and keep the books right. Bring your till's questions.",
      "Para donos de lojas e restaurantes: configurar um ponto de venda Lightning, preços em euros e contabilidade certa. Traga as dúvidas da caixa."
    ),
    end: at(nextWeekday(WEDNESDAY, 1), 17),
    id: "merchant-clinic",
    kind: "workshop",
    location: {
      address: "Rua da Alfândega 10, Funchal",
      name: "Cowork Funchal",
    },
    start: at(nextWeekday(WEDNESDAY, 1), 15),
    summary: l(
      "Take bitcoin at your till in an afternoon.",
      "Aceite bitcoin na sua caixa numa tarde."
    ),
    title: l("Merchant clinic", "Clínica para comerciantes"),
  },
  {
    description: l(
      "Hands-on: install two Lightning wallets, send each other sats, and learn what to do with your backup words.",
      "Na prática: instalar duas carteiras Lightning, enviar sats uns aos outros e aprender o que fazer com as palavras de recuperação."
    ),
    end: at(nextWeekday(TUESDAY, 3), 20, 30),
    id: "wallets-machico",
    image: photos.diving,
    kind: "workshop",
    location: {
      address: "Forte de Nossa Senhora do Amparo, Machico",
      name: "Fórum Machico",
    },
    start: at(nextWeekday(TUESDAY, 3), 18, 30),
    summary: l(
      "Your first sats, sent and received.",
      "Os primeiros sats, enviados e recebidos."
    ),
    title: l("Lightning wallets, hands on", "Carteiras Lightning, na prática"),
  },
  {
    description: l(
      "From the fishing harbour to the poncha bars: the Câmara de Lobos merchants who joined this year.",
      "Do porto de pesca aos bares de poncha: os comerciantes de Câmara de Lobos que aderiram este ano."
    ),
    end: at(nextWeekday(SATURDAY, 4), 12, 30),
    id: "walk-camara",
    image: photos.caboGirao,
    kind: "bitcoin-walk",
    location: {
      address: "Largo da República, Câmara de Lobos",
      name: "Câmara de Lobos",
    },
    start: at(nextWeekday(SATURDAY, 4), 10, 30),
    summary: l("The fishing village, in sats.", "A vila piscatória, em sats."),
    title: l("Bitcoin Walk: Câmara de Lobos", "Bitcoin Walk: Câmara de Lobos"),
  },
  {
    description: l(
      "The new year's first meetup, with a look back at the merchants who joined in the last twelve months.",
      "O primeiro meetup do ano, com um olhar sobre os comerciantes que aderiram nos últimos doze meses."
    ),
    end: at(nextWeekday(FRIDAY, 5), 22),
    id: "meetup-january",
    image: photos.arieiroSunrise,
    kind: "meetup",
    link: SATLANTIS,
    location: {
      address: "Rua da Alfândega 10, Funchal",
      name: "Cowork Funchal",
    },
    start: at(nextWeekday(FRIDAY, 5), 19),
    summary: l("A year of sats on the island.", "Um ano de sats na ilha."),
    title: l(
      "Bitcoin Meetup: the year in sats",
      "Meetup Bitcoin: o ano em sats"
    ),
  },
];
