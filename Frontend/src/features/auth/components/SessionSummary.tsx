import { Link } from 'react-router-dom';
import type { UserSession } from '../types/auth';

interface SessionSummaryProps {
  user: UserSession;
  onSignOut: () => void;
}

export function SessionSummary({ user, onSignOut }: SessionSummaryProps) {
  return (
    <div aria-live="polite">
      <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-full bg-primary-fixed text-primary">
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          verified_user
        </span>
      </div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Sesión iniciada
      </p>
      <h1 className="font-editorial text-4xl tracking-tight text-on-surface">
        Hola, {user.firstName}.
      </h1>
      <p className="mt-3 text-sm leading-6 text-on-surface-variant">
        Tu acceso a PsyLink está listo.
      </p>
      <div className="mt-8 rounded-xl bg-surface-container-low p-5">
        <p className="font-semibold text-on-surface">
          {user.firstName} {user.lastName}
        </p>
        <p className="mt-1 break-all text-sm text-on-surface-variant">{user.email}</p>
        <span className="mt-4 inline-flex rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed">
          {user.role.name}
        </span>
      </div>
      {(user.role.name === 'ADMIN' || user.role.name === 'SUPER_ADMIN') && (
        <div className="mt-5 grid gap-3">
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
              to="/users"
            >
              Administrar usuarios
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/specialties"
            >
              Administrar especialidades
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/schedules"
            >
              Actualizar horarios
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/roles"
            >
              Consultar roles asignables
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/psychologists"
            >
              Consultar psicólogos
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/psychologists/register"
            >
              Registrar psicólogo
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/medications"
            >
              Administrar medicamentos
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/laboratories"
            >
              Administrar laboratorios
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/diagnoses"
            >
              Administrar diagnósticos
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/patients"
            >
              Consultar pacientes
            </Link>
          )}
          {user.role.name === 'ADMIN' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/appointments"
            >
              Consultar agenda de citas
            </Link>
          )}
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/users/assign-tenant"
          >
            Afiliar usuario a empresa
          </Link>
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/patients/assign-tenant"
          >
            Afiliar paciente a empresa
          </Link>
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/tickets"
          >
            Consultar o revisar ticket
          </Link>
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/tenants"
          >
            Administrar empresas
          </Link>
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/tenants/create"
          >
            Registrar empresa
          </Link>
        </div>
      )}
      {user.role.name === 'USER' && (
        <div className="mt-5 grid gap-3">
          <Link
            className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
            to="/tickets/create"
          >
            Solicitar aprobación de empresa
          </Link>
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/tickets"
          >
            Consultar ticket
          </Link>
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/tenants/create"
          >
            Registrar una empresa
          </Link>
        </div>
      )}
      {(user.role.name === 'PSYCHOLOGIST' || user.role.name === 'PATIENT') && (
        <div className="mt-5 grid gap-3">
          {user.role.name === 'PSYCHOLOGIST' && (
            <Link
              className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
              to="/records"
            >
              Administrar expedientes clínicos
            </Link>
          )}
          {user.role.name === 'PSYCHOLOGIST' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/patients"
            >
              Consultar pacientes
            </Link>
          )}
          {user.role.name === 'PSYCHOLOGIST' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/medications"
            >
              Consultar medicamentos
            </Link>
          )}
          {user.role.name === 'PSYCHOLOGIST' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/diagnosis-statuses"
            >
              Consultar estados de diagnóstico
            </Link>
          )}
          {user.role.name === 'PSYCHOLOGIST' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/diagnoses"
            >
              Consultar diagnósticos
            </Link>
          )}
          {user.role.name === 'PSYCHOLOGIST' && (
            <Link
              className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/psychologists/me"
            >
              Ver mi perfil profesional
            </Link>
          )}
          {user.role.name === 'PSYCHOLOGIST' && (
            <Link
              className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
              to="/appointments"
            >
              Administrar agenda de citas
            </Link>
          )}
          {user.role.name === 'PATIENT' && (
            <Link
              className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
              to="/patients/register"
            >
              Crear mi perfil de paciente
            </Link>
          )}
          {user.role.name === 'PATIENT' && (
            <Link
              className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
              to="/appointments"
            >
              Consultar o reservar citas
            </Link>
          )}
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/psychologists"
          >
            Consultar psicólogos
          </Link>
          <Link
            className="rounded-lg bg-surface-container px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to="/specialties"
          >
            Consultar especialidades
          </Link>
        </div>
      )}
      <button
        className="mt-7 w-full rounded-lg bg-surface-container px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high focus:outline-none focus:ring-2 focus:ring-primary/30"
        onClick={onSignOut}
        type="button"
      >
        Cerrar esta sesión
      </button>
    </div>
  );
}
