import {
  ChannelView,
  type ChannelSearchParams,
} from "@/components/ChannelView";

export const revalidate = 300;

export default function TranslationPage({
  searchParams,
}: {
  searchParams: ChannelSearchParams;
}) {
  return (
    <ChannelView
      field="translation"
      titleKey="nav.translation"
      descKey="pages.translationDesc"
      searchParams={searchParams}
    />
  );
}
