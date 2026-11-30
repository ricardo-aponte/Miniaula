import { Link, Navigate, useParams } from 'react-router';
import Alert from '../../components/Alert';
import BackButton from '../../components/BackButton';
import LessonContent from '../../components/LessonContent';
import LessonQuiz from '../../components/LessonQuiz';
import LessonSidebar from '../../components/LessonSidebar';
import Navbar from '../../components/Navbar';
import useProgreso from '../../hooks/useProgreso';
import { getApiError, getApiErrorCode } from '../../utils/apiError';

const LeccionVista = () => {
  const { id: cursoId, leccionId } = useParams();
  const {
    curso,
    porcentajeAvance,
    lecciones,
    completadasCount,
    recommendedLesson,
    activeLessonId,
    prevLesson,
    nextLesson,
    loadingCurso,
    errorCurso,
    lessonData,
    loadingLesson,
    errorLesson,
    marcarCompletada,
    enviarIntento,
  } = useProgreso(cursoId, leccionId);

  if (!loadingCurso && !errorCurso && !activeLessonId && recommendedLesson) {
    return <Navigate to={`/cursos/${cursoId}/lecciones/${recommendedLesson.id}`} replace />;
  }

  const courseErrorCode = getApiErrorCode(errorCurso);
  const lessonErrorCode = getApiErrorCode(errorLesson);
  const leccion = lessonData?.leccion ?? null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <BackButton fallback="/mis-cursos" />
          <div className="flex items-center gap-4">
            <Link
              to="/mis-cursos"
              className="text-sm font-medium text-slate-600 hover:text-[#325827]"
            >
              Mis cursos
            </Link>
            <Link
              to={`/cursos/${cursoId}`}
              className="text-sm font-medium text-slate-600 hover:text-[#325827]"
            >
              Ver detalle
            </Link>
          </div>
        </div>

        {loadingCurso && <p className="text-sm text-slate-500">Cargando progreso del curso…</p>}

        {errorCurso && (
          <div className="space-y-4">
            <Alert>{getApiError(errorCurso, 'No se pudo cargar el curso.')}</Alert>
            {courseErrorCode === 'NOT_ENROLLED' && (
              <Link
                to={`/cursos/${cursoId}`}
                className="inline-flex rounded-xl bg-[#325827] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#325827]"
              >
                Ir a inscribirme en el curso
              </Link>
            )}
          </div>
        )}

        {!loadingCurso && !errorCurso && lecciones.length === 0 && (
          <Alert type="info">Este curso todavía no tiene lecciones publicadas.</Alert>
        )}

        {!loadingCurso && !errorCurso && lecciones.length > 0 && (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <LessonSidebar
              cursoId={cursoId}
              cursoTitulo={curso?.titulo ?? 'Curso'}
              lecciones={lecciones}
              activeLessonId={activeLessonId}
              completadasCount={completadasCount}
              porcentajeAvance={porcentajeAvance}
            />

            <div className="min-w-0 flex-1">
              {loadingLesson && <p className="text-sm text-slate-500">Cargando lección…</p>}

              {errorLesson && (
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <Alert>{getApiError(errorLesson, 'No se pudo abrir la lección.')}</Alert>
                  {lessonErrorCode === 'LESSON_LOCKED' && recommendedLesson && (
                    <Link
                      to={`/cursos/${cursoId}/lecciones/${recommendedLesson.id}`}
                      className="inline-flex rounded-xl bg-[#325827] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#325827]"
                    >
                      Ir a la lección disponible
                    </Link>
                  )}
                </div>
              )}

              {!loadingLesson && !errorLesson && leccion && leccion.tipo === 'contenido' && (
                <LessonContent
                  key={leccion.id}
                  cursoId={cursoId}
                  leccion={leccion}
                  progreso={lessonData.progreso}
                  prevLesson={prevLesson}
                  nextLesson={nextLesson}
                  onComplete={marcarCompletada}
                />
              )}

              {!loadingLesson && !errorLesson && leccion && leccion.tipo === 'cuestionario' && (
                <LessonQuiz
                  key={leccion.id}
                  cursoId={cursoId}
                  leccion={leccion}
                  progreso={lessonData.progreso}
                  cuestionario={lessonData.cuestionario}
                  prevLesson={prevLesson}
                  nextLesson={nextLesson}
                  onSubmitAttempt={enviarIntento}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default LeccionVista;
