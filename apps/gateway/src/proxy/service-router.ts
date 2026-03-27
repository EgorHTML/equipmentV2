export interface DownstreamRoute {
  prefix: string;
  target: string;
}

export class ServiceRouter {
  private readonly localPrefixes = ['/tenant', '/tenants', '/docs', '/docs-json', '/docs-yaml'];
  private readonly routes: DownstreamRoute[];

  constructor() {
    const equipmentTarget =
      process.env.EQUIPMENT_SERVICE_URL ?? 'http://equipment:3000';
    const reportingTarget =
      process.env.REPORTING_SERVICE_URL ?? 'http://reporting:3000';

    this.routes = [
      { prefix: '/reports', target: reportingTarget },
      { prefix: '/', target: equipmentTarget },
    ];
  }

  isLocal(pathname: string): boolean {
    return this.localPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
  }

  isPublicProxyPath(pathname: string): boolean {
    return pathname.includes('/docs');
  }

  resolve(pathname: string): string | null {
    if (this.isLocal(pathname)) {
      return null;
    }

    const matchedRoute = this.routes.find(
      (route) =>
        pathname === route.prefix || pathname.startsWith(`${route.prefix}/`),
    );

    return matchedRoute?.target ?? null;
  }
}
