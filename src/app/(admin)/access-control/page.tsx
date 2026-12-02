import { getAzureRoleMappings } from '@/lib/auth/azure'

export default function AccessControlPage() {
  const mappings = getAzureRoleMappings()

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Access Control</h1>
        <p className="text-sm text-muted-foreground">
          User access is managed in Microsoft Entra ID. Add users to the groups
          below to assign application roles.
        </p>
      </div>

      <div className="rounded-xl border bg-white shadow-sm">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold">Group Mapping</h2>
          <p className="text-sm text-muted-foreground">
            The `admin` mapping is treated as full-access and owner-level
            access inside the application.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-6 py-3 font-medium text-slate-600">Role</th>
                <th className="px-6 py-3 font-medium text-slate-600">
                  Microsoft Group
                </th>
                <th className="px-6 py-3 font-medium text-slate-600">
                  Description
                </th>
              </tr>
            </thead>

            <tbody>
              {mappings.map((mapping) => (
                <tr key={mapping.role} className="border-t align-top">
                  <td className="px-6 py-4 font-medium uppercase tracking-wide text-slate-700">
                    {mapping.role.replace(/[_-]/g, ' ')}
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-700">
                    {mapping.groupName}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {mapping.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50 px-6 py-4 text-sm text-blue-950">
        Supabase user creation, invitations, OTP, and password management are no
        longer used for app sign-in. Provision users in Microsoft Entra ID and
        manage access through the mapped groups.
      </div>
    </div>
  )
}
