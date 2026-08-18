import { getAllSnapshots } from "@/lib/services/net-worth-history";
import { NetWorthHistoryChart } from "./client";

export default async function NetWorthHistoryPage() {
  const allSnapshots = await getAllSnapshots();

  return <NetWorthHistoryChart snapshots={allSnapshots} />;
}
