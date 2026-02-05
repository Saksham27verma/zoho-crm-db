import { redirect } from "next/navigation";

export default function Home() {
  // Keep the app focused on the preserved Supabase-backed visitor records.
  // No create flow here—just list + detail views.
  redirect("/visitors");
}
