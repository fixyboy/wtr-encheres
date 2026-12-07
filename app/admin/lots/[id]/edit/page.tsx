import { notFound } from "next/navigation";
import { LotForm } from "@/components/admin/lot-form";
import { demoLots } from "@/lib/demo";
export default async function EditLotPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lot = demoLots.find((item) => item.id === Number(id));
  if (!lot) notFound();
  return <LotForm lot={lot} />;
}
