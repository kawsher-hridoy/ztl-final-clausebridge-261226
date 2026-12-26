import View from "../View";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const page = (await params).path?.join("/") || "home";
  if (
    !"home app demo-user demo-admin admin features data security architecture presentation pitchdeck audit project"
      .split(" ")
      .includes(page)
  )
    notFound();
  return <View page={page} />;
}
