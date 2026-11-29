import { useState } from 'react';
import { Link } from 'react-router';
import Alert from './Alert';
import Button from './Button';
import { getApiError } from '../utils/apiError';
import { parseVideoUrl } from '../utils/video';

const LessonContent = ({ cursoId, leccion, progreso, prevLesson, nextLesson, onComplete }) => {
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const video = parseVideoUrl(leccion.videoUrl);
  const isCompleted = Boolean(progreso?.completada);
  const hasMaterial = Boolean(leccion.contenido || video);

  const handleComplete = async () => {
    setActionError('');
    setSubmitting(true);

    try {
      await onComplete();
    } catch (error) {
      setActionError(getApiError(error, 'No se pudo marcar la lección como completada.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
            Lección {leccion.orden} · Contenido
          </p>
          <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{leccion.titulo}</h1>
        </div>
        {isCompleted && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            Completada
          </span>
        )}
      </div>

      <div className="mt-5 space-y-5">
        <Alert>{actionError}</Alert>

        {!hasMaterial && (
          <Alert type="info">Esta lección todavía no tiene contenido o video cargado.</Alert>
        )}

        {video?.embedUrl && (
          <div>
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
              <iframe
                src={video.embedUrl}
                title={leccion.titulo}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
            <a
              href={video.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs font-semibold text-indigo-600 hover:underline"
            >
              Abrir video en una nueva pestaña &rarr;
            </a>
          </div>
        )}

        {video && !video.embedUrl && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">Video de la lección</p>
            <a
              href={video.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Ver video &rarr;
            </a>
          </div>
        )}

        {leccion.contenido && (
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed whitespace-pre-line text-slate-700 sm:p-5 sm:text-base">
            {leccion.contenido}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        {prevLesson ? (
          <Link
            to={`/cursos/${cursoId}/lecciones/${prevLesson.id}`}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            &larr; Anterior
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {!isCompleted ? (
            <Button
              type="button"
              onClick={handleComplete}
              disabled={submitting}
              className="sm:w-auto sm:px-5"
            >
              {submitting ? 'Guardando…' : 'Marcar como completada'}
            </Button>
          ) : (
            <span className="inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
              Lección completada
            </span>
          )}

          {nextLesson && nextLesson.desbloqueada && (
            <Link
              to={`/cursos/${cursoId}/lecciones/${nextLesson.id}`}
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Siguiente lección &rarr;
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default LessonContent;
