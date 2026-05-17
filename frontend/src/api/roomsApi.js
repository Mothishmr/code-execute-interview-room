import api from './axiosConfig';

export const createRoom = (data) => api.post('/rooms/create', data);
export const getRoom = (code) => api.get(`/rooms/${code}`);
export const closeRoom = (code) => api.delete(`/rooms/${code}`);
