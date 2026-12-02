import { Listing, listingMetadata } from "@/components/Listing";

export const revalidate = 86400;
// Rendered on first request, then cached (reading-pages D12).
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ locale: string; slug: string; n: string }> };

export function generateMetadata({ params }: Props) {
  return listingMetadata("category", params);
}

export default function CategoryPage({ params }: Props) {
  return <Listing kind="category" params={params} />;
}
