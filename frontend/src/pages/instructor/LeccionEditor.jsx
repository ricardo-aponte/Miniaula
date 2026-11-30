import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Alert from '../../components/Alert';
import BackButton from '../../components/BackButton';
import Button from '../../components/Button';
import FormInput from '../../components/FormInput';
import Navbar from '../../components/Navbar';
import QuizQuestionsManager from '../../components/QuizQuestionsManager';
import useFetch from '../../hooks/useFetch';
import { obtenerCursoInstructor } from '../../services/InstructorCursoService';
import { actualizarLeccion, crearLeccion, eliminarLeccion } from '../../services/LeccionService';
import { getApiError } from '../../utils/apiError';

const leccionSchema = z
  .object({
    titulo: z
      .string()
      .trim()
      .min(3, 'El título debe tener al menos 3 caracteres.')
      .max(200, 'El título no puede superar 200 caracteres.'),
    tipo: z.enum(['contenido', 'cuestionario']),
    contenido: z.string().trim().max(20000, 'El contenido no puede superar 20000 caracteres.'),
    videoUrl: z.string().trim().max(500, 'El enlace no puede superar 500 caracteres.'),
    notaMinima: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (data.tipo === 'contenido') {
      if (!data.contenido && !data.videoUrl) {
        ctx.addIssue({
          code: 'custom',
          path: ['contenido'],
          message: 'Una lección de contenido requiere texto o un enlace de video.',
        });
      }

      if (data.videoUrl) {
        try {
          new URL(data.videoUrl);
        } catch {
          ctx.addIssue({
            code: 'custom',
            path: ['videoUrl'],
            message: 'El enlace del video no es una URL válida.',
          });
        }
      }
    } else {
      const nota = Number(data.notaMinima);
      if (data.notaMinima === '' || !Number.isInteger(nota) || nota < 0 || nota > 100) {
        ctx.addIssue({
          code: 'custom',
          path: ['notaMinima'],
          message: 'La nota mínima debe ser un entero entre 0 y 100.',
        });
      }
    }
  });

function buildPayload(values, isEditing) {
  if (values.tipo === 'cuestionario') {
    const base = {
      titulo: values.titulo,
      notaMinima: Number(values.notaMinima),
    };
    return isEditing ? base : { ...base, tipo: 'cuestionario' };
  }

  if (isEditing) {
    return {
      titulo: values.titulo,
      contenido: values.contenido || null,
      videoUrl: values.videoUrl || null,
    };
  }

  const createBody = {
    titulo: values.titulo,
    tipo: 'contenido',
  };
  if (values.contenido) {
    createBody.contenido = values.contenido;
  }
  if (values.videoUrl) {
    createBody.videoUrl = values.videoUrl;
  }
  return createBody;
}

const LeccionEditor = () => {
  const { cursoId, leccionId } = useParams();
  const isEditing = Boolean(leccionId);
  const navigate = useNavigate();

  const [apiError, setApiError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchCurso = useCallback(() => obtenerCursoInstructor(cursoId), [cursoId]);
  // `leccionId` forma parte de las dependencias porque las rutas "nueva" y "editar"
  // comparten este componente: sin él no se vuelve a pedir el curso tras crear la
  // lección y la nueva quedaría fuera de `curso.lecciones`.
  const { data: curso, loading, error, refetch } = useFetch(fetchCurso, [cursoId, leccionId]);

  const leccion = isEditing
    ? ((curso?.lecciones ?? []).find((item) => Number(item.id) === Number(leccionId)) ?? null)
    : null;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(leccionSchema),
    defaultValues: {
      titulo: '',
      tipo: 'contenido',
      contenido: '',
      videoUrl: '',
      notaMinima: '60',
    },
    values: leccion
      ? {
          titulo: leccion.titulo ?? '',
          tipo: leccion.tipo ?? 'contenido',
          contenido: leccion.contenido ?? '',
          videoUrl: leccion.videoUrl ?? '',
          notaMinima:
            leccion.notaMinima !== null && leccion.notaMinima !== undefined
              ? String(leccion.notaMinima)
              : '60',
        }
      : undefined,
  });

  const selectedTipo = useWatch({ control, name: 'tipo' });
  const activeTipo = isEditing ? leccion?.tipo : selectedTipo;

  const onSubmit = async (values) => {
    setApiError('');
    setFeedback('');

    try {
      const payload = buildPayload(values, isEditing);

      if (isEditing) {
        await actualizarLeccion(leccionId, payload);
        setFeedback('Lección actualizada correctamente.');
        refetch();
      } else {
        const creada = await crearLeccion(cursoId, payload);
        if (creada.tipo === 'cuestionario') {
          navigate(`/instructor/cursos/${cursoId}/lecciones/${creada.id}`, { replace: true });
        } else {
          navigate(`/instructor/cursos/${cursoId}/editar`, { replace: true });
        }
      }
    } catch (err) {
      setApiError(getApiError(err, 'No se pudo guardar la lección.'));
    }
  };

  const handleDelete = async () => {
    setApiError('');
    setDeleting(true);
    try {
      await eliminarLeccion(leccionId);
      navigate(`/instructor/cursos/${cursoId}/editar`, { replace: true });
    } catch (err) {
      setConfirmDelete(false);
      setApiError(getApiError(err, 'No se pudo eliminar la lección.'));
    } finally {
      setDeleting(false);
    }
  };

  const notFound = isEditing && !loading && !error && curso && !leccion;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <BackButton fallback={`/instructor/cursos/${cursoId}/editar`} />
          <Link
            to={`/instructor/cursos/${cursoId}/editar`}
            className="text-sm font-medium text-slate-600 hover:text-[#325827]"
          >
            Ir al editor del curso
          </Link>
        </div>

        {loading && <p className="mt-6 text-sm text-slate-500">Cargando información…</p>}

        {error && (
          <div className="mt-6">
            <Alert>{getApiError(error, 'No se pudo cargar el curso.')}</Alert>
          </div>
        )}

        {notFound && (
          <div className="mt-6">
            <Alert>No encontramos esa lección dentro de este curso.</Alert>
          </div>
        )}

        {!loading && !error && curso && !notFound && (
          <div className="mt-5 space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#325827] uppercase">
                  {curso.titulo}
                </p>
                <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                  {isEditing ? `Editar lección ${leccion.orden}` : 'Nueva lección'}
                </h1>
              </div>

              {isEditing && (
                <div>
                  {confirmDelete ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={handleDelete}
                        className="cursor-pointer rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {deleting ? 'Eliminando…' : 'Confirmar borrado'}
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirmDelete(false)}
                        className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      Eliminar lección
                    </button>
                  )}
                </div>
              )}
            </header>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <Alert>{apiError}</Alert>
              <Alert type="success">{feedback}</Alert>

              {!isEditing ? (
                <fieldset className="mb-5">
                  <legend className="mb-1.5 block text-sm font-medium text-slate-800">
                    Tipo de lección
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        value="contenido"
                        className="peer sr-only"
                        {...register('tipo')}
                      />
                      <div className="rounded-xl border border-slate-300 bg-white p-3.5 transition peer-checked:border-[#325827] peer-checked:bg-[#325827]/10 peer-checked:ring-2 peer-checked:ring-[#325827]/20 hover:border-slate-400">
                        <div className="text-sm font-semibold text-slate-900">Contenido</div>
                        <div className="mt-0.5 text-xs text-slate-600">
                          Texto explicativo y/o enlace a un video.
                        </div>
                      </div>
                    </label>
                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        value="cuestionario"
                        className="peer sr-only"
                        {...register('tipo')}
                      />
                      <div className="rounded-xl border border-slate-300 bg-white p-3.5 transition peer-checked:border-[#325827] peer-checked:bg-[#325827]/10 peer-checked:ring-2 peer-checked:ring-[#325827]/20 hover:border-slate-400">
                        <div className="text-sm font-semibold text-slate-900">Cuestionario</div>
                        <div className="mt-0.5 text-xs text-slate-600">
                          Preguntas de opción múltiple con nota mínima.
                        </div>
                      </div>
                    </label>
                  </div>
                </fieldset>
              ) : (
                <div className="mb-4">
                  <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 capitalize">
                    Tipo: {leccion.tipo}
                  </span>
                </div>
              )}

              <FormInput
                label="Título de la lección"
                id="leccionTitulo"
                placeholder={
                  activeTipo === 'cuestionario'
                    ? 'Ej. Cuestionario 1: Express básico'
                    : 'Ej. Introducción a Node.js'
                }
                error={errors.titulo?.message}
                {...register('titulo')}
              />

              {activeTipo === 'contenido' ? (
                <>
                  <FormInput
                    label="URL de video (opcional)"
                    id="leccionVideoUrl"
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    error={errors.videoUrl?.message}
                    {...register('videoUrl')}
                  />

                  <div className="mb-5">
                    <label
                      htmlFor="leccionContenido"
                      className="mb-1.5 block text-sm font-medium text-slate-800"
                    >
                      Contenido de texto
                    </label>
                    <textarea
                      id="leccionContenido"
                      rows={6}
                      placeholder="Escribe la explicación de la lección…"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:ring-4 focus:outline-none ${
                        errors.contenido
                          ? 'border-red-500 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15'
                          : 'border-slate-300 hover:border-slate-400 focus:border-[#325827] focus:ring-[#325827]/15'
                      }`}
                      {...register('contenido')}
                    />
                    {errors.contenido && (
                      <p className="mt-1.5 text-xs font-medium text-red-600">
                        {errors.contenido.message}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <FormInput
                  label="Nota mínima para aprobar (0 a 100)"
                  id="leccionNotaMinima"
                  type="number"
                  min={0}
                  max={100}
                  error={errors.notaMinima?.message}
                  {...register('notaMinima')}
                />
              )}

              <Button type="submit" disabled={isSubmitting} className="sm:w-auto sm:px-6">
                {isSubmitting
                  ? 'Guardando…'
                  : isEditing
                    ? 'Guardar lección'
                    : activeTipo === 'cuestionario'
                      ? 'Crear y agregar preguntas'
                      : 'Crear lección'}
              </Button>
            </form>

            {isEditing && leccion.tipo === 'cuestionario' && (
              <QuizQuestionsManager
                leccionId={leccion.id}
                preguntas={leccion.preguntas ?? []}
                onChanged={refetch}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default LeccionEditor;
