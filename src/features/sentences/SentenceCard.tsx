import type { Card } from '../../content';
import { Picture } from '../../components/Picture';
import { getWord } from '../../state/library';
import type { Lang } from '../../content/types';

interface Props {
  card: Card;
  lang: Lang;
  onClick?: () => void;
  className?: string;
  /** Hide the words (empty slot). */
  hideText?: boolean;
  testId?: string;
  ariaLabel?: string;
}

/** A picture card coloured by word type (people yellow, actions green, …). */
export function SentenceCard({
  card,
  lang,
  onClick,
  className = '',
  hideText,
  testId,
  ariaLabel,
}: Props) {
  const type = getWord(card.picture)?.type ?? 'thing';
  const content = (
    <>
      <span className="pic">
        <Picture wordId={card.picture} drawingOnly={className.includes('slot')} />
      </span>
      <span className="label" lang={lang} aria-hidden={hideText}>
        {hideText ? ' ' : card.text}
      </span>
    </>
  );
  const cls = `card t-${type} ${className}`;
  if (!onClick) {
    return (
      <div className={cls} data-testid={testId}>
        {content}
      </div>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      data-testid={testId}
      aria-label={ariaLabel ?? card.text}
    >
      {content}
    </button>
  );
}
