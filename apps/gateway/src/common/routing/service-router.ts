import type { TenantTargetServices } from '../../tenant/interfaces/tenant-target-services.interface';

export interface ResolvedServiceRoute {
  serviceName: 'equipment' | 'reporting';
  baseUrl: string;
  targetPath: string;
}

function joinPath(pathname: string, query?: string): string {
  return query ? `${pathname}?${query}` : pathname;
}

export function resolveServiceRoute(
  originalUrl: string,
  targetServices: TenantTargetServices,
): ResolvedServiceRoute {
  const [pathname, query] = originalUrl.split('?');

  if (pathname.startsWith('/reports')) {
    const strippedPath = pathname.slice('/reports'.length) || '/';
    return {
      serviceName: 'reporting',
      baseUrl: targetServices.reporting,
      targetPath: joinPath(strippedPath, query),
    };
  }

  if (pathname.startsWith('/equipment')) {
    const strippedPath = pathname.slice('/equipment'.length) || '/';
    return {
      serviceName: 'equipment',
      baseUrl: targetServices.equipment,
      targetPath: joinPath(strippedPath, query),
    };
  }

  return {
    serviceName: 'equipment',
    baseUrl: targetServices.equipment,
    targetPath: joinPath(pathname || '/', query),
  };
}
