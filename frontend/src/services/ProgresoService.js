import axiosClient from '../config/axiosClient';

export const obtenerProgresoCurso = async (cursoId) => {
  const { data } = await axiosClient.get(`/cursos/${cursoId}/progreso`);
  return data; // { curso, inscripcion, porcentajeAvance, lecciones }
};

export const obtenerLeccion = async (leccionId) => {
  const { data } = await axiosClient.get(`/lecciones/${leccionId}`);
  return data; // { leccion, progreso, cuestionario? }
};

export const completarLeccion = async (leccionId) => {
  const { data } = await axiosClient.post(`/lecciones/${leccionId}/completar`);
  return data; // { progreso, porcentajeAvance, inscripcionCompletada }
};

export const rendirIntento = async (leccionId, respuestas) => {
  const { data } = await axiosClient.post(`/lecciones/${leccionId}/intentos`, { respuestas });
  return data; // { resultado, porcentajeAvance, inscripcionCompletada }
};
