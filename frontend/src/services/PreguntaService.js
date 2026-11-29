import axiosClient from '../config/axiosClient';

export const crearPregunta = async (leccionId, payload) => {
  const { data } = await axiosClient.post(`/lecciones/${leccionId}/preguntas`, payload);
  return data.pregunta;
};

export const actualizarPregunta = async (preguntaId, payload) => {
  const { data } = await axiosClient.put(`/preguntas/${preguntaId}`, payload);
  return data.pregunta;
};

export const eliminarPregunta = async (preguntaId) => {
  await axiosClient.delete(`/preguntas/${preguntaId}`);
};
