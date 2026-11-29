import { useState } from 'react';
import { Link } from 'react-router';
import Alert from './Alert';

function moveItem(list, fromIndex, toIndex) {
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

const LessonOrderList = ({
  cursoId,
  cursoEstado,
  lecciones,
  reordering,
  error,
  onReorder,
  onDeleteLesson,
}) => {
  const [dragIndex, setDragIndex] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const commitOrder = (nextList) => {
    const ids = nextList.map((leccion) => Number(leccion.id));
    onReorder(ids);
  };

  const handleMove = (index, delta) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= lecciones.length || reordering) {
      return;
    }
    commitOrder(moveItem(lecciones, index, targetIndex));
  };

  const handleDrop = (targetIndex) => {
    if (dragIndex === null || dragIndex === targetIndex || reordering) {
      setDragIndex(null);
      return;
    }
    const nextList = moveItem(lecciones, dragIndex, targetIndex);
    setDragIndex(null);
    commitOrder(nextList);
  };

  const handleConfirmDelete = async (leccionId) => {
    setDeletingId(leccionId);
    try {
      await onDeleteLesson(leccionId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const isArchived = cursoEstado === 'archivado';

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Lecciones ({lecciones.length})</h2>
          <p className="text-xs text-slate-500">
            Arrastra o usa las flechas para cambiar el orden del temario.
          </p>
        </div>

        {isArchived ? (
          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-500">
            Archivado (sin nuevas lecciones)
          </span>
        ) : (
          <Link
            to={`/instructor/cursos/${cursoId}/lecciones/nueva`}
            className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            + Agregar lección
          </Link>
        )}
      </div>

      <div className="mt-4 space-y-3">
        <Alert>{error}</Alert>

        {lecciones.length === 0 ? (
          <Alert type="info">
            Este curso aún no tiene lecciones. Agrega al menos una antes de publicarlo.
          </Alert>
        ) : (
          <ol className="space-y-2.5">
            {lecciones.map((leccion, index) => {
              const isConfirming = confirmDeleteId === leccion.id;
              const isDeleting = deletingId === leccion.id;

              return (
                <li
                  key={leccion.id}
                  draggable={!reordering}
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => handleDrop(index)}
                  onDragEnd={() => setDragIndex(null)}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-3 transition ${
                    dragIndex === index
                      ? 'border-indigo-400 bg-indigo-50/50 opacity-75'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="cursor-grab text-slate-400 select-none"
                      title="Arrastrar para reordenar"
                    >
                      &#9776;
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {leccion.orden}. {leccion.titulo}
                      </p>
                      <p className="text-xs text-slate-500">
                        {leccion.tipo === 'cuestionario'
                          ? `Cuestionario · ${(leccion.preguntas ?? []).length} preg. · mín. ${leccion.notaMinima ?? 60}`
                          : 'Contenido'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleMove(index, -1)}
                      disabled={index === 0 || reordering || isDeleting}
                      aria-label={`Subir ${leccion.titulo}`}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      &uarr;
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(index, 1)}
                      disabled={index === lecciones.length - 1 || reordering || isDeleting}
                      aria-label={`Bajar ${leccion.titulo}`}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      &darr;
                    </button>
                    <Link
                      to={`/instructor/cursos/${cursoId}/lecciones/${leccion.id}`}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50"
                    >
                      Editar
                    </Link>

                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleConfirmDelete(leccion.id)}
                          className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-600"
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={reordering || isDeleting}
                        onClick={() => setConfirmDeleteId(leccion.id)}
                        className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {reordering && (
          <p className="text-xs font-medium text-indigo-600">Guardando nuevo orden…</p>
        )}
      </div>
    </section>
  );
};

export default LessonOrderList;
