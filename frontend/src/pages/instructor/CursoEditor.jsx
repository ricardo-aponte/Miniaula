import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Alert from '../../components/Alert';
import Button from '../../components/Button';
import CategoryCombobox from '../../components/CategoryCombobox';
import CursoEstadoBadge from '../../components/CursoEstadoBadge';
import FormInput from '../../components/FormInput';
import LessonOrderList from '../../components/LessonOrderList';
import Navbar from '../../components/Navbar';
import useFetch from '../../hooks/useFetch';
import {
  actualizarCurso,
  cambiarEstadoCurso,
  crearCurso,
  obtenerCursoInstructor,
  reordenarLecciones,
} from '../../services/InstructorCursoService';
import { eliminarLeccion } from '../../services/LeccionService';
import { getApiError } from '../../utils/apiError';

const cursoSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(3, 'El título debe tener al menos 3 caracteres.')
    .max(200, 'El título no puede superar 200 caracteres.'),
  categoria: z
    .string()
    .trim()
    .min(2, 'La categoría debe tener al menos 2 caracteres.')
    .max(100, 'La categoría no puede superar 100 caracteres.'),
  nivel: z.enum(['principiante', 'intermedio', 'avanzado'], {
    message: 'Selecciona un nivel válido.',
  }),
  descripcion: z
    .string()
    .trim()
    .min(10, 'La descripción debe tener al menos 10 caracteres.')
    .max(5000, 'La descripción no puede superar 5000 caracteres.'),
});

const CATEGORIAS_SUGERIDAS = ['Programación', 'Bases de Datos', 'Diseño', 'Idiomas', 'Marketing'];

const CursoEditor = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [apiError, setApiError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [estadoLoading, setEstadoLoading] = useState(false);
  const [reorderState, setReorderState] = useState({ loading: false, error: '' });

  const fetchCurso = useCallback(
    () => (isEditing ? obtenerCursoInstructor(id) : Promise.resolve(null)),
    [isEditing, id],
  );
  const { data: curso, loading, error, refetch } = useFetch(fetchCurso, [isEditing, id]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(cursoSchema),
    defaultValues: {
      titulo: '',
      categoria: '',
      nivel: 'principiante',
      descripcion: '',
    },
    values: curso
      ? {
          titulo: curso.titulo ?? '',
          categoria: curso.categoria ?? '',
          nivel: curso.nivel ?? 'principiante',
          descripcion: curso.descripcion ?? '',
        }
      : undefined,
  });

  const categoriaValue = useWatch({ control, name: 'categoria' });

  const onSubmit = async (values) => {
    setApiError('');
    setFeedback('');

    try {
      if (isEditing) {
        await actualizarCurso(id, values);
        setFeedback('Cambios guardados correctamente.');
        refetch();
      } else {
        const creado = await crearCurso(values);
        navigate(`/instructor/cursos/${creado.id}/editar`, { replace: true });
      }
    } catch (err) {
      setApiError(getApiError(err, 'No se pudo guardar el curso.'));
    }
  };

  const handleChangeEstado = async (nextEstado) => {
    setApiError('');
    setFeedback('');
    setEstadoLoading(true);

    try {
      await cambiarEstadoCurso(id, nextEstado);
      setFeedback(`El curso cambió a estado "${nextEstado}".`);
      refetch();
    } catch (err) {
      setApiError(getApiError(err, 'No se pudo cambiar el estado del curso.'));
    } finally {
      setEstadoLoading(false);
    }
  };

  const handleReorder = async (ordenIds) => {
    setReorderState({ loading: true, error: '' });
    try {
      await reordenarLecciones(id, ordenIds);
      setReorderState({ loading: false, error: '' });
      refetch();
    } catch (err) {
      setReorderState({
        loading: false,
        error: getApiError(err, 'No se pudo actualizar el orden de las lecciones.'),
      });
    }
  };

  const handleDeleteLesson = async (leccionId) => {
    setReorderState((current) => ({ ...current, error: '' }));
    try {
      await eliminarLeccion(leccionId);
      refetch();
    } catch (err) {
      setReorderState((current) => ({
        ...current,
        error: getApiError(err, 'No se pudo eliminar la lección.'),
      }));
    }
  };

  const lecciones = curso?.lecciones ?? [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className={`mx-auto px-4 py-8 ${isEditing ? 'max-w-6xl' : 'max-w-3xl'}`}>
        <Link
          to="/instructor/cursos"
          className="text-sm font-semibold text-indigo-700 hover:underline"
        >
          &larr; Volver a mis cursos
        </Link>

        {isEditing && loading && <p className="mt-6 text-sm text-slate-500">Cargando curso…</p>}

        {isEditing && error && (
          <div className="mt-6">
            <Alert>{getApiError(error, 'No se pudo cargar el curso.')}</Alert>
          </div>
        )}

        {(!isEditing || (!loading && !error && curso)) && (
          <>
            <header className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  {isEditing ? curso.titulo : 'Crear nuevo curso'}
                </h1>
                <CursoEstadoBadge estado={isEditing ? curso.estado : 'borrador'} />
              </div>

              {isEditing && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/instructor/cursos/${id}/panel`}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    Ver panel
                  </Link>
                  {curso.estado !== 'publicado' && (
                    <button
                      type="button"
                      disabled={estadoLoading}
                      onClick={() => handleChangeEstado('publicado')}
                      className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Publicar
                    </button>
                  )}
                  {curso.estado !== 'archivado' && (
                    <button
                      type="button"
                      disabled={estadoLoading}
                      onClick={() => handleChangeEstado('archivado')}
                      className="cursor-pointer rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                    >
                      Archivar
                    </button>
                  )}
                </div>
              )}
            </header>

            <div className="mt-6">
              <Alert>{apiError}</Alert>
              <Alert type="success">{feedback}</Alert>
            </div>

            <div className={`mt-4 grid gap-6 ${isEditing ? 'lg:grid-cols-2' : ''}`}>
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <h2 className="mb-4 text-lg font-bold text-slate-900">Información del curso</h2>

                <FormInput
                  label="Título"
                  id="cursoTitulo"
                  placeholder="Ej. Node.js desde cero"
                  error={errors.titulo?.message}
                  {...register('titulo')}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <CategoryCombobox
                    id="cursoCategoria"
                    label="Categoría"
                    placeholder="Ej. Programación"
                    options={CATEGORIAS_SUGERIDAS}
                    value={categoriaValue}
                    error={errors.categoria?.message}
                    onSelect={(option) =>
                      setValue('categoria', option, { shouldValidate: true, shouldDirty: true })
                    }
                    inputProps={register('categoria')}
                  />

                  <div className="mb-4">
                    <label
                      htmlFor="cursoNivel"
                      className="mb-1.5 block text-sm font-medium text-slate-800"
                    >
                      Nivel
                    </label>
                    <select
                      id="cursoNivel"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:ring-4 focus:outline-none ${
                        errors.nivel
                          ? 'border-red-500 focus:ring-red-500/15'
                          : 'border-slate-300 hover:border-slate-400 focus:border-indigo-500 focus:ring-indigo-500/15'
                      }`}
                      {...register('nivel')}
                    >
                      <option value="principiante">Principiante</option>
                      <option value="intermedio">Intermedio</option>
                      <option value="avanzado">Avanzado</option>
                    </select>
                    {errors.nivel && (
                      <p className="mt-1.5 text-xs font-medium text-red-600">
                        {errors.nivel.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mb-5">
                  <label
                    htmlFor="cursoDescripcion"
                    className="mb-1.5 block text-sm font-medium text-slate-800"
                  >
                    Descripción
                  </label>
                  <textarea
                    id="cursoDescripcion"
                    rows={5}
                    placeholder="Describe qué aprenderán los estudiantes en este curso…"
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:ring-4 focus:outline-none ${
                      errors.descripcion
                        ? 'border-red-500 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15'
                        : 'border-slate-300 hover:border-slate-400 focus:border-indigo-500 focus:ring-indigo-500/15'
                    }`}
                    {...register('descripcion')}
                  />
                  {errors.descripcion && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.descripcion.message}
                    </p>
                  )}
                </div>

                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? 'Guardando…'
                    : isEditing
                      ? 'Guardar cambios'
                      : 'Crear curso en borrador'}
                </Button>
              </form>

              {isEditing && (
                <LessonOrderList
                  cursoId={id}
                  cursoEstado={curso.estado}
                  lecciones={lecciones}
                  reordering={reorderState.loading}
                  error={reorderState.error}
                  onReorder={handleReorder}
                  onDeleteLesson={handleDeleteLesson}
                />
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default CursoEditor;
