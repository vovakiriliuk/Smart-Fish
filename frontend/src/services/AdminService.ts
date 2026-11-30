import { AxiosService } from './AxiosService'
import type {
  AdminStatsResponse,
  AdminUserItem,
  AdminUsersQueryParams,
  AdminUsersResponse,
} from '../types/interfaces/admin.interface'

export const AdminService = {
  getStats: () => AxiosService.get<AdminStatsResponse>('/admin/stats'),
  getUsers: (params: AdminUsersQueryParams) =>
    AxiosService.get<AdminUsersResponse>('/admin/users', { params }),
  setBan: (id: string, banned: boolean) =>
    AxiosService.patch<AdminUserItem>(`/admin/users/${id}/ban`, { banned }),
  deleteUser: (id: string) => AxiosService.delete<{ message: string }>(`/admin/users/${id}`),
}
