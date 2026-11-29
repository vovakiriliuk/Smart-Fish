import { AxiosService } from './AxiosService'

export const AdminService = {
  getStats: () => AxiosService.get('/admin/stats'),
  getUsers: (params: Record<string, string | number>) =>
    AxiosService.get('/admin/users', { params }),
  setBan: (id: string, banned: boolean) => AxiosService.patch(`/users/${id}/ban`, { banned }),
  deleteUser: (id: string) => AxiosService.delete(`/users/${id}`),
}
