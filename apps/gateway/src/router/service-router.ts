interface ServiceRoute {
  prefix: string;
  envKey: 'EQUIPMENT_SERVICE_URL' | 'REPORTING_SERVICE_URL';
}

const DEFAULT_SERVICE_URL = 'http://equipment:3000';

const SERVICE_ROUTES: ServiceRoute[] = [
  {
    prefix: '/reports',
    envKey: 'REPORTING_SERVICE_URL',
  },
  {
    prefix: '/reporting',
    envKey: 'REPORTING_SERVICE_URL',
  },
  {
    prefix: '/equipment',
    envKey: 'EQUIPMENT_SERVICE_URL',
  },
];

export function resolveServiceBaseUrl(path: string): string {
  const matchedRoute = SERVICE_ROUTES.find((route) => path.startsWith(route.prefix));

  if (!matchedRoute) {
    return process.env.EQUIPMENT_SERVICE_URL || DEFAULT_SERVICE_URL;
  }

  return process.env[matchedRoute.envKey] || DEFAULT_SERVICE_URL;
}
