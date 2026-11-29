import axiosClient from '../config/axiosClient';

export const crearLeccion = async (cursoId, payload) => {
  const { data } = await axiosClient.post(`/cursos/${cursoId}/lecciones`, payload);
  return data.leccion;
};

export const actualizarLeccion = async (leccionId, payload) => {
  const { data } = await axiosClient.put(`/lecciones/${leccionId}`, payload);
  return data.leccion;
};

export const eliminarLeccion = async (leccionId) => {
  await axiosClient.delete(`/lecciones/${leccionId}`);
};
