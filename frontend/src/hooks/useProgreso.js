import { useCallback, useMemo, useState } from 'react';
import useFetch from './useFetch';
import {
  completarLeccion,
  obtenerLeccion,
  obtenerProgresoCurso,
  rendirIntento,
} from '../services/ProgresoService';

// Gestiona el progreso del curso y el detalle de la lección activa.
export function useProgreso(cursoId, leccionIdParam) {
  const [progresoVersion, setProgresoVersion] = useState(0);
  const [lessonVersion, setLessonVersion] = useState(0);

  const fetchProgreso = useCallback(() => obtenerProgresoCurso(cursoId), [cursoId]);
  const progresoQuery = useFetch(fetchProgreso, [cursoId, progresoVersion]);

  const lecciones = useMemo(
    () => progresoQuery.data?.lecciones ?? [],
    [progresoQuery.data?.lecciones],
  );

  const recommendedLesson = useMemo(
    () => lecciones.find((item) => item.desbloqueada && !item.completada) ?? lecciones[0] ?? null,
    [lecciones],
  );

  const parsedLessonId = Number(leccionIdParam);
  const hasLessonParam = Number.isInteger(parsedLessonId) && parsedLessonId > 0;
  const activeLessonId = hasLessonParam ? parsedLessonId : null;

  const fetchLesson = useCallback(() => {
    if (!progresoQuery.data || !activeLessonId) {
      return Promise.resolve(null);
    }
    return obtenerLeccion(activeLessonId);
  }, [progresoQuery.data, activeLessonId]);

  const lessonQuery = useFetch(fetchLesson, [
    Boolean(progresoQuery.data),
    activeLessonId,
    lessonVersion,
  ]);

  const currentIndex = useMemo(
    () => lecciones.findIndex((item) => Number(item.id) === Number(activeLessonId)),
    [lecciones, activeLessonId],
  );

  const prevLesson = currentIndex > 0 ? lecciones[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < lecciones.length - 1 ? lecciones[currentIndex + 1] : null;

  const refreshAll = useCallback(() => {
    setProgresoVersion((count) => count + 1);
    setLessonVersion((count) => count + 1);
  }, []);

  const marcarCompletada = useCallback(async () => {
    const result = await completarLeccion(activeLessonId);
    refreshAll();
    return result;
  }, [activeLessonId, refreshAll]);

  const enviarIntento = useCallback(
    async (respuestas) => {
      const result = await rendirIntento(activeLessonId, respuestas);
      refreshAll();
      return result;
    },
    [activeLessonId, refreshAll],
  );

  const completadasCount = useMemo(
    () => lecciones.filter((item) => item.completada).length,
    [lecciones],
  );

  return {
    curso: progresoQuery.data?.curso ?? null,
    inscripcion: progresoQuery.data?.inscripcion ?? null,
    porcentajeAvance: progresoQuery.data?.porcentajeAvance ?? 0,
    lecciones,
    completadasCount,
    recommendedLesson,
    activeLessonId,
    prevLesson,
    nextLesson,
    loadingCurso: progresoQuery.loading,
    errorCurso: progresoQuery.error,
    lessonData: lessonQuery.data,
    loadingLesson: Boolean(progresoQuery.data && activeLessonId && lessonQuery.loading),
    errorLesson: lessonQuery.error,
    marcarCompletada,
    enviarIntento,
    refreshAll,
  };
}

export default useProgreso;
