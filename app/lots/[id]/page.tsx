import { LotDetails } from "@/components/lot-details";

export default async function LotPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LotDetails lotId={id} />;
}
