export const DEFAULT_ADMIN_PATH = '/ruang-kendali-azzahid-7492';

export function normalizeAdminPath(rawPath?: string | null): string {
  const cleaned = (rawPath || '').trim().replace(/\/+$/, '');
  if (!cleaned) {
    return DEFAULT_ADMIN_PATH;
  }
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function isPrivateAdminRoute(pathname: string, adminPath: string = DEFAULT_ADMIN_PATH): boolean {
  const normalizedRoute = pathname.trim().replace(/\/+$/, '') || '/';
  const normalizedAdmin = normalizeAdminPath(adminPath);
  return normalizedRoute === normalizedAdmin || normalizedRoute.startsWith(`${normalizedAdmin}/`);
}
