export * from "./enums";
export * from "./user";
export * from "./session";
export * from "./rbac";

export type RegisterInput = {
  email: string;
  password: string;
  name: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthError = {
  code: string;
  message: string;
};

export type AuthResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: AuthError };
