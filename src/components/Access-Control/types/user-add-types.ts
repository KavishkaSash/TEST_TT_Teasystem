export type UserRow = {
    id: string
    email: string | null
    phone?: string | null
    created_at: string
    last_sign_in_at: string | null
    confirmed_at: string | null
    providers: string[]
    role_id?: number | null
}

export type Role = { id: number; name: string }

export interface UsersTableProps {
    rows: UserRow[]
    roles: Role[]
    setRows: React.Dispatch<React.SetStateAction<UserRow[]>>
    setRole: (userId: string, roleId: number | null) => Promise<void>
}