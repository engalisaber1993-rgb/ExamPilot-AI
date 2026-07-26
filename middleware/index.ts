export { handleAuthMiddleware } from "./auth.middleware";
export type { AuthToken } from "./auth.middleware";
export {
  isAuthEnforced,
  isPublicPath,
  isAdminPath,
  LOGIN_PATH,
  PUBLIC_PATHS,
  ADMIN_PATHS,
  PROXY_MATCHER,
} from "./config";
