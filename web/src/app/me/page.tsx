import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getPersonForUser } from "@/lib/data";

export default async function MePage() {
  const user = await requireUser("/me");
  const person = await getPersonForUser(user.id);
  redirect(person ? `/people/${person.id}` : "/");
}
