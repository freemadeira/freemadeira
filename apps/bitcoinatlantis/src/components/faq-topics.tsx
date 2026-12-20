import { Disclosure } from "./disclosure";

export interface FaqTopicItem {
  id: string;
  questions: { answer: string; question: string }[];
  topic: string;
}

interface FaqTopicsProps {
  topics: FaqTopicItem[];
}

/** Questions open one by one; answers are trusted HTML from src/data/faqs.ts. */
export function FaqTopics({ topics }: FaqTopicsProps) {
  return topics.map(({ id, questions, topic }) => (
    <div key={id} id={id} className="mt-16 sm:mt-24">
      {/* Tailwind 3's divide-y and space-y styled the later sibling, so each
          line sat above its row, after the gap; v4's style the earlier one. */}
      <div className="max-w-3xl">
        <h2 className="text-h2">{topic}</h2>
        <div className="[&>*+*]:border-line mt-8 [&>*+*]:mt-2 [&>*+*]:border-t">
          {questions.map(({ answer, question }) => (
            <Disclosure
              key={question}
              keepMounted
              className="pb-6"
              panelClassName="pr-12"
              summary={
                <span className="text-lg leading-7 font-medium tracking-[-0.01em]">
                  {question}
                </span>
              }
            >
              <div
                className="prose-links text-subtle [&_a]:text-fg text-base leading-7 [&_a]:font-medium"
                // Written by us in src/data/faqs.ts.
                // oxlint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: answer }}
              />
            </Disclosure>
          ))}
        </div>
      </div>
    </div>
  ));
}
