import type { Locale } from "@freemadeira/i18n";

/**
 * Town Square's disclaimer, kept apart from the UI strings so the team can
 * review and change it on its own. Placeholder wording until that review.
 */

export type DisclaimerPointIcon = "funds" | "meet" | "neighbours" | "report";

export interface DisclaimerCopy {
  intro: string;
  /** The short version, on the gate before the listings. */
  points: readonly { body: string; icon: DisclaimerPointIcon; title: string }[];
  /** The whole text, on the disclaimer's own screen. */
  sections: readonly { body: string; title: string }[];
  title: string;
}

export const DISCLAIMER: Record<Locale, DisclaimerCopy> = {
  en: {
    intro:
      "Town Square is a noticeboard where people in Madeira sell things to each other for bitcoin. FREE Madeira keeps the board tidy; it doesn't take part in the deals.",
    points: [
      {
        body: "Every deal is between you and the other person. FREE Madeira isn't a party to it.",
        icon: "neighbours",
        title: "Between neighbours",
      },
      {
        body: "Payments go straight from buyer to seller. We can't refund, reverse or guarantee anything.",
        icon: "funds",
        title: "We never hold your sats",
      },
      {
        body: "Pick a busy public place, check the item before you pay, and bring a friend if you like.",
        icon: "meet",
        title: "Meet in public",
      },
      {
        body: "Scams, prohibited items or abuse: report the listing and the team will look into it.",
        icon: "report",
        title: "Report what's wrong",
      },
    ],
    sections: [
      {
        body: "A place to offer things and services for sats to people who live in or visit Madeira. The FREE Madeira team checks each listing before it goes live, and it stays up for 14 days.",
        title: "What Town Square is",
      },
      {
        body: "FREE Madeira doesn't sell, buy, hold or deliver anything listed here, and never holds funds for either side. We don't check that items are genuine, safe or as described. Agree on the item, the price and the place before you meet.",
        title: "Your deals are your own",
      },
      {
        body: "Pay in person, once you've seen the item. Bitcoin payments can't be reversed, so never pay in advance to someone you haven't met.",
        title: "Paying",
      },
      {
        body: "Anything illegal in Portugal, weapons, medicines, animals and counterfeit goods. The team removes listings that break these rules and may block the account behind them.",
        title: "What can't be listed",
      },
      {
        body: "Listings and your profile are public on Nostr. Messages are private between you and the other person. Don't put your address or other personal details in a listing.",
        title: "Privacy",
      },
      {
        body: "If something goes wrong, report the listing from its page. For anything else, write to the team through freemadeira.org.",
        title: "When something goes wrong",
      },
    ],
    title: "Town Square rules",
  },
  pt: {
    intro:
      "A Praça é um quadro de anúncios onde quem vive na Madeira vende coisas a outras pessoas em bitcoin. A FREE Madeira mantém o quadro arrumado; não participa nos negócios.",
    points: [
      {
        body: "Cada negócio é entre si e a outra pessoa. A FREE Madeira não faz parte dele.",
        icon: "neighbours",
        title: "Entre vizinhos",
      },
      {
        body: "Os pagamentos vão diretamente do comprador para o vendedor. Não podemos reembolsar, reverter nem garantir nada.",
        icon: "funds",
        title: "Nunca guardamos os seus sats",
      },
      {
        body: "Escolha um local público e movimentado, veja o artigo antes de pagar e leve alguém consigo, se quiser.",
        icon: "meet",
        title: "Encontre-se em público",
      },
      {
        body: "Burlas, artigos proibidos ou abusos: denuncie o anúncio e a equipa vai analisar.",
        icon: "report",
        title: "Denuncie o que estiver mal",
      },
    ],
    sections: [
      {
        body: "Um lugar para oferecer coisas e serviços em sats a quem vive na Madeira ou a visita. A equipa da FREE Madeira verifica cada anúncio antes de ficar visível, e ele fica ativo durante 14 dias.",
        title: "O que é a Praça",
      },
      {
        body: "A FREE Madeira não vende, compra, guarda nem entrega nada do que aqui se anuncia, e nunca guarda fundos de nenhuma das partes. Não verificamos se os artigos são genuínos, seguros ou como descritos. Combine o artigo, o preço e o local antes do encontro.",
        title: "Os negócios são seus",
      },
      {
        body: "Pague pessoalmente, depois de ver o artigo. Os pagamentos em bitcoin não podem ser revertidos, por isso nunca pague adiantado a quem ainda não conheceu.",
        title: "Pagamentos",
      },
      {
        body: "Tudo o que seja ilegal em Portugal, armas, medicamentos, animais e contrafações. A equipa remove os anúncios que não cumpram estas regras e pode bloquear a conta responsável.",
        title: "O que não se pode anunciar",
      },
      {
        body: "Os anúncios e o seu perfil são públicos no Nostr. As mensagens são privadas entre si e a outra pessoa. Não ponha a sua morada nem outros dados pessoais num anúncio.",
        title: "Privacidade",
      },
      {
        body: "Se algo correr mal, denuncie o anúncio a partir da página dele. Para tudo o resto, escreva à equipa através de freemadeira.org.",
        title: "Quando algo corre mal",
      },
    ],
    title: "Regras da Praça",
  },
};
