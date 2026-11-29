import type { AuthRole } from '../../features/auth/types/auth';

export interface RoleNavigationItem {
  label: string;
  path: string;
  icon: string;
  description?: string;
  featured?: boolean;
}

export interface RoleNavigationGroup {
  label: string;
  items: RoleNavigationItem[];
}

export interface RoleLayoutConfig {
  portalName: string;
  portalBadge: string;
  workspaceTitle: string;
  workspaceDescription: string;
  welcomeMessage: string;
  headerAction: RoleNavigationItem;
  navigation: RoleNavigationGroup[];
}

const item = (
  label: string,
  path: string,
  icon: string,
  description?: string,
  featured = false,
): RoleNavigationItem => ({ label, path, icon, description, featured });

const home = item('Inicio', '/session', 'home');

const adminNavigation: RoleNavigationGroup[] = [
  { label: 'Mi espacio', items: [home] },
  {
    label: 'Personas y atención',
    items: [
      item(
        'Usuarios',
        '/users',
        'manage_accounts',
        'Consulta y administra usuarios de tu empresa.',
        true,
      ),
      item(
        'Afiliar personas',
        '/users/assign-tenant',
        'person_add_alt',
        'Asocia usuarios, pacientes o psicólogos a una empresa.',
      ),
      item(
        'Psicólogos',
        '/psychologists',
        'psychology',
        'Consulta los perfiles profesionales.',
        true,
      ),
      item(
        'Registrar psicólogo',
        '/psychologists/register',
        'person_add',
        'Registra un profesional en una empresa.',
        true,
      ),
      item('Pacientes', '/patients', 'groups'),
      item('Agenda de citas', '/appointments', 'calendar_month'),
    ],
  },
  {
    label: 'Catálogos y operación',
    items: [
      item('Horarios', '/schedules', 'schedule'),
      item('Especialidades', '/specialties', 'category'),
      item('Roles', '/roles', 'admin_panel_settings'),
      item('Diagnósticos', '/diagnoses', 'clinical_notes'),
      item('Medicamentos', '/medications', 'medication'),
      item('Laboratorios', '/laboratories', 'science'),
    ],
  },
  {
    label: 'Empresa y soporte',
    items: [
      item('Empresas', '/tenants', 'domain'),
      item('Tickets', '/tickets', 'confirmation_number'),
    ],
  },
];

export const ROLE_LAYOUT_CONFIG: Record<AuthRole, RoleLayoutConfig> = {
  USER: {
    portalName: 'Portal de usuario',
    portalBadge: 'Gestión de solicitudes',
    workspaceTitle: 'Tu espacio PsyLink',
    workspaceDescription: 'Consulta tus solicitudes y afiliaciones.',
    welcomeMessage:
      'Desde aquí puedes revisar tus tickets y enviar una solicitud de afiliación.',
    headerAction: item('Nueva solicitud', '/tickets/create', 'add', undefined, true),
    navigation: [
      {
        label: 'Mi espacio',
        items: [home, item('Mi perfil', '/my-profile', 'account_circle')],
      },
      {
        label: 'Solicitudes',
        items: [
          item(
            'Crear ticket',
            '/tickets/create',
            'post_add',
            'Envía una solicitud de aprobación.',
            true,
          ),
          item('Consultar tickets', '/tickets', 'confirmation_number', undefined, true),
          item(
            'Especialidades',
            '/specialties',
            'category',
            'Consulta especialidades y psicólogos disponibles en tu empresa.',
            true,
          ),
          item(
            'Solicitar empresa',
            '/tenants/create',
            'domain_add',
            'Registra una solicitud de empresa.',
            true,
          ),
        ],
      },
    ],
  },
  PATIENT: {
    portalName: 'Portal del paciente',
    portalBadge: 'Bienestar y atención',
    workspaceTitle: 'Tu espacio de atención',
    workspaceDescription: 'Agenda, profesionales y datos de tu perfil.',
    welcomeMessage:
      'Consulta tus citas, encuentra psicólogos y administra tu perfil de paciente.',
    headerAction: item(
      'Reservar una cita',
      '/appointments/new',
      'event_available',
      undefined,
      true,
    ),
    navigation: [
      {
        label: 'Mi espacio',
        items: [home, item('Mi perfil', '/my-profile', 'account_circle')],
      },
      {
        label: 'Atención',
        items: [
          item(
            'Mi agenda',
            '/appointments',
            'calendar_month',
            'Consulta tus citas y opciones de reagendamiento.',
            true,
          ),
          item(
            'Reservar cita',
            '/appointments/new',
            'event_available',
            'Busca horarios disponibles con un psicólogo.',
            true,
          ),
          item(
            'Psicólogos',
            '/psychologists',
            'clinical_notes',
            'Consulta los perfiles profesionales.',
            true,
          ),
          item('Especialidades', '/specialties', 'category'),
          item('Crear perfil de paciente', '/patients/register', 'person_add'),
        ],
      },
    ],
  },
  PSYCHOLOGIST: {
    portalName: 'Portal clínico',
    portalBadge: 'Espacio del psicólogo',
    workspaceTitle: 'Tu espacio clínico',
    workspaceDescription: 'Agenda, pacientes y herramientas profesionales.',
    welcomeMessage:
      'Accede a tu agenda, expedientes y recursos clínicos disponibles para tu rol.',
    headerAction: item('Ver mi agenda', '/appointments', 'calendar_month', undefined, true),
    navigation: [
      { label: 'Mi espacio', items: [home] },
      {
        label: 'Atención clínica',
        items: [
          item(
            'Agenda de citas',
            '/appointments',
            'calendar_month',
            'Consulta y administra tus citas.',
            true,
          ),
          item(
            'Expedientes',
            '/records',
            'folder_shared',
            'Accede a los expedientes autorizados.',
            true,
          ),
          item(
            'Pacientes',
            '/patients',
            'groups',
            'Consulta pacientes vinculados a tu atención.',
            true,
          ),
          item('Diagnósticos', '/diagnoses', 'clinical_notes'),
          item('Estados de diagnóstico', '/diagnosis-statuses', 'fact_check'),
          item('Medicamentos', '/medications', 'medication'),
        ],
      },
      {
        label: 'Perfil profesional',
        items: [
          item('Mi perfil', '/psychologists/me', 'badge'),
          item('Psicólogos', '/psychologists', 'psychology'),
          item('Especialidades', '/specialties', 'category'),
        ],
      },
    ],
  },
  ADMIN: {
    portalName: 'Consola de administración',
    portalBadge: 'Gestión de empresa',
    workspaceTitle: 'Espacio administrativo',
    workspaceDescription: 'Administra los recursos habilitados para tu empresa.',
    welcomeMessage:
      'Gestiona usuarios, agendas y recursos de tu empresa desde las herramientas autorizadas.',
    headerAction: item('Administrar usuarios', '/users', 'manage_accounts', undefined, true),
    navigation: adminNavigation,
  },
  SUPER_ADMIN: {
    portalName: 'Consola de Super-Admin',
    portalBadge: 'Administración de plataforma',
    workspaceTitle: 'Espacio de plataforma',
    workspaceDescription: 'Administración global de empresas y atención.',
    welcomeMessage:
      'Administra todas las empresas y accede a las herramientas de administración.',
    headerAction: item('Consultar empresas', '/tenants', 'domain', undefined, true),
    navigation: [
      { label: 'Mi espacio', items: [home] },
      {
        label: 'Empresas',
        items: [
          item(
            'Consultar empresas',
            '/tenants',
            'domain',
            'Consulta las empresas registradas.',
            true,
          ),
          item(
            'Registrar empresa',
            '/tenants/create',
            'domain_add',
            'Crea un registro de empresa.',
            true,
          ),
        ],
      },
      ...adminNavigation.filter((group) => group.label !== 'Mi espacio'),
    ],
  },
};

export function getRoleNavigationItems(config: RoleLayoutConfig): RoleNavigationItem[] {
  return config.navigation.flatMap((group) => group.items);
}
