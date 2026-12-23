import Coin from "@/assets/illustrations/coin.svg";
import FingerTouch from "@/assets/illustrations/finger-touch.svg";
import HandCoin from "@/assets/illustrations/hand-coin.svg";
import HighFive from "@/assets/illustrations/high-five.svg";
import Madeira from "@/assets/illustrations/madeira.svg";
import NamasteB from "@/assets/illustrations/namaste-b.svg";
import NostrMobile from "@/assets/illustrations/nostr-mobile.svg";
import OrangeFile from "@/assets/illustrations/orange-file.svg";
import Planet from "@/assets/illustrations/planet.svg";
import PortalHands from "@/assets/illustrations/portal-hands.svg";
import TelegramLady from "@/assets/illustrations/telegram-lady.svg";

const illustrations = {
  coin: Coin,
  "finger-touch": FingerTouch,
  "hand-coin": HandCoin,
  "high-five": HighFive,
  madeira: Madeira,
  "namaste-b": NamasteB,
  "nostr-mobile": NostrMobile,
  "orange-file": OrangeFile,
  planet: Planet,
  "portal-hands": PortalHands,
  "telegram-lady": TelegramLady,
};

/** The illustration in each page's door, by page slug. */
const bySlug: Record<string, keyof typeof illustrations> = {
  "bem-vindo": "high-five",
  "dar-a-conhecer-o-negocio": "madeira",
  "escolher-a-solucao": "portal-hands",
  faq: "telegram-lady",
  "faturacao-e-impostos": "orange-file",
  glossario: "orange-file",
  "lightning-e-on-chain": "planet",
  "o-que-fazer-com-os-bitcoins": "coin",
  "pagamento-nao-chegou": "telegram-lady",
  "porque-aceitar": "coin",
  "praticar-e-glossario": "namaste-b",
  "quem-guarda-as-chaves": "hand-coin",
  "receber-um-pagamento": "finger-touch",
  "wallet-of-satoshi-antiga": "nostr-mobile",
};

export function illustrationName(slug: string) {
  return bySlug[slug] ?? "coin";
}

export function illustrationFor(slug: string) {
  return illustrations[illustrationName(slug)];
}
