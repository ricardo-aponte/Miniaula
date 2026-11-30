import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import Alert from '../../components/Alert';
import BackButton from '../../components/BackButton';
import CursoEstadoBadge from '../../components/CursoEstadoBadge';
import Navbar from '../../components/Navbar';
import Pagination from '../../components/Pagination';
import useFetch from '../../hooks/useFetch';
import {
  cambiarEstadoCurso,
  eliminarCurso,
  listarCursosInstructor,
} from '../../services/InstructorCursoService';
import { getApiError } from '../../utils/apiError';

const LIMIT = 12;

function toPage(raw) {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : 1;
}

const InstructorCursos = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = toPage(searchParams.get('page'));
  const [actionState, setActionState] = useState({ busyId: null, error: '', success: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchCursos = useCallback(() => listarCursosInstructor({ page, limit: LIMIT }), [page]);
  const { data, loading, error, refetch } = useFetch(fetchCursos, [page]);

  const cursos = data?.cursos ?? [];
  const pagination = data?.pagination ?? null;
  const isEmpty = !loading && !error && cursos.length === 0;

  const handlePageChange = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const handleToggleEstado = async (curso, nextEstado) => {
    setActionState({ busyId: curso.id, error: '', success: '' });
    try {
      await cambiarEstadoCurso(curso.id, nextEstado);
      setActionState({
        busyId: null,
        error: '',
        success: `El curso "${curso.titulo}" pasó a ${nextEstado}.`,
      });
      refetch();
    } catch (err) {
      setActionState({
        busyId: null,
        error: getApiError(err, 'No se pudo cambiar el estado del curso.'),
        success: '',
      });
    }
  };

  const handleDelete = async (curso) => {
    setActionState({ busyId: curso.id, error: '', success: '' });
    try {
      await eliminarCurso(curso.id);
      setConfirmDeleteId(null);
      setActionState({
        busyId: null,
        error: '',
        success: `El curso "${curso.titulo}" fue eliminado.`,
      });
      refetch();
    } catch (err) {
      setConfirmDeleteId(null);
      setActionState({
        busyId: null,
        error: getApiError(err, 'No se pudo eliminar el curso.'),
        success: '',
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <BackButton fallback="/" className="mb-4" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Mis cursos</h1>
            <p className="mt-1 text-sm text-slate-600">
              Administra tus cursos, publica nuevos contenidos y organiza sus lecciones.
            </p>
          </div>
          <Link
            to="/instructor/cursos/nuevo"
            className="inline-flex rounded-xl bg-[#325827] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#325827]"
          >
            + Nuevo curso
          </Link>
        </div>

        <div className="mt-6">
          <Alert>{actionState.error}</Alert>
          <Alert type="success">{actionState.success}</Alert>
        </div>

        {loading && <p className="mt-6 text-sm text-slate-500">Cargando tus cursos…</p>}

        {error && (
          <div className="mt-6">
            <Alert>{getApiError(error, 'No se pudieron cargar tus cursos.')}</Alert>
          </div>
        )}

        {isEmpty && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-sm text-slate-600">Todavía no has creado ningún curso.</p>
            <Link
              to="/instructor/cursos/nuevo"
              className="mt-4 inline-flex rounded-xl bg-[#325827] px-4 py-2 text-sm font-semibold text-white hover:bg-[#325827]"
            >
              Crear mi primer curso
            </Link>
          </div>
        )}

        {!loading && !error && cursos.length > 0 && (
          <ul className="mt-6 space-y-4">
            {cursos.map((curso) => {
              const isBusy = actionState.busyId === curso.id;
              const isPublished = curso.estado === 'publicado';
              const isConfirming = confirmDeleteId === curso.id;

              return (
                <li
                  key={curso.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-bold text-slate-900">{curso.titulo}</h2>
                        <CursoEstadoBadge estado={curso.estado} />
                      </div>
                      <p className="mt-1 text-xs font-medium text-slate-500 capitalize">
                        {curso.categoria} · {curso.nivel}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                        {curso.descripcion}
                      </p>
                      <p className="mt-3 text-xs font-semibold text-slate-600">
                        {curso.lecciones} {curso.lecciones === 1 ? 'lección' : 'lecciones'} ·{' '}
                        {curso.inscritos} {curso.inscritos === 1 ? 'inscrito' : 'inscritos'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <Link
                        to={`/instructor/cursos/${curso.id}/panel`}
                        className="rounded-lg border border-[#325827] px-3.5 py-2 text-xs font-semibold text-[#325827] hover:bg-[#325827] hover:text-white"
                      >
                        Panel
                      </Link>

                      <Link
                        to={`/instructor/cursos/${curso.id}/editar`}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#325827] hover:text-[#325827]"
                      >
                        Editar
                      </Link>

                      {isPublished ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleEstado(curso, 'archivado')}
                          className="cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                        >
                          Archivar
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleEstado(curso, 'publicado')}
                          className="cursor-pointer rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Publicar
                        </button>
                      )}

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(curso)}
                            className="cursor-pointer rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(curso.id)}
                          className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {pagination && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            hasPrevPage={pagination.hasPrevPage}
            hasNextPage={pagination.hasNextPage}
            onChange={handlePageChange}
          />
        )}
      </main>
    </div>
  );
};

export default InstructorCursos;
