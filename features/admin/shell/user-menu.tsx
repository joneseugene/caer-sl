import { Dropdown, Icon } from "@/components/ui";
import { logout } from "@/features/auth";
import { roleInfo } from "../users/roles";
import type { ShellUser } from "./shell-frame";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** The signed-in person's initials. Their name, email and role are in the dropdown. */
export function UserMenu({ user }: { user: ShellUser }) {
  return (
    <Dropdown
      label="Your account"
      trigger={initials(user.name)}
      triggerClassName="flex size-10 items-center justify-center rounded-full bg-blue-soft text-sm font-semibold text-blue"
    >
      <div className="border-b border-line px-4 py-3">
        <p className="break-words text-sm font-semibold">{user.name}</p>
        <p className="break-words text-sm text-muted">{user.email}</p>
        <p className="mt-1.5 text-[13px] font-medium text-blue">{roleInfo[user.role].name}</p>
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
