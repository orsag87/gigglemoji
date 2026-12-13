import { memo, useMemo } from 'react';
import { toSvg } from '../model/render';
import type { EmojiModel } from '../model/types';

/** Renders an emoji model as crisp inline SVG. */
export const EmojiView = memo(function EmojiView({ model, className, label }: { model: EmojiModel; className?: string; label?: string }) {
  const json = JSON.stringify(model);
  const svg = useMemo(() => toSvg(JSON.parse(json) as EmojiModel), [json]);
  return (
    <div
      className={`emoji-view ${className ?? ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
});
