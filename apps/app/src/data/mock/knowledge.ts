import { at, l } from "@/data/mock/helpers";
import type { Localized } from "@/data/mock/helpers";
import { photos } from "@/data/mock/photos";
import type {
  ContentLanguage,
  Photo,
  ResourceLevel,
  ResourceType,
} from "@/data/types";

/** Knowledge's fixtures: announcements, facts, talks, resources and Homegrown. */

export interface AnnouncementFixture {
  id: string;
  link?: { label: Localized; url: string };
  text: Localized;
  title: Localized;
}

export const announcementFixtures: readonly AnnouncementFixture[] = [
  {
    id: "recommend",
    link: { label: l("Invite a friend", "Convidar"), url: "/invite" },
    text: l(
      "Recommend it to a friend and unlock +10 XP when they join.",
      "Recomende a um amigo e ganhe +10 XP quando ele aderir."
    ),
    title: l("Love the app?", "Gosta da app?"),
  },
  {
    id: "next-meetup",
    link: {
      label: l("RSVP on Satlantis", "Confirmar no Satlantis"),
      url: "https://satlantis.io",
    },
    text: l(
      "Friday at 19:00, Cowork Funchal. Talks, questions and sats at the bar.",
      "Sexta às 19:00, Cowork Funchal. Conversas, perguntas e sats no bar."
    ),
    title: l("Next monthly meetup", "Próximo meetup mensal"),
  },
  {
    id: "town-square",
    text: l(
      "Buy and sell with your neighbours for sats in Town Square.",
      "Compre e venda aos vizinhos em sats, na Praça."
    ),
    title: l("Town Square is open", "A Praça abriu"),
  },
];

export const factFixtures: readonly {
  id: string;
  source?: string;
  text: Localized;
}[] = [
  {
    id: "satoshi",
    text: l(
      "A satoshi is the smallest unit of bitcoin: one hundred-millionth of a coin.",
      "Um satoshi é a mais pequena unidade de bitcoin: uma cem milionésima parte de uma moeda."
    ),
  },
  {
    id: "cap",
    text: l(
      "There will only ever be 21 million bitcoin. The last fraction is expected to be mined around 2140.",
      "Nunca haverá mais de 21 milhões de bitcoin. A última fração deverá ser minerada por volta de 2140."
    ),
  },
  {
    id: "pizza",
    source: "https://bitcointalk.org/index.php?topic=137.0",
    text: l(
      "On 22 May 2010, Laszlo Hanyecz paid 10,000 bitcoin for two pizzas: the first known purchase with bitcoin.",
      "A 22 de maio de 2010, Laszlo Hanyecz pagou 10 000 bitcoin por duas pizas: a primeira compra conhecida com bitcoin."
    ),
  },
  {
    id: "blocks",
    text: l(
      "A new block is found about every ten minutes; the difficulty adjusts every 2016 blocks to keep that pace.",
      "É encontrado um bloco novo a cada dez minutos, em média; a dificuldade ajusta-se a cada 2016 blocos para manter o ritmo."
    ),
  },
  {
    id: "genesis",
    text: l(
      "The genesis block, mined on 3 January 2009, carries a newspaper headline about bank bailouts.",
      "O bloco génese, minerado a 3 de janeiro de 2009, traz o título de um jornal sobre o resgate dos bancos."
    ),
  },
  {
    id: "halving",
    text: l(
      "Every 210,000 blocks, roughly four years, the reward for mining a block halves.",
      "A cada 210 000 blocos, cerca de quatro anos, a recompensa por minerar um bloco cai para metade."
    ),
  },
  {
    id: "lightning",
    text: l(
      "Lightning payments settle in seconds and can cost less than a single satoshi in fees.",
      "Os pagamentos Lightning ficam concluídos em segundos e podem custar menos de um satoshi em comissões."
    ),
  },
  {
    id: "keys",
    text: l(
      "Not your keys, not your coins: whoever holds the private keys controls the bitcoin.",
      "Sem as suas chaves, as moedas não são suas: quem tem as chaves privadas controla os bitcoin."
    ),
  },
  {
    id: "whitepaper",
    source: "https://bitcoin.org/bitcoin.pdf",
    text: l(
      "The Bitcoin whitepaper is nine pages long and was published on 31 October 2008.",
      "O whitepaper da Bitcoin tem nove páginas e foi publicado a 31 de outubro de 2008."
    ),
  },
  {
    id: "nodes",
    text: l(
      "Anyone can run a full node and check every rule of the network for themselves, on a laptop.",
      "Qualquer pessoa pode correr um nó completo e verificar todas as regras da rede, num portátil."
    ),
  },
  {
    id: "words",
    text: l(
      "A wallet's 12 or 24 recovery words can restore it on any compatible app, anywhere in the world.",
      "As 12 ou 24 palavras de recuperação de uma carteira restauram-na em qualquer app compatível, em qualquer lugar do mundo."
    ),
  },
  {
    id: "madeira",
    text: l(
      "Madeira's first Bitcoin conference, Bitcoin Atlantis, took place in Funchal in 2024.",
      "A primeira conferência Bitcoin da Madeira, a Bitcoin Atlantis, decorreu no Funchal em 2024."
    ),
  },
];

export interface TalkFixture {
  cover?: Photo;
  date: string;
  description: Localized;
  id: string;
  language: ContentLanguage;
  learnings: readonly Localized[];
  speaker?: string;
  title: string;
}

const SLIDES = "https://github.com/freemadeira";
const monthsAgo = (months: number) => at(-months * 30, 19);

export const talkFixtures: readonly TalkFixture[] = [
  {
    cover: photos.arieiroClouds,
    date: monthsAgo(1),
    description: l(
      "Why self-custody matters, and how to start without losing your coins.",
      "Porque é que a autocustódia importa, e como começar sem perder as moedas."
    ),
    id: "self-custody",
    language: "pt",
    learnings: [
      l(
        "What a seed phrase is and where to keep it",
        "O que é uma seed phrase e onde guardá-la"
      ),
      l(
        "Hot wallets versus hardware wallets",
        "Carteiras quentes e carteiras de hardware"
      ),
      l(
        "How to test a backup before you need it",
        "Como testar uma cópia antes de precisar dela"
      ),
      l("Inheritance in three steps", "Herança em três passos"),
    ],
    speaker: "André Loja",
    title: "Autocustódia sem medo",
  },
  {
    cover: photos.pontaSaoLourenco,
    date: monthsAgo(2),
    description: l(
      "A merchant's view: six months of taking Lightning at a café in the old town.",
      "A visão de um comerciante: seis meses a aceitar Lightning num café da Zona Velha."
    ),
    id: "merchant-story",
    language: "en",
    learnings: [
      l(
        "What customers ask the first time",
        "O que os clientes perguntam da primeira vez"
      ),
      l(
        "Pricing in euros, settling in sats",
        "Preços em euros, pagamentos em sats"
      ),
      l("Accounting and the tax office", "Contabilidade e as Finanças"),
    ],
    title: "Six months of sats at the till",
  },
  {
    cover: photos.arieiroSunrise,
    date: monthsAgo(3),
    description: l(
      "How Lightning channels work, drawn on a whiteboard.",
      "Como funcionam os canais Lightning, desenhados num quadro."
    ),
    id: "lightning-101",
    language: "en",
    learnings: [
      l("Channels, capacity and liquidity", "Canais, capacidade e liquidez"),
      l(
        "Why payments are instant",
        "Porque é que os pagamentos são instantâneos"
      ),
      l(
        "Custodial versus self-custodial wallets",
        "Carteiras custodiais e não custodiais"
      ),
    ],
    speaker: "Guest speaker",
    title: "Lightning on a whiteboard",
  },
  {
    date: monthsAgo(4),
    description: l(
      "What Nostr is, and why FREE Madeira's app uses it for accounts and messages.",
      "O que é o Nostr, e porque é que a app da FREE Madeira o usa para contas e mensagens."
    ),
    id: "nostr",
    language: "pt",
    learnings: [
      l("Keys as identity", "Chaves como identidade"),
      l(
        "Relays, and why there's no company in the middle",
        "Relays, e porque não há uma empresa no meio"
      ),
      l("Zaps: tips in sats", "Zaps: gorjetas em sats"),
    ],
    title: "Nostr: a rede social sem dono",
  },
  {
    cover: photos.caboGirao,
    date: monthsAgo(5),
    description: l(
      "Mining explained with dice, and what it means for the island's energy.",
      "A mineração explicada com dados, e o que significa para a energia da ilha."
    ),
    id: "mining",
    language: "pt",
    learnings: [
      l("Proof of work in one minute", "Prova de trabalho num minuto"),
      l(
        "Why miners chase cheap energy",
        "Porque é que os mineiros procuram energia barata"
      ),
      l(
        "Curtailed renewables on islands",
        "Renováveis desperdiçadas nas ilhas"
      ),
    ],
    title: "Mineração e energia nas ilhas",
  },
  {
    date: monthsAgo(6),
    description: l(
      "A history of money from shells to sats, in forty minutes.",
      "Uma história do dinheiro, das conchas aos sats, em quarenta minutos."
    ),
    id: "money-history",
    language: "en",
    learnings: [
      l("What makes money money", "O que faz do dinheiro dinheiro"),
      l(
        "Gold, paper and the end of Bretton Woods",
        "Ouro, papel e o fim de Bretton Woods"
      ),
      l("Where bitcoin fits", "Onde entra a bitcoin"),
    ],
    title: "From shells to sats",
  },
  {
    cover: photos.diving,
    date: monthsAgo(7),
    description: l(
      "Privacy habits for everyday bitcoin use.",
      "Hábitos de privacidade para o uso diário de bitcoin."
    ),
    id: "privacy",
    language: "en",
    learnings: [
      l(
        "Address reuse and why to avoid it",
        "Reutilização de endereços e porque evitá-la"
      ),
      l("Coin control, simply", "Controlo de moedas, de forma simples"),
      l("Lightning's privacy", "A privacidade da Lightning"),
    ],
    title: "Everyday privacy",
  },
  {
    date: monthsAgo(8),
    description: l(
      "Running a node at home on a small computer, step by step.",
      "Correr um nó em casa num pequeno computador, passo a passo."
    ),
    id: "node",
    language: "pt",
    learnings: [
      l("What a node checks", "O que um nó verifica"),
      l("Hardware for under 200 euros", "Hardware por menos de 200 euros"),
      l("Connecting your wallet to it", "Ligar a sua carteira ao nó"),
    ],
    title: "O seu próprio nó",
  },
];

export const SLIDES_URL = SLIDES;

export interface ResourceFixture {
  description: Localized;
  durationMinutes: number;
  id: string;
  language: ContentLanguage;
  level: ResourceLevel;
  source: string;
  title: string;
  type: ResourceType;
  url: string;
}

export const resourceFixtures: readonly ResourceFixture[] = [
  {
    description: l(
      "Satoshi Nakamoto's nine-page paper that started it all.",
      "O artigo de nove páginas de Satoshi Nakamoto que deu início a tudo."
    ),
    durationMinutes: 30,
    id: "whitepaper",
    language: "en",
    level: "intermediate",
    source: "bitcoin.org",
    title: "Bitcoin: A Peer-to-Peer Electronic Cash System",
    type: "presentation",
    url: "https://bitcoin.org/bitcoin.pdf",
  },
  {
    description: l(
      "The merchant guide: how a business in Madeira starts taking bitcoin.",
      "O guia para comerciantes: como um negócio na Madeira começa a aceitar bitcoin."
    ),
    durationMinutes: 20,
    id: "apoio",
    language: "pt",
    level: "beginner",
    source: "apoio.freemadeira.org",
    title: "Aceitar bitcoin no seu negócio",
    type: "course",
    url: "https://apoio.freemadeira.org",
  },
  {
    description: l(
      "Eight short chapters, from what money is to your first Lightning payment.",
      "Oito capítulos curtos, do que é o dinheiro ao primeiro pagamento Lightning."
    ),
    durationMinutes: 90,
    id: "diploma",
    language: "pt",
    level: "beginner",
    source: "freemadeira.org",
    title: "Diploma Bitcoin",
    type: "course",
    url: "https://freemadeira.org",
  },
  {
    description: l(
      "The same eight chapters, in English.",
      "Os mesmos oito capítulos, em inglês."
    ),
    durationMinutes: 90,
    id: "diploma-en",
    language: "en",
    level: "beginner",
    source: "freemadeira.org",
    title: "Bitcoin Diploma",
    type: "course",
    url: "https://freemadeira.org/en",
  },
  {
    description: l(
      "The slides from the self-custody talk, with a printable backup checklist.",
      "Os slides da conversa sobre autocustódia, com uma lista de verificação para imprimir."
    ),
    durationMinutes: 15,
    id: "custody-slides",
    language: "pt",
    level: "beginner",
    source: "GitHub",
    title: "Autocustódia: slides e checklist",
    type: "presentation",
    url: SLIDES,
  },
  {
    description: l(
      "A free, open book on how bitcoin works under the hood.",
      "Um livro livre e aberto sobre como a bitcoin funciona por dentro."
    ),
    durationMinutes: 600,
    id: "mastering",
    language: "en",
    level: "intermediate",
    source: "GitHub",
    title: "Mastering Bitcoin",
    type: "course",
    url: "https://github.com/bitcoinbook/bitcoinbook",
  },
  {
    description: l(
      "Transactions, keys and scripts, explained with diagrams.",
      "Transações, chaves e scripts, explicados com diagramas."
    ),
    durationMinutes: 120,
    id: "learnmeabitcoin",
    language: "en",
    level: "intermediate",
    source: "learnmeabitcoin.com",
    title: "Learn Me a Bitcoin",
    type: "course",
    url: "https://learnmeabitcoin.com",
  },
  {
    description: l(
      "Twenty minutes on Lightning wallets, invoices and channels.",
      "Vinte minutos sobre carteiras, faturas e canais Lightning."
    ),
    durationMinutes: 20,
    id: "lightning-slides",
    language: "en",
    level: "beginner",
    source: "GitHub",
    title: "Lightning in 20 minutes",
    type: "presentation",
    url: SLIDES,
  },
  {
    description: l(
      "Words you'll hear at a meetup, from sats to UTXO.",
      "Palavras que vai ouvir num meetup, de sats a UTXO."
    ),
    durationMinutes: 10,
    id: "glossary",
    language: "pt",
    level: "beginner",
    source: "apoio.freemadeira.org",
    title: "Glossário Bitcoin",
    type: "presentation",
    url: "https://apoio.freemadeira.org",
  },
  {
    description: l(
      "How designers make bitcoin apps people can use.",
      "Como os designers criam apps de bitcoin que as pessoas conseguem usar."
    ),
    durationMinutes: 45,
    id: "design-guide",
    language: "en",
    level: "intermediate",
    source: "bitcoin.design",
    title: "Bitcoin Design Guide",
    type: "course",
    url: "https://bitcoin.design/guide",
  },
];

export interface HomegrownFixture {
  color: string;
  description: Localized;
  id: string;
  name: string;
  url: string;
}

/** Allied projects from Madeira. Names and links get confirmed in freehub. */
export const homegrownFixtures: readonly HomegrownFixture[] = [
  {
    color: "#ffcb05",
    description: l(
      "Madeira's Bitcoin conference, back in 2028.",
      "A conferência Bitcoin da Madeira, de volta em 2028."
    ),
    id: "atlantis",
    name: "Bitcoin Atlantis",
    url: "https://bitcoinatlantis.com",
  },
  {
    color: "#7ad9a1",
    description: l(
      "The guide for businesses that want to take bitcoin.",
      "O guia para negócios que querem aceitar bitcoin."
    ),
    id: "apoio",
    name: "Apoio FREE Madeira",
    url: "https://apoio.freemadeira.org",
  },
  {
    color: "#ff9567",
    description: l(
      "A coworking space in Funchal, home of the monthly meetup.",
      "Um espaço de cowork no Funchal, casa do meetup mensal."
    ),
    id: "cowork",
    name: "Cowork Funchal",
    url: "https://freemadeira.org",
  },
  {
    color: "#8ab4ff",
    description: l(
      "Bitcoin books, published in Portuguese.",
      "Livros sobre bitcoin, publicados em português."
    ),
    id: "monstera",
    name: "Monstera Media",
    url: "https://freemadeira.org",
  },
];
