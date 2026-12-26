import { getBookReviews } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { BookReviewHub } from "@/components/BookReviewHub";

export const revalidate = 300;

export default async function BookReviewsPage() {
  const reviews = await getBookReviews();
  return (
    <div>
      <PageHeader
        titleKey="nav.bookReviews"
        descKey="pages.reviewsDesc"
      />
      <BookReviewHub reviews={reviews} />
    </div>
  );
}
