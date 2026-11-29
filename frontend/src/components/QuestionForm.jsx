import { useState } from 'react';
import { z } from 'zod';
import Alert from './Alert';
import Button from './Button';

const preguntaSchema = z
  .object({
    enunciado: z
      .string()
      .trim()
      .min(5, 'El enunciado debe tener al menos 5 caracteres.')
      .max(1000, 'El enunciado no puede superar 1000 caracteres.'),
    opciones: z
      .array(
        z
          .string()
          .trim()
          .min(1, 'Ninguna opción puede quedar vacía.')
          .max(300, 'Cada opción no puede superar 300 caracteres.'),
      )
      .min(2, 'Debes incluir al menos 2 opciones.')
      .max(6, 'Puedes incluir como máximo 6 opciones.'),
    indiceCorrecto: z.number().int().min(0),
  })
  .superRefine((data, ctx) => {
    if (data.indiceCorrecto >= data.opciones.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['indiceCorrecto'],
        message: 'Debes marcar una opción correcta válida.',
      });
    }
  });

const QuestionForm = ({ initialData = null, onSubmit, onCancel, submitting }) => {
  const [enunciado, setEnunciado] = useState(initialData?.enunciado ?? '');
  const [opciones, setOpciones] = useState(
    initialData?.opciones?.length >= 2 ? [...initialData.opciones] : ['', ''],
  );
  const [indiceCorrecto, setIndiceCorrecto] = useState(initialData?.indiceCorrecto ?? 0);
  const [validationError, setValidationError] = useState('');

  const handleOptionChange = (index, value) => {
    setOpciones((current) => current.map((item, idx) => (idx === index ? value : item)));
  };

  const handleAddOption = () => {
    if (opciones.length >= 6) {
      return;
    }
    setOpciones((current) => [...current, '']);
  };

  const handleRemoveOption = (index) => {
    if (opciones.length <= 2) {
      return;
    }
    setOpciones((current) => current.filter((_, idx) => idx !== index));
    if (indiceCorrecto === index) {
      setIndiceCorrecto(0);
    } else if (indiceCorrecto > index) {
      setIndiceCorrecto((current) => current - 1);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidationError('');

    const parsed = preguntaSchema.safeParse({
      enunciado,
      opciones,
      indiceCorrecto,
    });

    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Revisa los datos de la pregunta.');
      return;
    }

    await onSubmit(parsed.data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5"
    >
      <h3 className="text-sm font-bold text-slate-900">
        {initialData ? 'Editar pregunta' : 'Nueva pregunta'}
      </h3>

      <div className="mt-3">
        <Alert>{validationError}</Alert>
      </div>

      <div className="mb-4">
        <label
          htmlFor="preguntaEnunciado"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Enunciado
        </label>
        <textarea
          id="preguntaEnunciado"
          rows={2}
          value={enunciado}
          onChange={(event) => setEnunciado(event.target.value)}
          placeholder="Ej. ¿Qué método HTTP se usa para crear un recurso?"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 focus:outline-none"
        />
      </div>

      <div className="mb-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-800">
            Opciones (marca la respuesta correcta)
          </span>
          <button
            type="button"
            onClick={handleAddOption}
            disabled={opciones.length >= 6 || submitting}
            className="cursor-pointer text-xs font-semibold text-indigo-700 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
          >
            + Agregar opción
          </button>
        </div>

        <div className="space-y-2">
          {opciones.map((opcion, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="radio"
                name="indiceCorrecto"
                checked={indiceCorrecto === index}
                onChange={() => setIndiceCorrecto(index)}
                aria-label={`Marcar opción ${index + 1} como correcta`}
                className="h-4 w-4 shrink-0 cursor-pointer accent-indigo-600"
              />
              <input
                type="text"
                value={opcion}
                onChange={(event) => handleOptionChange(index, event.target.value)}
                placeholder={`Opción ${index + 1}`}
                aria-label={`Texto de la opción ${index + 1}`}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleRemoveOption(index)}
                disabled={opciones.length <= 2 || submitting}
                aria-label={`Quitar opción ${index + 1}`}
                className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
          className="sm:w-auto"
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting} className="sm:w-auto sm:px-5">
          {submitting ? 'Guardando…' : initialData ? 'Guardar cambios' : 'Agregar pregunta'}
        </Button>
      </div>
    </form>
  );
};

export default QuestionForm;
