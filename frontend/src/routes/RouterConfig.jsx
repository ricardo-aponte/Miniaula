import { Navigate, Route, Routes } from 'react-router';
import AuthenticatedRoute from './AuthenticatedRoute';
import HomeRoute from './HomeRoute';
import FormLogin from '../pages/auth/FormLogin';
import FormRegistro from '../pages/auth/FormRegistro';
import Catalogo from '../pages/catalogo/Catalogo';
import CursoDetalle from '../pages/catalogo/CursoDetalle';
import LeccionVista from '../pages/catalogo/LeccionVista';
import MisCursos from '../pages/catalogo/MisCursos';
import Perfil from '../pages/dashboard/Perfil';
import CursoEditor from '../pages/instructor/CursoEditor';
import CursoPanel from '../pages/instructor/CursoPanel';
import InstructorCursos from '../pages/instructor/InstructorCursos';
import LeccionEditor from '../pages/instructor/LeccionEditor';

const RouterConfig = () => (
  <Routes>
    <Route path="/login" element={<FormLogin />} />

    <Route path="/register" element={<FormRegistro />} />

    <Route path="/" element={<HomeRoute />} />

    <Route
      path="/cursos"
      element={
        <AuthenticatedRoute>
          <Catalogo />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/cursos/:id"
      element={
        <AuthenticatedRoute>
          <CursoDetalle />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/cursos/:id/aprender"
      element={
        <AuthenticatedRoute roles={['estudiante']}>
          <LeccionVista />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/cursos/:id/lecciones/:leccionId"
      element={
        <AuthenticatedRoute roles={['estudiante']}>
          <LeccionVista />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/mis-cursos"
      element={
        <AuthenticatedRoute roles={['estudiante']}>
          <MisCursos />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/instructor/cursos"
      element={
        <AuthenticatedRoute roles={['instructor']}>
          <InstructorCursos />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/instructor/cursos/nuevo"
      element={
        <AuthenticatedRoute roles={['instructor']}>
          <CursoEditor />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/instructor/cursos/:id/editar"
      element={
        <AuthenticatedRoute roles={['instructor']}>
          <CursoEditor />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/instructor/cursos/:cursoId/lecciones/nueva"
      element={
        <AuthenticatedRoute roles={['instructor']}>
          <LeccionEditor />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/instructor/cursos/:cursoId/lecciones/:leccionId"
      element={
        <AuthenticatedRoute roles={['instructor']}>
          <LeccionEditor />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/instructor/cursos/:id/panel"
      element={
        <AuthenticatedRoute roles={['instructor']}>
          <CursoPanel />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/instructor/panel"
      element={
        <AuthenticatedRoute roles={['instructor']}>
          <InstructorCursos />
        </AuthenticatedRoute>
      }
    />

    <Route
      path="/perfil"
      element={
        <AuthenticatedRoute>
          <Perfil />
        </AuthenticatedRoute>
      }
    />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default RouterConfig;
