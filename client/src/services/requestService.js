import api from './api';

// Create request
export const createRequest = async (requestData) => {
  const response = await api.post('/requests', requestData);
  return response.data;
};

// Get my requests
export const getMyRequests = async (status = '') => {
  const response = await api.get(`/requests?status=${status}`);
  return response.data;
};

// Get single request
export const getRequest = async (id) => {
  const response = await api.get(`/requests/${id}`);
  return response.data;
};

// Approve request
export const approveRequest = async (id) => {
  const response = await api.put(`/requests/${id}/approve`);
  return response.data;
};

// Reject request
export const rejectRequest = async (id, rejectionReason) => {
  const response = await api.put(`/requests/${id}/reject`, { rejectionReason });
  return response.data;
};

// Accept delivery (volunteer)
export const acceptDelivery = async (id) => {
  const response = await api.put(`/requests/${id}/accept-delivery`);
  return response.data;
};

// Complete delivery
export const completeDelivery = async (id) => {
  const response = await api.put(`/requests/${id}/complete`);
  return response.data;
};

// Cancel request
export const cancelRequest = async (id) => {
  const response = await api.put(`/requests/${id}/cancel`);
  return response.data;
};

// Get available deliveries
export const getAvailableDeliveries = async () => {
  const response = await api.get('/requests/available/deliveries');
  return response.data;
};

// Rate request
export const rateRequest = async (id, ratingData) => {
  const response = await api.put(`/requests/${id}/rate`, ratingData);
  return response.data;
};