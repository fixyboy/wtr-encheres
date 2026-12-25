import { notFound } from "next/navigation";
import { LotForm } from "@/components/admin/lot-form";
export default async function EditLotPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lotId = Number(id);
  if (!Number.isSafeInteger(lotId) || lotId <= 0) notFound();
  return <LotForm lotId={lotId} />;
}
