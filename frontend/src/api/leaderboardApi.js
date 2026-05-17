import api from './axiosConfig';

export const getLeaderboard = (params) => api.get('/leaderboard', { params });
