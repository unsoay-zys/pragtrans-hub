import { getFeatured, getLatest } from "@/lib/data";
import { HomeContent } from "@/components/HomeContent";

// 抓取任务每天更新一次；5 分钟增量静态再生成足够新鲜
export const revalidate = 300;

export default async function HomePage() {
  const [featured, pragmatics, translation] = await Promise.all([
    getFeatured(),
    getLatest("pragmatics", 10),
    getLatest("translation", 10),
  ]);
  return (
    <HomeContent
      featured={featured}
      pragmatics={pragmatics}
      translation={translation}
    />
  );
}
