"use client";

/**
 * useAdmin —— 权限占位 Hook（当前阶段恒返回 isAdmin: false）。
 *
 * ▶ 未来接入 Supabase Auth 管理员登录时，只需修改本文件：
 *   1. 调用 supabase.auth.getUser() 获取当前用户；
 *   2. 判断 user.user_metadata.role === 'admin'（或查 admins 表）；
 *   3. 返回 { isAdmin: true } 后，ArticleCard 自动显示「一键星标」按钮，
 *      对应数据库侧启用 supabase/schema.sql 末尾注释中的 UPDATE 策略。
 *   无需改动任何页面代码。
 */
export function useAdmin() {
  return { isAdmin: false as boolean };
}
