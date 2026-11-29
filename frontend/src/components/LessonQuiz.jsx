import { useState } from 'react';
import { Link } from 'react-router';
import Alert from './Alert';
import Button from './Button';
import { getApiError } from '../utils/apiError';

const LessonQuiz = ({
  cursoId,
  leccion,
  progreso,
  cuestionario,
  prevLesson,
  nextLesson,
  onSubmitAttempt,
}) => {
  const preguntas = leccion.preguntas ?? [];
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [resultado, setResultado] = useState(null);

  const intentosUsados = resultado ? resultado.intento : (cuestionario?.intentos ?? 0);
  const intentosRestantes = resultado
    ? resultado.intentosRestantes
    : (cuestionario?.intentosRestantes ?? 3);
  const mejorNota = resultado ? resultado.mejorNota : cuestionario?.mejorNota;
  const notaMinima = resultado ? resultado.notaMinima : (cuestionario?.notaMinima ?? 60);
  const quizCompletado = resultado ? resultado.completada : Boolean(progreso?.completada);
  const nextUnlocked = Boolean(nextLesson && (nextLesson.desbloqueada || resultado?.completada));
  const intentoActual = intentosRestantes > 0 ? Math.min(intentosUsados + 1, 3) : intentosUsados;
  const attemptsExhausted = intentosRestantes <= 0;

  const handleSelectOption = (preguntaId, opcionIndex) => {
    setAnswers((current) => ({ ...current, [preguntaId]: opcionIndex }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (preguntas.length === 0) {
      return;
    }

    const faltantes = preguntas.some((pregunta) => answers[pregunta.id] === undefined);
    if (faltantes) {
      setSubmitError('Debes responder todas las preguntas antes de enviar tu intento.');
      return;
    }

    const payload = preguntas.map((pregunta) => ({
      preguntaId: Number(pregunta.id),
      opcion: Number(answers[pregunta.id]),
    }));

    setSubmitting(true);
    try {
      const response = await onSubmitAttempt(payload);
      setResultado(response.resultado);
    } catch (error) {
      setSubmitError(getApiError(error, 'No se pudo enviar el cuestionario.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitError('');
    setResultado(null);
  };

  const currentScoreApproved = resultado
    ? Number(resultado.nota) >= Number(resultado.notaMinima)
    : false;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="border-b border-slate-100 pb-4">
        <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
          Lección {leccion.orden} · Cuestionario
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{leccion.titulo}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Intento {intentoActual} de 3 · {preguntas.length}{' '}
          {preguntas.length === 1 ? 'pregunta' : 'preguntas'} · Nota mínima: {notaMinima}
        </p>
      </div>

      {preguntas.length === 0 ? (
        <div className="mt-5">
          <Alert type="info">Este cuestionario todavía no tiene preguntas disponibles.</Alert>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Alert>{submitError}</Alert>

            {attemptsExhausted && !resultado && (
              <Alert type="info">
                Ya utilizaste los 3 intentos permitidos para este cuestionario.
              </Alert>
            )}

            {preguntas.map((pregunta, index) => (
              <fieldset
                key={pregunta.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <legend className="px-1 text-sm font-semibold text-slate-900">
                  {index + 1}. {pregunta.enunciado}
                </legend>
                <div className="mt-3 space-y-2">
                  {(pregunta.opciones ?? []).map((opcion, opcionIndex) => {
                    const checked = answers[pregunta.id] === opcionIndex;

                    return (
                      <label
                        key={`${pregunta.id}-${opcionIndex}`}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition ${
                          checked
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`pregunta-${pregunta.id}`}
                          value={opcionIndex}
                          checked={checked}
                          disabled={submitting || attemptsExhausted}
                          onChange={() => handleSelectOption(pregunta.id, opcionIndex)}
                          className="h-4 w-4 accent-indigo-600"
                        />
                        <span>{opcion}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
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

              <Button
                type="submit"
                disabled={submitting || attemptsExhausted}
                className="sm:w-auto sm:px-6"
              >
                {submitting ? 'Calificando…' : 'Enviar respuestas'}
              </Button>
            </div>
          </form>

          <aside className="h-fit rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-sm font-bold tracking-wide text-slate-700 uppercase">Resultado</h2>

            {resultado ? (
              <div className="mt-4 text-center">
                <p className="text-4xl font-extrabold text-slate-900">{resultado.nota} / 100</p>
                <span
                  className={`mt-3 inline-flex rounded-full px-3.5 py-1 text-xs font-semibold ${
                    currentScoreApproved
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {currentScoreApproved ? 'Aprobado' : 'Reprobado'}
                </span>

                <div className="mt-4 space-y-1 text-sm text-slate-600">
                  <p>Mejor nota: {mejorNota ?? resultado.nota}</p>
                  <p>
                    {intentosRestantes > 0
                      ? `Te ${intentosRestantes === 1 ? 'queda' : 'quedan'} ${intentosRestantes} ${
                          intentosRestantes === 1 ? 'intento' : 'intentos'
                        }`
                      : 'Sin intentos restantes'}
                  </p>
                </div>

                {!currentScoreApproved && intentosRestantes > 0 && (
                  <Button type="button" variant="secondary" onClick={handleRetry} className="mt-4">
                    Intentar de nuevo
                  </Button>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                {intentosUsados > 0 ? (
                  <>
                    <p>
                      Mejor nota guardada:{' '}
                      <strong className="text-slate-900">{mejorNota ?? 0} / 100</strong>
                    </p>
                    <p>
                      Estado:{' '}
                      <span
                        className={`font-semibold ${
                          quizCompletado ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {quizCompletado ? 'Aprobado' : 'Pendiente de aprobar'}
                      </span>
                    </p>
                    <p>
                      {intentosRestantes > 0
                        ? `Te ${intentosRestantes === 1 ? 'queda' : 'quedan'} ${intentosRestantes} ${
                            intentosRestantes === 1 ? 'intento' : 'intentos'
                          }.`
                        : 'Alcanzaste el límite de 3 intentos.'}
                    </p>
                  </>
                ) : (
                  <p>
                    Completa todas las preguntas y presiona <strong>Enviar respuestas</strong> para
                    obtener tu calificación.
                  </p>
                )}
              </div>
            )}

            {nextUnlocked && (
              <Link
                to={`/cursos/${cursoId}/lecciones/${nextLesson.id}`}
                className="mt-5 flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Siguiente lección &rarr;
              </Link>
            )}
          </aside>
        </div>
      )}
    </section>
  );
};

export default LessonQuiz;
