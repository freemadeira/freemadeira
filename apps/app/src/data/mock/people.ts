import { fakeNpub } from "@/data/mock/helpers";
import type { Profile } from "@/data/types";

/** Fictional people for listings, reviews and chats. Monograms, no faces. */
const person = (id: string, name: string, color: string): Profile => ({
  color,
  id,
  name,
  npub: fakeNpub(name),
});

export const people = {
  ana: person("ana", "Ana Freitas", "#c98746"),
  duarte: person("duarte", "Duarte Pestana", "#5b8a72"),
  ines: person("ines", "Inês Camacho", "#b45f6b"),
  joao: person("joao", "João Nóbrega", "#4f7cac"),
  marta: person("marta", "Marta Sousa", "#8a6bb4"),
  rui: person("rui", "Rui Gouveia", "#d39f64"),
  sofia: person("sofia", "Sofia Mendes", "#3f8f8f"),
  tiago: person("tiago", "Tiago Abreu", "#9c5a32"),
} as const;

/** Who you are once signed in on the fake signer, unless you create an account. */
export const mockMe: Profile = person("me", "Leonor Vieira", "#ffcb05");
