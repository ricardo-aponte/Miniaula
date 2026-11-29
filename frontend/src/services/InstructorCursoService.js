import axiosClient from '../config/axiosClient';

export const listarCursosInstructor = async ({ page = 1, limit = 12 } = {}) => {
  const { data } = await axiosClient.get('/instructor/cursos', {
    params: { page, limit },
  });
  return data; // { cursos, pagination }
};

export const obtenerCursoInstructor = async (cursoId) => {
  const { data } = await axiosClient.get(`/instructor/cursos/${cursoId}`);
  return data.curso;
};

export const crearCurso = async (payload) => {
  const { data } = await axiosClient.post('/cursos', payload);
  return data.curso;
};

export const actualizarCurso = async (cursoId, payload) => {
  const { data } = await axiosClient.put(`/cursos/${cursoId}`, payload);
  return data.curso;
};

export const eliminarCurso = async (cursoId) => {
  await axiosClient.delete(`/cursos/${cursoId}`);
};

export const cambiarEstadoCurso = async (cursoId, estado) => {
  const { data } = await axiosClient.patch(`/cursos/${cursoId}/estado`, { estado });
  return data.curso;
};

export const reordenarLecciones = async (cursoId, orden) => {
  const { data } = await axiosClient.patch(`/cursos/${cursoId}/lecciones/orden`, { orden });
  return data.lecciones;
};

export const obtenerResumenCurso = async (cursoId) => {
  const { data } = await axiosClient.get(`/instructor/cursos/${cursoId}/resumen`);
  return data.resumen;
};
