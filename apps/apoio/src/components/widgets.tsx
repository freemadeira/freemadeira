import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

// One of the guide's rare surfaces: a tool to try, wider than the text until
// the table of contents takes the right-hand column, from lg up.
const widget =
  "relative left-1/2 my-14 w-[min(56rem,calc(100vw-2.5rem))] -translate-x-1/2 rounded-card bg-surface-2 p-6 text-base leading-relaxed sm:w-[min(56rem,calc(100vw-4rem))] sm:p-10 lg:left-0 lg:w-full lg:translate-x-0 print:hidden";
const caption = "mb-5 text-h3 text-pretty";
// An answer fades and rises in as it appears; under reduced motion it only fades.
const answer =
  "my-4 rounded-input bg-sun-soft px-4 py-3 transition-[opacity,translate,filter] duration-300 ease-brand starting:opacity-0 motion-safe:starting:translate-y-3 motion-safe:starting:blur-xs";
const linkBtn = "link-brand px-1 py-2 font-medium text-fg";
// A pill's outline, as the outline button draws it.
const ring =
  "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--fg)_18%,transparent)]";
const hover = "hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]";
// Buttons at the end of a sequence stay focusable and say they're unavailable
// (aria-disabled), so keyboard focus never drops back to the page.
const press =
  "transition-[background-color,box-shadow,color,scale] duration-180 ease-brand not-aria-disabled:active:scale-[0.98] aria-disabled:cursor-default aria-disabled:opacity-40";
const choice = (on: boolean) =>
  `h-11 rounded-full px-5 font-medium ${press} ${on ? "bg-fg text-page" : `${ring} not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]`}`;
// A full-width choice: too wide to shrink on press, so it only changes colour.
const option = `rounded-full px-5 py-3 text-left font-medium transition-colors duration-180 ${ring} ${hover}`;
// A bar's track, on the widget's surface.
const track =
  "block h-3 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--fg)_9%,transparent)]";

/* ------------------------------------------------------------ inflation */
export function Inflation() {
  const [years, setYears] = useState(10);
  const value = 100 / 1.02 ** years;
  return (
    <figure className={widget}>
      <figcaption className={caption}>
        O que valem 100&nbsp;€ de hoje, daqui a quanto tempo?
      </figcaption>
      <label className="block">
        <span>
          Daqui a <strong>{years}</strong> {years === 1 ? "ano" : "anos"}
        </span>
        <input
          className="apoio-range mt-3 mb-4 block w-full"
          style={{ "--fill": years / 30 } as CSSProperties}
          type="range"
          min={0}
          max={30}
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
        />
      </label>
      <div className={track} aria-hidden="true">
        <div
          className="bg-sun block h-full origin-left rounded-full transition-transform duration-150 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${value / 100})` }}
        />
      </div>
      <p className="mt-5 mb-3 text-lg font-semibold">
        100&nbsp;€ de hoje comprarão o que ≈&nbsp;{Math.round(value)}&nbsp;€ de
        hoje compram.
      </p>
      <p className="text-subtle text-[15px]">
        Simulação simples, à meta oficial de 2% de inflação ao ano do Banco
        Central Europeu. Não é uma previsão.
      </p>
    </figure>
  );
}

/* ------------------------------------------------------------- timeline */
const ROWS = [
  {
    id: "cartao",
    name: "Cartão",
    tag: "comissão para ti",
    text: "O dinheiro fica a caminho. Os prazos variam com o banco e o contrato.",
    when: "1 a 3 dias úteis",
    width: 100,
  },
  {
    id: "euros",
    name: "Bitcoin → euros (Swiss Bitcoin Pay)",
    tag: "comissão de 1,5%",
    text: "O valor em euros fica fixado no momento da venda e entra na tua conta por transferência SEPA.",
    when: "tipicamente no dia útil seguinte",
    width: 52,
  },
  {
    id: "ln",
    name: "Bitcoin (Lightning)",
    tag: "taxa de rede paga por quem envia",
    text: "Já está na tua carteira antes de o cliente sair da loja.",
    when: "agora",
    width: 8,
  },
] as const;

/** Where each time falls along the bars, in percent of their length. */
const AXIS = [
  { at: 0, label: "agora" },
  { at: 26, label: "fim do dia" },
  { at: 52, label: "1 dia útil" },
  { at: 100, label: "2–3 dias úteis" },
] as const;

function tickAlign(at: number) {
  if (at === 0) {
    return "";
  }
  return at === 100 ? "-translate-x-full" : "-translate-x-1/2";
}

export function Timeline() {
  const [open, setOpen] = useState<string>("ln");
  return (
    <figure className={widget}>
      <figcaption className={caption}>
        Quando chega o dinheiro? Toca numa linha.
      </figcaption>
      {ROWS.map((r) => (
        <button
          key={r.id}
          type="button"
          className={`rounded-input my-1.5 grid w-full gap-1.5 px-[13px] py-3 text-left transition-[background-color,box-shadow] duration-180 ${open === r.id ? "bg-surface shadow-[inset_0_0_0_1.5px_var(--fg)]" : "hover:bg-surface"}`}
          onClick={() => setOpen(r.id)}
          aria-pressed={open === r.id}
        >
          <span className="font-semibold">{r.name}</span>
          <span className={track}>
            <span
              className="bg-sun block h-full rounded-full"
              style={{ width: `${r.width}%` }}
            />
          </span>
          <span className="text-subtle text-[15px]">{r.when}</span>
        </button>
      ))}
      {/* Inset like the bars inside the rows (border and padding), with each
          label where its time falls on them. */}
      <div
        className="text-subtle relative mx-[13px] mt-2 h-4 text-xs"
        aria-hidden="true"
      >
        {AXIS.map((tick) => (
          <span
            key={tick.label}
            className={`absolute top-0 whitespace-nowrap ${tickAlign(tick.at)}`}
            style={{ left: `${tick.at}%` }}
          >
            {tick.label}
          </span>
        ))}
      </div>
      <div aria-live="polite">
        {ROWS.filter((r) => r.id === open).map((r) => (
          <p key={r.id} className="mt-3">
            <strong>{r.tag}.</strong> {r.text}
          </p>
        ))}
      </div>
    </figure>
  );
}

/* -------------------------------------------------------------- chooser */
const QUESTIONS = [
  {
    q: "Preciso de euros na conta para pagar fornecedores e salários?",
    yes: "Caminho A. Não compliques: recebes euros na conta.",
  },
  {
    q: "Tenho empregados a receber pagamentos por mim?",
    yes: "Escolhe uma solução com modo de caixa: o caminho A, ou a Blink ou a Wallet of Satoshi, que têm ponto de venda próprio.",
  },
  {
    q: "Quero começar a guardar uma parte a longo prazo?",
    yes: "Aí faz sentido o caminho C — mas só para a poupança, não para o balcão.",
  },
];

export function Chooser() {
  const [answers, setAnswers] = useState<(boolean | null)[]>([
    null,
    null,
    null,
  ]);
  const first = useRef<HTMLButtonElement>(null);
  const set = (i: number, v: boolean) =>
    setAnswers((a) => a.map((x, j) => (j === i ? v : x)));
  const done = answers.every((a) => a !== null);
  const anyYes = answers.some((a) => a === true);
  return (
    <figure className={widget}>
      <figcaption className={caption}>
        Três perguntas que te ajudam a decidir
      </figcaption>
      {QUESTIONS.map((item, i) => (
        <fieldset key={item.q} className="mt-5">
          <legend>{item.q}</legend>
          <div className="mt-3 mb-2 flex flex-wrap gap-2">
            <button
              type="button"
              ref={i === 0 ? first : undefined}
              className={choice(answers[i] === true)}
              onClick={() => set(i, true)}
              aria-pressed={answers[i] === true}
            >
              Sim
            </button>
            <button
              type="button"
              className={choice(answers[i] === false)}
              onClick={() => set(i, false)}
              aria-pressed={answers[i] === false}
            >
              Não
            </button>
          </div>
          <div aria-live="polite">
            {answers[i] === true && <p className={answer}>{item.yes}</p>}
          </div>
        </fieldset>
      ))}
      <div aria-live="polite">
        {done && !anyYes && (
          <p className={answer}>
            Se nenhuma se aplica, começa pelo caminho A, o mais fácil, ou
            experimenta o B, que é simples e bom para experimentar.
          </p>
        )}
        {done && (
          <p className="text-subtle text-[15px]">
            Muitos acabam por usar dois ao mesmo tempo: A ou B para o balcão, C
            para o que guardam.
          </p>
        )}
      </div>
      {answers.some((a) => a !== null) && (
        <button
          type="button"
          className={linkBtn}
          onClick={() => {
            setAnswers([null, null, null]);
            // This button goes away; carry focus back to the first question.
            first.current?.focus();
          }}
        >
          Recomeçar
        </button>
      )}
    </figure>
  );
}

/* ----------------------------------------------------------------- taps */
const TAPS = [
  { d: "No telemóvel do negócio.", t: "Abre a carteira" },
  { d: "E escreve o valor em euros.", t: "Toca em «Receber»" },
  { d: "O cliente lê com o telemóvel.", t: "Mostra o código" },
  {
    d: "O ecrã avisa-te. Está pago. Só depois entregas o produto.",
    t: "Confirmação",
  },
];

function stepStyle(index: number, current: number) {
  if (index === current) {
    // The last step turns sun when reached: its outline is ink, in both modes.
    return index === TAPS.length - 1
      ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
      : "shadow-[inset_0_0_0_1.5px_var(--fg)]";
  }
  return index < current ? "opacity-90" : "opacity-60";
}

export function Taps() {
  const [step, setStep] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  const last = TAPS.length - 1;
  const current = TAPS[step];
  return (
    <figure className={widget}>
      <figcaption className={caption}>
        Quatro toques no ecrã. Experimenta, passo a passo.
      </figcaption>
      <ol className="my-4 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
        {TAPS.map((s, i) => (
          <li
            key={s.t}
            aria-current={i === step ? "step" : undefined}
            className={`rounded-input flex flex-col gap-1.5 p-4 text-[15px] leading-snug transition-[background-color,box-shadow,opacity] duration-180 ${i === last && step === last ? "bg-sun text-ink" : "bg-surface"} ${stepStyle(i, step)}`}
          >
            <span className="bg-fg text-page in-[.bg-sun]:bg-ink in-[.bg-sun]:text-sun mb-1 inline-grid size-7 place-items-center rounded-full text-[13px] font-semibold">
              {i + 1}
            </span>
            <strong>{s.t}</strong>
            <span>{s.d}</span>
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="sr-only">
        {current &&
          `Passo ${step + 1} de ${TAPS.length}: ${current.t}. ${current.d}`}
      </p>
      <div className="my-2 flex flex-wrap gap-2">
        <button
          type="button"
          className={choice(false)}
          aria-disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          Anterior
        </button>
        <button
          type="button"
          ref={next}
          className={choice(true)}
          aria-disabled={step === last}
          onClick={() => setStep((s) => Math.min(last, s + 1))}
        >
          Seguinte
        </button>
        {step > 0 && (
          <button
            type="button"
            className={linkBtn}
            onClick={() => {
              setStep(0);
              // This button goes away; carry focus to the next step's button.
              next.current?.focus();
            }}
          >
            Recomeçar
          </button>
        )}
      </div>
      <div aria-live="polite">
        {step === last && (
          <p className={answer}>
            A regra de ouro: confirma sempre no teu telemóvel, nunca no do
            cliente. Se não viste entrar na tua carteira, ainda não recebeste.
          </p>
        )}
      </div>
    </figure>
  );
}

/* --------------------------------------------------------------- triage */
interface Node {
  q?: string;
  options?: { label: string; to: string }[];
  end?: string;
}

const TRIAGE: Record<string, Node> = {
  e1: {
    end: "O pagamento não saiu. Que tente outra vez. Algumas carteiras ficam uns segundos em «A enviar…»: espera mais um pouco antes de concluir.",
  },
  e3a: { end: "O pagamento nunca chegou a sair. O dinheiro continua com ele." },
  e3b: {
    end: "Guarda o identificador e verifica a tua ligação à internet. Se estiver tudo bem do teu lado, pede ao cliente uma cópia da fatura ou do comprovativo e envia-a para a FREE até ao fim do dia. Nós falamos diretamente com o prestador do serviço; a Swiss Bitcoin Pay já devolveu dinheiro a comerciantes em situações assim.",
  },
  ok: {
    end: "Está pago. Confirma sempre no teu ecrã e só depois entrega o produto.",
  },
  s1: {
    options: [
      { label: "Vejo «Pago» ou «Enviado»", to: "s2" },
      { label: "Não vejo nada, ou diz «A enviar…»", to: "e1" },
    ],
    q: "1 · Pede para veres o ecrã do cliente. O que vês?",
  },
  s2: {
    options: [
      { label: "Começa por ln", to: "s2ln" },
      { label: "Começa por bc1, 1 ou 3", to: "s4" },
    ],
    q: "2 · Vê como começa o código do pagamento.",
  },
  s2ln: {
    options: [
      { label: "Já aparece no meu ecrã", to: "ok" },
      { label: "Continua sem aparecer, e ele garante que enviou", to: "s3" },
    ],
    q: "Foi Lightning. Provavelmente o pedido expirou: faz um novo. Se não chegou, o dinheiro volta sozinho à carteira dele. E agora?",
  },
  s3: {
    options: [
      { label: "Não existe nenhum", to: "e3a" },
      { label: "Existe", to: "e3b" },
    ],
    q: "3 · Pede o identificador da transação. Existe?",
  },
  s4: {
    end: "4 · Foi on-chain, é só esperar: 10 a 15 minutos, às vezes mais. É normal e não significa que se tenha perdido. Combina com o cliente: ou espera contigo, ou trocam contactos e resolvem quando entrar.",
  },
};

export function Triage() {
  const [path, setPath] = useState<string[]>(["s1"]);
  const node: Node = TRIAGE[path.at(-1) ?? "s1"] ?? { end: "" };
  // Each answer replaces the buttons, so focus moves to what comes next and a
  // screen reader reads it out.
  const step = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (refocus.current) {
      refocus.current = false;
      step.current?.focus();
    }
  });
  const go = (next: (current: string[]) => string[]) => {
    refocus.current = true;
    setPath(next);
  };
  return (
    <figure className={widget}>
      <figcaption className={caption}>
        O cliente diz «já paguei» e não vês nada? Segue as perguntas.
      </figcaption>
      <div className="outline-none" ref={step} tabIndex={-1}>
        {node.q && <p className="my-3 text-lg font-semibold">{node.q}</p>}
        {node.end && (
          <p className={answer} key={path.at(-1)}>
            {node.end}
          </p>
        )}
      </div>
      {node.options && (
        <div className="my-2 flex flex-col gap-2">
          {node.options.map((o) => (
            <button
              key={o.to}
              type="button"
              className={option}
              onClick={() => go((p) => [...p, o.to])}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <div className="my-2 flex flex-wrap gap-2">
        {path.length > 1 && (
          <button
            type="button"
            className={linkBtn}
            onClick={() => go((p) => p.slice(0, -1))}
          >
            ← Voltar
          </button>
        )}
        {path.length > 1 && (
          <button
            type="button"
            className={linkBtn}
            onClick={() => go(() => ["s1"])}
          >
            Recomeçar
          </button>
        )}
      </div>
    </figure>
  );
}
