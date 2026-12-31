import Drop from "@/components/home/Drop";

export const metadata = {
  title: "Shop the collection",
  description:
    "Explore the StyleHub collection of relaxed layers, boxy tees and cargo essentials.",
  robots: { index: false },
};
export default function ProductsPage({
  searchParams,
}: {
  searchParams: { gender?: string; edit?: string; q?: string };
}) {
  return (
    <Drop
      shop
      edit={searchParams.gender || searchParams.edit}
      initialSearch={searchParams.q}
    />
  );
}
