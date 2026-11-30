// Etiqueta del botón de acción según el avance del estudiante en la inscripción.
export const getActionLabel = (item) => {
  if (item.completado || item.porcentajeAvance >= 100) {
    return 'Repasar';
  }

  return item.porcentajeAvance > 0 ? 'Continuar' : 'Empezar';
};

export default getActionLabel;
