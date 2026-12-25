import {
  ChannelView,
  type ChannelSearchParams,
} from "@/components/ChannelView";

export const revalidate = 300;

export default function PragmaticsPage({
  searchParams,
}: {
  searchParams: ChannelSearchParams;
}) {
  return (
    <ChannelView
      field="pragmatics"
      titleKey="nav.pragmatics"
      descKey="pages.pragmaticsDesc"
      searchParams={searchParams}
    />
  );
}
