import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@freemadeira/ui/components/combobox";
import { useId, useState } from "react";

import {
  recapClips,
  recapDays,
  recapSpeakers,
  recapStages,
} from "@/data/recap-clips";

import { Disclosure } from "./disclosure";

interface RecapClipsProps {
  /** BCP 47 tag, for joining speaker names ("A, B, and C" / "A, B e C"). */
  lang: string;
  labels: {
    all: string;
    day: string;
    noMatches: string;
    speaker: string;
    stage: string;
  };
}

interface FilterProps {
  all: string;
  items: string[];
  label: string;
  noMatches: string;
  onChange: (value: string) => void;
  value: string;
}

function Filter({
  all,
  items,
  label,
  noMatches,
  onChange,
  value,
}: FilterProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-subtle block text-sm leading-7">
        {label}
      </label>
      <Combobox
        items={[all, ...items]}
        value={value}
        onValueChange={(next) => onChange(next ?? all)}
      >
        <ComboboxInput
          id={id}
          // Typing replaces the current choice instead of adding to it.
          onClick={(event) => event.currentTarget.select()}
          triggerLabel={label}
          className="rounded-input bg-surface mt-1 h-auto w-full shadow-none [&_input]:h-11 [&_input]:pl-3.5 sm:[&_input]:text-sm"
        />
        <ComboboxContent>
          <ComboboxEmpty>{noMatches}</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

/** The 2024 talks, filterable by speaker, stage and day. */
export function RecapClips({ labels, lang }: RecapClipsProps) {
  const [speaker, setSpeaker] = useState(labels.all);
  const [stage, setStage] = useState(labels.all);
  const [day, setDay] = useState(labels.all);

  const clips = recapClips.filter(
    (clip) =>
      (stage === labels.all || clip.stage === stage) &&
      (day === labels.all || clip.day === day) &&
      (speaker === labels.all || clip.speakers.includes(speaker))
  );

  const speakerList = new Intl.ListFormat(lang, { type: "conjunction" });

  return (
    <div className="mx-auto flex max-w-7xl flex-col px-4 pb-24 sm:px-6 lg:px-8">
      <div className="mb-6 grid w-full max-w-4xl gap-4 sm:mb-12 sm:grid-cols-3">
        <Filter
          all={labels.all}
          items={recapSpeakers}
          label={labels.speaker}
          noMatches={labels.noMatches}
          onChange={setSpeaker}
          value={speaker}
        />
        <Filter
          all={labels.all}
          items={recapStages}
          label={labels.stage}
          noMatches={labels.noMatches}
          onChange={setStage}
          value={stage}
        />
        <Filter
          all={labels.all}
          items={recapDays}
          label={labels.day}
          noMatches={labels.noMatches}
          onChange={setDay}
          value={day}
        />
      </div>
      {clips.length > 0 ? (
        // Tailwind 3's divide-y: the line above each row, after its margin.
        <div className="[&>*+*]:border-line w-full max-w-4xl [&>*+*]:border-t">
          {clips.map((clip) => (
            <div key={clip.youtube} className="pb-5">
              <Disclosure
                iconClassName="ml-12 h-auto"
                panelClassName="pt-6"
                triggerClassName="items-center"
                summary={
                  <span className="flex grow flex-col">
                    <span className="text-lg leading-7 font-medium tracking-[-0.01em]">
                      {clip.title}
                    </span>
                    <span className="flex flex-col sm:w-full sm:flex-row sm:justify-between">
                      <span className="text-subtle text-base leading-7">
                        {speakerList.format(clip.speakers)}
                      </span>
                      <span className="text-subtle text-base leading-7 sm:ml-6">
                        {clip.stage}
                      </span>
                    </span>
                  </span>
                }
              >
                <div className="rounded-card bg-night relative aspect-video overflow-hidden">
                  {/* YouTube's player needs scripts and its own origin, which a sandbox cannot give together. */}
                  {/* oxlint-disable-next-line react/iframe-missing-sandbox */}
                  <iframe
                    src={`https://www.youtube.com/embed/${clip.youtube}`}
                    title={clip.title}
                    allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute top-0 left-0 h-full w-full"
                  />
                </div>
              </Disclosure>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 w-full max-w-4xl">
          <p className="text-base leading-7 font-medium">{labels.noMatches}</p>
        </div>
      )}
    </div>
  );
}
