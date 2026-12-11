import React, { useState, useEffect } from 'react';
import { Maximize2, X } from 'lucide-react';

interface DiagramCardProps {
  id: string;
  width?: string;
  caption?: string;
}

export const DiagramCard: React.FC<DiagramCardProps> = ({ id, width, caption }) => {
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = `${import.meta.env.BASE_URL}figs/ch02/${id}.svg`;

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  // Map relative typst percentage widths to clean responsive max-widths
  const pct = width ? parseInt(width.replace('%', ''), 10) : 60;
  const maxWidthClass =
    pct <= 30
      ? 'max-w-[230px]'
      : pct <= 45
      ? 'max-w-[320px]'
      : pct <= 60
      ? 'max-w-[440px]'
      : 'max-w-[600px]';

  return (
    <>
      <figure className="my-4 flex flex-col items-center">
        <div
          className={`group relative w-full ${maxWidthClass} rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-100 p-3 shadow-xs transition hover:border-blue-300`}
        >
          {failed ? (
            <div className="py-8 text-center text-xs text-rose-600">
              Diagram unavailable: <code>{id}.svg</code>
            </div>
          ) : (
            <img
              src={src}
              alt={caption || id}
              onError={() => setFailed(true)}
              onClick={() => setZoomed(true)}
              className="mx-auto w-full h-auto cursor-zoom-in select-none"
            />
          )}
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label={`Enlarge diagram ${caption || id}`}
            className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-slate-900/75 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
          >
            <Maximize2 className="h-3 w-3" />
            Zoom
          </button>
        </div>
        {caption && (
          <figcaption className="mt-1.5 text-center text-xs text-slate-500 dark:text-slate-400 max-w-lg">
            {caption}
          </figcaption>
        )}
      </figure>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setZoomed(false)}
          role="dialog"
          aria-modal="true"
          aria-label={caption || id}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="absolute top-3 right-3 rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Close diagram preview"
            >
              <X className="h-4 w-4" />
            </button>
            <img src={src} alt={caption || id} className="mx-auto max-h-[75vh] w-auto" />
            {caption && (
              <p className="mt-3 text-center text-sm font-medium text-slate-700">{caption}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
};
