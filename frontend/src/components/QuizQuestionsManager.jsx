import { useState } from 'react';
import Alert from './Alert';
import QuestionForm from './QuestionForm';
import { actualizarPregunta, crearPregunta, eliminarPregunta } from '../services/PreguntaService';
import { getApiError } from '../utils/apiError';

const QuizQuestionsManager = ({ leccionId, preguntas, onChanged }) => {
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleCreate = async (payload) => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await crearPregunta(leccionId, payload);
      setCreating(false);
      setFeedback('Pregunta agregada correctamente.');
      onChanged();
    } catch (err) {
      setError(getApiError(err, 'No se pudo crear la pregunta.'));
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async (preguntaId, payload) => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await actualizarPregunta(preguntaId, payload);
      setEditingId(null);
      setFeedback('Pregunta actualizada correctamente.');
      onChanged();
    } catch (err) {
      setError(getApiError(err, 'No se pudo actualizar la pregunta.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (preguntaId) => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await eliminarPregunta(preguntaId);
      setConfirmDeleteId(null);
      setFeedback('Pregunta eliminada.');
      onChanged();
    } catch (err) {
      setConfirmDeleteId(null);
      setError(getApiError(err, 'No se pudo eliminar la pregunta.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Preguntas ({preguntas.length})</h2>
          <p className="text-xs text-slate-500">
            Administra las preguntas de opción múltiple de este cuestionario.
          </p>
        </div>

        {!creating && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setCreating(true);
              setError('');
              setFeedback('');
            }}
            className="cursor-pointer rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            + Nueva pregunta
          </button>
        )}
      </div>

      <div className="mt-4 space-y-4">
        <Alert>{error}</Alert>
        <Alert type="success">{feedback}</Alert>

        {creating && (
          <QuestionForm
            submitting={busy}
            onSubmit={handleCreate}
            onCancel={() => setCreating(false)}
          />
        )}

        {preguntas.length === 0 && !creating && (
          <Alert type="info">
            Este cuestionario aún no tiene preguntas. Agrega al menos una para que los estudiantes
            puedan rendirlo.
          </Alert>
        )}

        {preguntas.length > 0 && (
          <ol className="space-y-3">
            {preguntas.map((pregunta, index) => {
              const isEditing = editingId === pregunta.id;
              const isConfirming = confirmDeleteId === pregunta.id;

              if (isEditing) {
                return (
                  <li key={pregunta.id}>
                    <QuestionForm
                      initialData={pregunta}
                      submitting={busy}
                      onSubmit={(payload) => handleUpdate(pregunta.id, payload)}
                      onCancel={() => setEditingId(null)}
                    />
                  </li>
                );
              }

              return (
                <li
                  key={pregunta.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">
                      {index + 1}. {pregunta.enunciado}
                    </p>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setCreating(false);
                          setEditingId(pregunta.id);
                          setError('');
                          setFeedback('');
                        }}
                        className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50"
                      >
                        Editar
                      </button>

                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(pregunta.id)}
                            className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmDeleteId(pregunta.id)}
                          className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1.5">
                    {(pregunta.opciones ?? []).map((opcion, optIndex) => {
                      const isCorrect = Number(pregunta.indiceCorrecto) === optIndex;

                      return (
                        <li
                          key={`${pregunta.id}-${optIndex}`}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                            isCorrect
                              ? 'border-emerald-200 bg-emerald-50 font-semibold text-emerald-900'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <span>{opcion}</span>
                          {isCorrect && (
                            <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                              Correcta
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
};

export default QuizQuestionsManager;
