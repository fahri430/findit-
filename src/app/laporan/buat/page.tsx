import { redirect } from "next/navigation";

export default function LegacyCreateReportPage() {
  redirect("/reports/new");
}
