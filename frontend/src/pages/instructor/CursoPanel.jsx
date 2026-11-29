import { useCallback } from 'react';
import { Link, useParams } from 'react-router';
import Alert from '../../components/Alert';
import CursoEstadoBadge from '../../components/CursoEstadoBadge';
import Navbar from '../../components/Navbar';
import useFetch from '../../hooks/useFetch';
import { obtenerResumenCurso } from '../../services/InstructorCursoService';
import { getApiError } from '../../utils/apiError';

const MetricCard = ({ label, value, helper }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</p>
    <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{value}</p>
    {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
  </div>
);

const CursoPanel = () => {
  const { id } = useParams();
  const fetchResumen = useCallback(() => obtenerResumenCurso(id), [id]);
  const { data: resumen, loading, error } = useFetch(fetchResumen, [id]);

  const lecciones = resumen?.lecciones ?? [];
  const bottleneckId = resumen?.leccionDondeSeDetienen?.id ?? null;
  const maxEstudiantes = Math.max(resumen?.inscritos ?? 0, 1);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/instructor/cursos"
            className="text-sm font-semibold text-indigo-700 hover:underline"
          >
            &larr; Volver a mis cursos
          </Link>
          <Link
            to={`/instructor/cursos/${id}/editar`}
            className="text-sm font-semibold text-slate-600 hover:text-indigo-700"
          >
            Editar curso
          </Link>
        </div>

        {loading && <p className="mt-6 text-sm text-slate-500">Cargando panel del curso…</p>}

        {error && (
          <div className="mt-6">
            <Alert>{getApiError(error, 'No se pudo cargar el resumen del curso.')}</Alert>
          </div>
        )}

        {!loading && !error && resumen && (
          <div className="mt-5 space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
                  Panel del curso · Resumen
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    {resumen.curso.titulo}
                  </h1>
                  <CursoEstadoBadge estado={resumen.curso.estado} />
                </div>
              </div>
              <Link
                to={`/instructor/cursos/${id}/editar`}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
              >
                Gestionar lecciones
              </Link>
            </header>

            <section
              aria-label="Métricas principales"
              className="grid grid-cols-2 gap-4 lg:grid-cols-4"
            >
              <MetricCard label="Inscritos" value={resumen.inscritos} />
              <MetricCard label="Progreso promedio" value={`${resumen.progresoPromedio}%`} />
              <MetricCard
                label="Nota promedio"
                value={resumen.notaPromedio !== null ? resumen.notaPromedio : '—'}
                helper={resumen.notaPromedio === null ? 'Sin intentos aún' : 'Sobre 100'}
              />
              <MetricCard label="Completaron" value={resumen.completaron ?? 0} />
            </section>

            {resumen.inscritos === 0 && (
              <Alert type="info">
                Todavía no hay estudiantes inscritos en este curso. Cuando se inscriban y avancen,
                verás aquí el detalle por lección.
              </Alert>
            )}

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Estudiantes que llegaron a cada lección
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Comparativa de alcance, completados y dónde se detienen tus estudiantes.
                </p>
              </div>

              {lecciones.length === 0 ? (
                <div className="mt-4">
                  <Alert type="info">Este curso aún no tiene lecciones configuradas.</Alert>
                </div>
              ) : (
                <ul className="mt-5 space-y-4">
                  {lecciones.map((leccion) => {
                    const llegaron =
                      leccion.estudiantesLlegaron ??
                      leccion.estudiantesCompletaron + leccion.estudiantesDetenidos;
                    const widthPercent =
                      resumen.inscritos === 0 ? 0 : Math.round((llegaron / maxEstudiantes) * 100);
                    const isBottleneck =
                      bottleneckId !== null && Number(leccion.id) === Number(bottleneckId);

                    return (
                      <li key={leccion.id} className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`truncate ${
                                isBottleneck
                                  ? 'font-bold text-indigo-900'
                                  : 'font-medium text-slate-800'
                              }`}
                            >
                              {leccion.orden}. {leccion.titulo}
                            </span>
                            {isBottleneck && (
                              <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                Mayor detención
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-slate-600">
                            {llegaron} {llegaron === 1 ? 'llegó' : 'llegaron'} ·{' '}
                            {leccion.estudiantesCompletaron} completaron
                          </span>
                        </div>

                        <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isBottleneck ? 'bg-indigo-600' : 'bg-slate-400'
                            }`}
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {resumen.leccionDondeSeDetienen && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
                >
                  <p className="font-bold">Punto donde más estudiantes se detienen</p>
                  <p className="mt-1">
                    <strong>
                      {resumen.leccionDondeSeDetienen.estudiantes}{' '}
                      {resumen.leccionDondeSeDetienen.estudiantes === 1
                        ? 'estudiante se detiene'
                        : 'estudiantes se detienen'}
                    </strong>{' '}
                    en{' '}
                    <strong>
                      {resumen.leccionDondeSeDetienen.orden}.{' '}
                      {resumen.leccionDondeSeDetienen.titulo}
                    </strong>
                    .
                  </p>
                </div>
              )}

              {resumen.inscritos > 0 && !resumen.leccionDondeSeDetienen && lecciones.length > 0 && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900"
                >
                  Todos los estudiantes inscritos completaron el 100% de las lecciones del curso.
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default CursoPanel;
