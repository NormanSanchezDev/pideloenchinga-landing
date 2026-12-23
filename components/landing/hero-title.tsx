import type { CSSProperties } from "react";

const sparkCount = 10;

type Phase = "ask" | "wonder" | "reveal";

function Words({ words, phase }: { words: string[]; phase: Phase }) {
  const offsets = words.map((_, index) => words.slice(0, index).join("").length);

  return words.map((word, wordIndex) => (
    <span key={`${word}-${wordIndex}`}>
      {wordIndex > 0 && " "}
      <span className="hero-word" data-phase={phase}>
        {Array.from(word).map((letter, index) => (
          <span key={index} className="hero-letter" style={{ "--i": offsets[wordIndex] + index } as CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
    </span>
  ));
}

function Burst() {
  return (
    <span className="hero-burst">
      {Array.from({ length: sparkCount }, (_, index) => (
        <i key={index} style={{ "--angle": `${(360 / sparkCount) * index}deg` } as CSSProperties} />
      ))}
    </span>
  );
}

/**
 * Hero headline that drops in letter by letter: the question first, then the brand after a spark burst.
 *
 * The animation is CSS only, so it runs once per page load and the text keeps its final layout.
 */
export function HeroTitle({ heading, accent }: { heading: string; accent: string }) {
  const [opening, ...question] = heading.split(" ");

  return (
    <h1 id="hero-title" className="hero-title" aria-label={`${heading} ${accent}`}>
      <span className="hero-line" aria-hidden="true">
        <Words words={[opening]} phase="ask" />{" "}
        <Words words={question} phase="wonder" />
      </span>
      <span className="hero-line hero-brand accent" aria-hidden="true">
        <Burst />
        <Words words={accent.split(" ")} phase="reveal" />
      </span>
    </h1>
  );
}
