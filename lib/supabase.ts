import { createClient } from "@supabase/supabase-js";

// 前端只读客户端：使用 anon key，RLS 策略保证 SELECT-only（见 supabase/schema.sql）
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
