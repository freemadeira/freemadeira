import { ago, l } from "@/data/mock/helpers";
import type { Localized } from "@/data/mock/helpers";
import { people } from "@/data/mock/people";
import type {
  AppSettings,
  NotificationKind,
  Profile,
  XpAction,
} from "@/data/types";

/** Reviews, chats, notifications, XP and the rules from freehub's settings. */

export interface ReviewFixture {
  author: Profile;
  body: Localized;
  date: string;
  id: string;
  placeId: string;
  rating: number;
  title: Localized;
}

export const reviewFixtures: readonly ReviewFixture[] = [
  {
    author: people.sofia,
    body: l(
      "Paid for two galões with Lightning while the sun came up over the clouds. The owner knew exactly what to do.",
      "Paguei dois galões com Lightning enquanto o sol nascia sobre as nuvens. O dono sabia exatamente o que fazer."
    ),
    date: ago(60 * 24 * 3),
    id: "r1",
    placeId: "miradouro",
    rating: 5,
    title: l("Sunrise and sats", "Nascer do sol e sats"),
  },
  {
    author: people.tiago,
    body: l(
      "Busy at sunrise, so get there early. Coffee is good, the view is better.",
      "Muito movimento ao nascer do sol, chegue cedo. O café é bom, a vista é melhor."
    ),
    date: ago(60 * 24 * 12),
    id: "r2",
    placeId: "miradouro",
    rating: 4,
    title: l("Worth the early alarm", "Vale o despertador"),
  },
  {
    author: people.marta,
    body: l(
      "Second dive with them. Paid the deposit on-chain and the rest with Lightning on the boat.",
      "Segundo mergulho com eles. Paguei o sinal on-chain e o resto com Lightning no barco."
    ),
    date: ago(60 * 24 * 20),
    id: "r3",
    placeId: "atlantico",
    rating: 5,
    title: l("Groupers everywhere", "Meros por todo o lado"),
  },
];

export interface ConversationFixture {
  id: string;
  listingId?: string;
  messages: readonly { fromMe: boolean; minutesAgo: number; text: Localized }[];
  peer: Profile;
  unread: number;
}

export const conversationFixtures: readonly ConversationFixture[] = [
  {
    id: "rui",
    listingId: "bike",
    messages: [
      {
        fromMe: true,
        minutesAgo: 190,
        text: l(
          "Hi! Is the bike still available?",
          "Olá! A bicicleta ainda está disponível?"
        ),
      },
      {
        fromMe: false,
        minutesAgo: 175,
        text: l(
          "Yes, it is. Want to try it this weekend?",
          "Sim, está. Quer experimentá-la no fim de semana?"
        ),
      },
      {
        fromMe: true,
        minutesAgo: 170,
        text: l(
          "Saturday morning works. Near the marina?",
          "Sábado de manhã dá jeito. Perto da marina?"
        ),
      },
      {
        fromMe: false,
        minutesAgo: 12,
        text: l(
          "Perfect. 10:00 by the marina café?",
          "Perfeito. 10:00 no café da marina?"
        ),
      },
    ],
    peer: people.rui,
    unread: 1,
  },
  {
    id: "ines",
    listingId: "honey",
    messages: [
      {
        fromMe: false,
        minutesAgo: 60 * 5,
        text: l(
          "Hello, I'd like two jars of the honey.",
          "Olá, queria dois frascos de mel."
        ),
      },
      {
        fromMe: true,
        minutesAgo: 60 * 4,
        text: l(
          "Sure! I can bring them to the meetup on Friday.",
          "Claro! Posso levá-los ao meetup de sexta."
        ),
      },
      {
        fromMe: false,
        minutesAgo: 60 * 4 - 10,
        text: l("Great, see you there.", "Ótimo, até lá."),
      },
    ],
    peer: people.ines,
    unread: 0,
  },
  {
    id: "joao",
    listingId: "camera",
    messages: [
      {
        fromMe: true,
        minutesAgo: 60 * 26,
        text: l("Does the light meter work?", "O fotómetro funciona?"),
      },
      {
        fromMe: false,
        minutesAgo: 60 * 25,
        text: l(
          "It does, new battery last month.",
          "Funciona, pilha nova no mês passado."
        ),
      },
    ],
    peer: people.joao,
    unread: 2,
  },
  {
    id: "sofia",
    messages: [
      {
        fromMe: false,
        minutesAgo: 60 * 24 * 4,
        text: l(
          "Thanks for the walk on Saturday, it was great!",
          "Obrigado pelo passeio de sábado, foi ótimo!"
        ),
      },
      {
        fromMe: true,
        minutesAgo: 60 * 24 * 4 - 30,
        text: l(
          "Glad you came. See you at the meetup.",
          "Ainda bem que veio. Até ao meetup."
        ),
      },
    ],
    peer: people.sofia,
    unread: 0,
  },
];

export interface NotificationFixture {
  body: Localized;
  href?: string;
  id: string;
  kind: NotificationKind;
  minutesAgo: number;
  personal: boolean;
  read: boolean;
  title: Localized;
}

export const notificationFixtures: readonly NotificationFixture[] = [
  {
    body: l(
      "Rui Gouveia: Perfect. 10:00 by the marina café?",
      "Rui Gouveia: Perfeito. 10:00 no café da marina?"
    ),
    href: "/messages/rui",
    id: "n-message",
    kind: "message",
    minutesAgo: 12,
    personal: true,
    read: false,
    title: l("New message", "Nova mensagem"),
  },
  {
    body: l(
      "Two new merchants accepting Bitcoin were added to the map.",
      "Dois novos comerciantes que aceitam Bitcoin foram adicionados ao mapa."
    ),
    href: "/map",
    id: "n-merchants",
    kind: "merchants",
    minutesAgo: 95,
    personal: false,
    read: false,
    title: l("New on the map", "Novidades no mapa"),
  },
  {
    body: l(
      "Your listing “Hiking boots, size 42” is live for 14 days.",
      "O seu anúncio “Botas de caminhada, 42” está ativo durante 14 dias."
    ),
    href: "/my-listings",
    id: "n-approved",
    kind: "listing",
    minutesAgo: 60 * 5,
    personal: true,
    read: false,
    title: l("Listing approved", "Anúncio aprovado"),
  },
  {
    body: l(
      "+2 XP for your review of Miradouro Café, with a photo.",
      "+2 XP pela sua avaliação do Miradouro Café, com fotografia."
    ),
    href: "/points",
    id: "n-xp",
    kind: "xp",
    minutesAgo: 60 * 8,
    personal: true,
    read: true,
    title: l("XP earned", "XP ganhos"),
  },
  {
    body: l(
      "Bitcoin Walk: Câmara de Lobos, Saturday at 10:30.",
      "Bitcoin Walk: Câmara de Lobos, sábado às 10:30."
    ),
    href: "/event/walk-camara",
    id: "n-event",
    kind: "event",
    minutesAgo: 60 * 30,
    personal: false,
    read: true,
    title: l("New event", "Novo evento"),
  },
  {
    body: l(
      "Casa da Ponta is this fortnight's featured spot.",
      "A Casa da Ponta é o destaque desta quinzena."
    ),
    href: "/place/ponta",
    id: "n-featured",
    kind: "featured",
    minutesAgo: 60 * 50,
    personal: false,
    read: true,
    title: l("Featured spot", "Destaque"),
  },
  {
    body: l(
      "You created your keys in the app. Back them up so you never lose your account.",
      "Criou as suas chaves na app. Guarde uma cópia para nunca perder a conta."
    ),
    href: "/backup-keys",
    id: "n-keys",
    kind: "keys",
    minutesAgo: 60 * 72,
    personal: true,
    read: true,
    title: l("Back up your keys", "Guarde as suas chaves"),
  },
  {
    body: l(
      "Town Square is open: buy and sell with your neighbours for sats.",
      "A Praça abriu: compre e venda aos vizinhos em sats."
    ),
    href: "/town-square",
    id: "n-announcement",
    kind: "announcement",
    minutesAgo: 60 * 24 * 6,
    personal: false,
    read: true,
    title: l("Announcement", "Anúncio"),
  },
];

export interface XpFixture {
  action: XpAction;
  id: string;
  label: Localized;
  minutesAgo: number;
}

export const xpFixtures: readonly XpFixture[] = [
  {
    action: "reviewPhoto",
    id: "x1",
    label: l("Review of Miradouro Café", "Avaliação do Miradouro Café"),
    minutesAgo: 60 * 8,
  },
  {
    action: "listing",
    id: "x2",
    label: l("Listing: Hiking boots", "Anúncio: Botas de caminhada"),
    minutesAgo: 60 * 5,
  },
  {
    action: "walk",
    id: "x3",
    label: l("Bitcoin Walk: the old town", "Bitcoin Walk: a Zona Velha"),
    minutesAgo: 60 * 24 * 9,
  },
  {
    action: "meetup",
    id: "x4",
    label: l("Monthly meetup", "Meetup mensal"),
    minutesAgo: 60 * 24 * 24,
  },
  {
    action: "suggestion",
    id: "x5",
    label: l("Suggested: Padaria da Brava", "Sugestão: Padaria da Brava"),
    minutesAgo: 60 * 24 * 30,
  },
  {
    action: "review",
    id: "x6",
    label: l("Review of Girão Sky Bar", "Avaliação do Girão Sky Bar"),
    minutesAgo: 60 * 24 * 41,
  },
  {
    action: "invite",
    id: "x7",
    label: l(
      "Sofia joined with your invite",
      "A Sofia aderiu com o seu convite"
    ),
    minutesAgo: 60 * 24 * 55,
  },
];

export const settingsFixture = {
  bitcoinDays: [
    { date: "01-03", name: l("Genesis Block Day", "Dia do Bloco Génese") },
    { date: "05-22", name: l("Pizza Day", "Dia da Pizza") },
    { date: "10-31", name: l("Whitepaper Day", "Dia do Whitepaper") },
  ],
  geyserUrl: "https://geyser.fund/project/freemadeira",
  latestDays: 7,
  lightningAddress: "donate@freemadeira.org",
  listing: { activeDays: 14, feeSats: 2100, freeSlots: 2, photosMax: 3 },
  xp: {
    invite: 10,
    listing: 2,
    meetup: 2,
    review: 1,
    reviewPhoto: 2,
    suggestion: 1,
    walk: 1,
  },
} satisfies Omit<AppSettings, "bitcoinDays"> & {
  bitcoinDays: readonly { date: string; name: Localized }[];
};
