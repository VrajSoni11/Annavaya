import api from './api';

// Get my notifications
export const getMyNotifications = async () => {
  const response = await api.get('/notifications');
  return response.data;
};

// Mark as read
export const markAsRead = async (id) => {
  const response = await api.put(`/notifications/${id}/read`);
  return response.data;
};

// Mark all as read
export const markAllAsRead = async () => {
  const response = await api.put('/notifications/read-all');
  return response.data;
};

// Delete notification
export const deleteNotification = async (id) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};

// Delete all notifications
export const deleteAllNotifications = async () => {
  const response = await api.delete('/notifications/delete-all');
  return response.data;
};