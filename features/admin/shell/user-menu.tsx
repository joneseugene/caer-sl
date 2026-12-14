import { Dropdown, Icon } from "@/components/ui";
import { logout } from "@/features/auth";
import type { ShellAdmin } from "./shell-frame";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** The signed-in admin's initials. Their name and email are in the dropdown. */
export function UserMenu({ admin }: { admin: ShellAdmin }) {
  return (
    <Dropdown
      label="Your account"
      trigger={initials(admin.name)}
      triggerClassName="flex size-10 items-center justify-center rounded-full bg-blue-soft text-sm font-semibold text-blue"
    >
      <div className="border-b border-line px-4 py-3">
        <p className="break-words text-sm font-semibold">{admin.name}</p>
        <p className="break-words text-sm text-muted">{admin.email}</p>
      </div>
      <form action={logout} className="p-1.5">
        <button
          type="submit"
          className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm font-medium hover:bg-surface focus-visible:outline-3 focus-visible:outline-blue"
        >
          <Icon name="logout" size={18} />
          Sign out
        </button>
      </form>
    </Dropdown>
  );
}
