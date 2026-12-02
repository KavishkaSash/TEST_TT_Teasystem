"use client"
import React, { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

type Mode = "invite" | "create"

export interface AddUserDialogProps {
    open: boolean
    onClose: () => void
    onSubmit: (payload: { email: string; mode: Mode; password?: string }) => Promise<void> | void
    initialEmail?: string
    initialMode?: Mode
    isSubmitting?: boolean
}

export default function AddUserDialog({
    open,
    onClose,
    onSubmit,
    initialEmail = "",
    initialMode = "invite",
    isSubmitting = false,
}: AddUserDialogProps) {
    const [email, setEmail] = useState(initialEmail)
    const [mode, setMode] = useState<Mode>(initialMode)
    const [password, setPassword] = useState("")

    // Reset form when dialog opens/closes
    useEffect(() => {
        if (open) {
            setEmail(initialEmail)
            setMode(initialMode)
            setPassword("")
        }
    }, [open, initialEmail, initialMode])

    const handleSubmit = async () => {
        await onSubmit({ email, mode, password: mode === "create" ? password : undefined })
        onClose()
    }

    if (!open) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 space-y-4"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-user-title"
            >
                <h2 id="add-user-title" className="text-lg font-semibold">Add User</h2>
                <p className="text-sm text-gray-500">
                    Invite a new team member or create an account with a temporary password.
                </p>

                <div className="grid gap-4 md:grid-cols-3">
                    <input
                        className="rounded-lg border px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                        type="email"
                        placeholder="email@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <select
                        className="rounded-lg border px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={mode}
                        onChange={(e) => setMode(e.target.value as Mode)}
                    >
                        <option value="invite">Send invite email</option>
                        <option value="create">Create with password</option>
                    </select>
                    <input
                        className="rounded-lg border px-3 py-2 w-full disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        type="password"
                        placeholder="temporary password"
                        disabled={mode !== "create"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <Button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg border bg-white text-gray-700 hover:bg-gray-50"
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="bg-[#875A7B] text-white hover:bg-[#875A7B]/90"
                        disabled={isSubmitting || !email || (mode === "create" && !password)}
                    >
                        {isSubmitting ? "Adding..." : "Add User"}
                    </Button>
                </div>
            </div>
        </div>
    )
}
