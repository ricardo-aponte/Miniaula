import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Alert from '../../components/Alert';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/Button';
import FormInput from '../../components/FormInput';
import useAuth from '../../hooks/useAuth';
import { getApiError } from '../../utils/apiError';

const loginSchema = z.object({
  email: z.email({ message: 'Ingresa un email válido.' }),
  password: z.string().min(1, 'La contraseña es obligatoria.'),
});

const FormLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (credentials) => {
    setApiError('');
    try {
      await login(credentials);
      navigate(location.state?.from ?? '/', { replace: true });
    } catch (error) {
      setApiError(getApiError(error, 'No se pudo iniciar sesión.'));
    }
  };

  return (
    <AuthLayout
      badge="Plataforma Virtual"
      title="Iniciar sesión"
      subtitle="Ingresa con tu cuenta de MiniAula para continuar aprendiendo."
      footer={
        <p>
          ¿No tienes cuenta?{' '}
          <Link
            to="/register"
            className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            Regístrate
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Alert>{apiError}</Alert>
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
          autoComplete="current-password"
          placeholder="Ingresa tu contraseña"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" className="mt-2" disabled={isSubmitting}>
          {isSubmitting ? 'Ingresando…' : 'Iniciar sesión'}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default FormLogin;
