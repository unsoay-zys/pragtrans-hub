"use client";

/**
 * AuthProvider —— 占位认证上下文。
 *
 * 当前阶段全站免登录，本 Provider 仅提供与 useAdmin 配套的上下文骨架，
 * 不做任何会话管理。未来接入 Supabase Auth 时，在此处注入
 * @supabase/auth-helpers 的 SessionContextProvider 即可。
 */
import { createContext, useContext, type ReactNode } from "react";

interface AuthContextValue {
  /** 预留：当前用户（接入 Supabase Auth 前恒为 null） */
  user: null;
}

const AuthContext = createContext<AuthContextValue>({ user: null });

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <AuthContext.Provider value={{ user: null }}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
