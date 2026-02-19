import api from './api';

// Get all donations
export const getAllDonations = async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/donations?${queryString}`);
    return response.data;
};

// Get single donation
export const getDonation = async (id) => {
    const response = await api.get(`/donations/${id}`);
    return response.data;
};

// Create donation
export const createDonation = async (donationData) => {
    const response = await api.post('/donations', donationData);
    return response.data;
};

// Update donation
export const updateDonation = async (id, donationData) => {
    const response = await api.put(`/donations/${id}`, donationData);
    return response.data;
};

// Delete donation
export const deleteDonation = async (id) => {
    const response = await api.delete(`/donations/${id}`);
    return response.data;
};

// Get my donations
export const getMyDonations = async () => {
    const response = await api.get('/donations/my/donations');
    return response.data;
};

// Claim donation
export const claimDonation = async (id) => {
    const response = await api.put(`/donations/${id}/claim`);
    return response.data;
};

// Get nearby donations
export const getNearbyDonations = async (lat, lng, distance) => {
    const response = await api.get(`/donations/nearby/${lat}/${lng}/${distance}`);
    return response.data;
};

// Get donation stats
export const getDonationStats = async () => {
    const response = await api.get('/donations/stats/overview');
    return response.data;
};