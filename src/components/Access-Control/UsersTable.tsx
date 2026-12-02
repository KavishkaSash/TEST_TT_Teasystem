import React from 'react'
import { UsersTableProps } from './types/user-add-types'


function UsersTable({ rows, roles, setRows, setRole }: UsersTableProps) {
    return (
        <div><div className="rounded-2xl border bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                    <thead className="bg-gray-100 sticky top-0 z-10">
                        <tr className="text-left text-gray-700">
                            <th className="p-4 font-medium">Email</th>
                            <th className="p-4 font-medium">Role</th>
                            <th className="p-4 font-medium">Providers</th>
                            <th className="p-4 font-medium">Created</th>
                            <th className="p-4 font-medium">Last sign-in</th>
                            <th className="p-4 font-medium">Confirmed</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {rows.map((u) => (
                            <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                                <td className="p-4">{u.email ?? <span className="text-gray-400 italic">(no email)</span>}</td>
                                <td className="p-4">
                                    <select
                                        className="rounded-md border px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        value={u.role_id ?? ""}
                                        onChange={async (e) => {
                                            const v = e.target.value
                                            const next = v === "" ? null : Number(v)
                                            await setRole(u.id, next)
                                            setRows((prev) =>
                                                prev.map((r) => (r.id === u.id ? { ...r, role_id: next } : r))
                                            )
                                        }}
                                    >
                                        <option value="">Unassigned</option>
                                        {roles.map((r) => (
                                            <option key={r.id} value={r.id}>
                                                {r.name}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                                <td className="p-4">
                                    {u.providers.length > 0 ? (
                                        <div className="flex flex-wrap gap-1">
                                            {u.providers.map((p) => (
                                                <span
                                                    key={p}
                                                    className="inline-block rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700"
                                                >
                                                    {p}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        "—"
                                    )}
                                </td>
                                <td className="p-4 whitespace-nowrap">{new Date(u.created_at).toLocaleString()}</td>
                                <td className="p-4 whitespace-nowrap">
                                    {u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString() : "—"}
                                </td>
                                <td className="p-4">
                                    {u.confirmed_at ? (
                                        <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                                            Confirmed
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
                                            Pending
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div></div>
    )
}

export default UsersTable