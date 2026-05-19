import api from './api';

export const commentService = {
  getByProject: (projectId) => api.get(`/projects/${projectId}/comments`),
  create: (projectId, data) => api.post(`/projects/${projectId}/comments`, data),
  update: (id, data) => api.put(`/comments/${id}`, data),
  delete: (id) => api.delete(`/comments/${id}`),
};

export const notificationService = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getEditors: () => api.get('/users/editors'),
  updateMe: (data) => api.put('/users/me', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  toggleActive: (id) => api.patch(`/users/${id}/toggle-active`),
  update: (id, data) => api.put(`/users/${id}`, data),
};
