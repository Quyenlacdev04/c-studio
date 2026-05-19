import api from './api';

export const fileService = {
  getByProject: (projectId, params) => api.get(`/projects/${projectId}/files`, { params }),
  upload: (projectId, formData, onProgress) =>
    api.post(`/projects/${projectId}/files`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress,
    }),
  delete: (id) => api.delete(`/files/${id}`),
};
