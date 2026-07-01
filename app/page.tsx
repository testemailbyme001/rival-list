// app/page.tsx
import RivalTable from "./RivalTable";
import { getRivals } from "@/services/rivals.service";
export const dynamic = "force-dynamic";

export default async function Page() {
  const rivals = await getRivals();

  return <RivalTable rivals={rivals} />;
}
