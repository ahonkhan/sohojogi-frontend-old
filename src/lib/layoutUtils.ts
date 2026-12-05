export function isDoctorPortalRoute(pathname?: string | null): boolean {
  if (!pathname) return false;

  const portalRoutes = [
    '/doctor/dashboard',
    '/doctor/queue',
    '/doctor/appointments',
    '/doctor/prescriptions',
    '/doctor/chambers',
    '/doctor/schedules',
    '/doctor/patients',
    '/doctor/assistants',
    '/doctor/subscription',
    '/doctor/verification',
    '/doctor/profile',
    '/doctor/settings',
    '/doctor-login',
  ];

  return portalRoutes.some((route) => pathname.startsWith(route));
}

