import { getBookReviews } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { ReviewList } from "@/components/ReviewList";

export const revalidate = 300;

export default async function BookReviewsPage() {
  const reviews = await getBookReviews();
  return (
    <div>
      <PageHeader
        titleKey="nav.bookReviews"
        descKey="pages.reviewsDesc"
      />
      <ReviewList reviews={reviews} />
    </div>
  );
}
