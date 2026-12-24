import { useEffect, useRef } from 'react';
import { useData } from '@/state/store';
import { drawFrame } from './frames';

/** A small picture of a postcard frame. */
export function FrameArt({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useData((d) => d.settings.theme);
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    const css = getComputedStyle(document.documentElement);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.scale(0.18, 0.18);
    c.fillStyle = css.getPropertyValue('--soft');
    c.fillRect(0, 0, 1080, 1920);
    drawFrame(c, id, (n) => css.getPropertyValue(n).trim());
  }, [id, theme]);
  return <canvas ref={ref} width={194} height={346} className="h-28 w-auto rounded-[6px]" />;
}
