'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import spritesheetMeta from './assets/animations-spritesheet.json';
import spritesheetImage from './assets/animations-spritesheet.png';

type SpriteState = 'default' | 'nod' | 'fail' | 'success';

type SpriteFrame = {
  frame: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
};

type SpriteSheetMeta = {
  meta: {
    size: {
      w: number;
      h: number;
    };
  };
  frames: Record<string, SpriteFrame>;
};

type SpriteImageSource = {
  src: string;
};

export type KitsuneProps = {
  state: SpriteState;
  size?: number;
  fps?: number;
  loop?: boolean;
  className?: string;
  ariaLabel?: string;
  onComplete?: () => void;
};

const FRAME_NAME_REGEX = /_(\d+)\./;

function getStateFrames(
  state: SpriteState,
  framesMap: Record<string, SpriteFrame>,
): SpriteFrame[] {
  return Object.entries(framesMap)
    .filter(([name]) => name.startsWith(`${state}_`))
    .sort((a, b) => {
      const aNum = Number(a[0].match(FRAME_NAME_REGEX)?.[1] ?? 0);
      const bNum = Number(b[0].match(FRAME_NAME_REGEX)?.[1] ?? 0);
      return aNum - bNum;
    })
    .map(([, frame]) => frame);
}

export function Kitsune({
  state,
  size = 192,
  fps = 12,
  loop = true,
  className,
  ariaLabel = 'Kitsune character animation',
  onComplete,
}: KitsuneProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const hasCompletedRef = useRef(false);

  const meta = spritesheetMeta as SpriteSheetMeta;

  const frames = useMemo(
    () => getStateFrames(state, meta.frames),
    [meta.frames, state],
  );

  useEffect(() => {
    setFrameIndex(0);
    hasCompletedRef.current = false;
  }, [state]);

  useEffect(() => {
    if (frames.length === 0) {
      return;
    }

    if (frames.length === 1) {
      if (!loop && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onComplete?.();
      }
      return;
    }

    if (!loop && frameIndex >= frames.length - 1) {
      if (!hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onComplete?.();
      }
      return;
    }

    const intervalMs = Math.max(1, Math.floor(1000 / Math.max(1, fps)));

    const timer = window.setTimeout(() => {
      setFrameIndex((current) => {
        const next = current + 1;

        if (loop) {
          return next >= frames.length ? 0 : next;
        }

        return Math.min(next, frames.length - 1);
      });
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [fps, frameIndex, frames.length, loop, onComplete]);

  const currentFrame = frames[frameIndex] ?? frames[0];

  if (!currentFrame) {
    return null;
  }

  const scale = size / currentFrame.frame.w;
  const spriteImage = spritesheetImage as string | SpriteImageSource;
  const spriteImageUrl =
    typeof spriteImage === 'string' ? spriteImage : spriteImage.src;

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={className}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundImage: `url(${spriteImageUrl})`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: `${-currentFrame.frame.x * scale}px ${-currentFrame.frame.y * scale}px`,
        backgroundSize: `${meta.meta.size.w * scale}px ${meta.meta.size.h * scale}px`,
        imageRendering: 'auto',
      }}
    />
  );
}

export type { SpriteState };
