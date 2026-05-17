import api from './axiosConfig';

export const executeCode = (data) => api.post('/submissions/execute', data);
export const submitCode = (data) => api.post('/submissions', data);
export const getMySubmissions = (params) => api.get('/submissions/me', { params });
export const getSubmission = (id) => api.get(`/submissions/${id}`);
export const getSubmissionStatus = (id) => api.get(`/submissions/${id}/status`);
