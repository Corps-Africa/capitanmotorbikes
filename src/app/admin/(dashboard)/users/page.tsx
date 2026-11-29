import type { Metadata } from "next";
import { deleteUser } from "@/app/actions/admin";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/page-header";
import { AddUserForm, ChangePasswordForm } from "@/components/admin/simple-forms";
import { adminListUsers } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const [me, list] = await Promise.all([requireAdmin(), adminListUsers()]);
  return (
    <>
      <PageHeader title="Users" />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-4 border border-line bg-white p-5">
          <h2 className="font-semibold">People who can sign in</h2>
          <ul className="divide-y divide-line border border-line">
            {list.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 p-3">
                <div>
                  <p className="font-medium">
                    {u.name || u.email} {u.id === me.userId && <span className="text-xs text-steel">(you)</span>}
                  </p>
                  <p className="text-xs text-steel">
                    {u.email} · added {formatDate(u.createdAt)}
                  </p>
                </div>
                {u.id !== me.userId && list.length > 1 && (
                  <form action={deleteUser.bind(null, u.id)}>
                    <ConfirmSubmit message={`Remove ${u.email}? They will no longer be able to sign in.`}>
                      Remove
                    </ConfirmSubmit>
                  </form>
                )}
              </li>
            ))}
          </ul>
          <h3 className="pt-2 text-sm font-semibold">Add someone</h3>
          <AddUserForm />
        </section>
        <section className="flex flex-col gap-4 self-start border border-line bg-white p-5">
          <h2 className="font-semibold">Change your password</h2>
          <ChangePasswordForm />
        </section>
      </div>
    </>
  );
}
