import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Alert from '../../components/Alert';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/Button';
import FormInput from '../../components/FormInput';
import useAuth from '../../hooks/useAuth';
import { getApiError } from '../../utils/apiError';

const registerSchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  email: z.email({ message: 'Ingresa un email válido.' }),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres.')
    .max(72, 'La contraseña no puede superar 72 caracteres.'),
  rol: z.enum(['estudiante', 'instructor'], {
    message: 'Selecciona un rol válido.',
  }),
});

const ROLE_OPTIONS = [
  {
    value: 'estudiante',
    label: 'Estudiante',
    description: 'Explora cursos y sigue tu avance',
  },
  {
    value: 'instructor',
    label: 'Instructor',
    description: 'Crea cursos, lecciones y cuestionarios',
  },
];

const FormRegistro = () => {
  const { register: registerSession } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { nombre: '', email: '', password: '', rol: 'estudiante' },
  });

  const onSubmit = async (data) => {
    setApiError('');
    try {
      await registerSession(data);
      navigate('/', { replace: true });
    } catch (error) {
      setApiError(getApiError(error, 'No se pudo registrar la cuenta.'));
    }
  };

  return (
    <AuthLayout
      badge="Nueva cuenta"
      title="Crear cuenta"
      subtitle="Regístrate como estudiante o instructor en segundos."
      footer={
        <p>
          ¿Ya tienes cuenta?{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Alert>{apiError}</Alert>
        <FormInput
          label="Nombre"
          id="txtNombre"
          type="text"
          autoComplete="name"
          placeholder="Tu nombre"
          error={errors.nombre?.message}
          {...register('nombre')}
        />
        <FormInput
          label="Email"
          id="txtEmail"
          type="email"
          autoComplete="email"
          placeholder="tu@email.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <FormInput
          label="Contraseña"
          id="txtPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          error={errors.password?.message}
          {...register('password')}
        />

        <fieldset className="mb-4">
          <legend className="mb-1.5 block text-sm font-medium text-slate-800">Rol</legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ROLE_OPTIONS.map((option) => (
              <label key={option.value} className="cursor-pointer">
                <input
                  type="radio"
                  value={option.value}
                  className="peer sr-only"
                  {...register('rol')}
                />
                <div className="h-full rounded-xl border border-slate-300 bg-white p-3 transition peer-checked:border-indigo-600 peer-checked:bg-indigo-50 peer-checked:ring-2 peer-checked:ring-indigo-500/20 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 hover:border-slate-400">
                  <div className="text-sm font-semibold text-slate-900">{option.label}</div>
                  <div className="mt-0.5 text-xs text-slate-600">{option.description}</div>
                </div>
              </label>
            ))}
          </div>
          {errors.rol && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{errors.rol.message}</p>
          )}
        </fieldset>

        <Button type="submit" className="mt-2" disabled={isSubmitting}>
          {isSubmitting ? 'Registrando…' : 'Registrarse'}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default FormRegistro;
