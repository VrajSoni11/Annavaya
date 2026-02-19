import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import Rating from '../components/Rating';
import { getRequest, approveRequest, rejectRequest, cancelRequest, rateRequest } from '../services/requestService';
import {
    FaClipboardList,
    FaUser,
    FaPhone,
    FaMapMarkerAlt,
    FaUtensils,
    FaClock,
    FaCheck,
    FaTimes,
    FaStar,
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const RequestDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [ratingData, setRatingData] = useState({
        rating: 0,
        review: ''
    });

    useEffect(() => {
        fetchRequest();
    }, [id]);

    const fetchRequest = async () => {
        try {
            setLoading(true);
            const data = await getRequest(id);
            setRequest(data.request);
        } catch (error) {
            toast.error('Error fetching request details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        if (window.confirm('Are you sure you want to approve this request?')) {
            try {
                await approveRequest(id);
                toast.success('Request approved successfully!');
                navigate('/requests');
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error approving request');
            }
        }
    };

    const handleRejectSubmit = async () => {
        try {
            await rejectRequest(id, rejectionReason);
            toast.success('Request rejected');
            setShowRejectModal(false);
            navigate('/requests');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error rejecting request');
        }
    };

    const handleCancel = async () => {
        if (window.confirm('Are you sure you want to cancel this request?')) {
            try {
                await cancelRequest(id);
                toast.success('Request cancelled');
                navigate('/requests');
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error cancelling request');
            }
        }
    };

    const handleRatingSubmit = async () => {
        if (ratingData.rating === 0) {
            toast.error('Please select a rating');
            return;
        }

        try {
            await rateRequest(id, ratingData);
            toast.success('Thank you for your rating!');
            setShowRatingModal(false);
            setRatingData({ rating: 0, review: '' });
            fetchRequest();
        } catch (error) {
            toast.error('Error submitting rating');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'rejected':
                return 'bg-red-100 text-red-800';
            case 'volunteer-assigned':
                return 'bg-blue-100 text-blue-800';
            case 'in-transit':
                return 'bg-purple-100 text-purple-800';
            case 'completed':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex items-center justify-center h-screen">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
                </div>
            </div>
        );
    }

    if (!request) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Request not found
                        </h2>
                    </div>
                </div>
            </div>
        );
    }

    const isDonor = user?.id === request.donor?._id;
    const isRecipient = user?.id === request.recipient?._id;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-xl shadow-md p-8">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center">
                            <FaClipboardList className="text-primary-600 text-3xl mr-3" />
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">
                                    Request Details
                                </h1>
                                <p className="text-gray-600">Request ID: {request._id.slice(-8)}</p>
                            </div>
                        </div>
                        <span
                            className={`px-4 py-2 rounded-full text-sm font-semibold capitalize ${getStatusColor(
                                request.status
                            )}`}
                        >
                            {request.status.replace('-', ' ')}
                        </span>
                    </div>

                    {/* Donation Info */}
                    <div className="mb-6 p-6 bg-gradient-to-r from-primary-50 to-primary-100 rounded-xl">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <FaUtensils className="mr-2 text-primary-600" />
                            Food Donation
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600">Food Type</p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {request.donation?.foodType}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Quantity</p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {request.donation?.quantity}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Servings</p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {request.donation?.servings} people
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Category</p>
                                <p className="text-lg font-semibold text-gray-900 capitalize">
                                    {request.donation?.category?.replace('-', ' ')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Request Information */}
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Request Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">People to Feed</p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {request.peopleToFeed}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1 flex items-center">
                                    <FaClock className="mr-2 text-primary-600" />
                                    Requested On
                                </p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {new Date(request.createdAt).toLocaleString('en-IN')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Message */}
                    {request.message && (
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">
                                Message from Recipient
                            </h2>
                            <div className="bg-gray-50 rounded-lg p-4">
                                <p className="text-gray-700">{request.message}</p>
                            </div>
                        </div>
                    )}

                    {/* Special Requirements */}
                    {request.specialRequirements && (
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">
                                Special Requirements
                            </h2>
                            <div className="bg-blue-50 rounded-lg p-4">
                                <p className="text-blue-800">{request.specialRequirements}</p>
                            </div>
                        </div>
                    )}

                    {/* Rejection Reason */}
                    {request.status === 'rejected' && request.rejectionReason && (
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">
                                Rejection Reason
                            </h2>
                            <div className="bg-red-50 rounded-lg p-4">
                                <p className="text-red-800">{request.rejectionReason}</p>
                            </div>
                        </div>
                    )}

                    {/* Donor Information */}
                    <div className="mb-6 border-t pt-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Donor Information
                        </h2>
                        <div className="space-y-3">
                            <div className="flex items-center text-gray-700">
                                <FaUser className="mr-3 text-primary-600 text-xl" />
                                <span className="font-semibold">{request.donor?.name}</span>
                            </div>
                            <div className="flex items-center text-gray-700">
                                <FaPhone className="mr-3 text-primary-600 text-xl" />
                                <span>{request.donor?.phone}</span>
                            </div>
                            <div className="flex items-start text-gray-700">
                                <FaMapMarkerAlt className="mr-3 text-primary-600 text-xl mt-1" />
                                <span>{request.donation?.location?.address}</span>
                            </div>
                        </div>
                    </div>

                    {/* Recipient Information */}
                    <div className="mb-6 border-t pt-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Recipient Information
                        </h2>
                        <div className="space-y-3">
                            <div className="flex items-center text-gray-700">
                                <FaUser className="mr-3 text-primary-600 text-xl" />
                                <span className="font-semibold">{request.recipient?.name}</span>
                            </div>
                            <div className="flex items-center text-gray-700">
                                <FaPhone className="mr-3 text-primary-600 text-xl" />
                                <span>{request.recipient?.phone}</span>
                            </div>
                            <div className="flex items-start text-gray-700">
                                <FaMapMarkerAlt className="mr-3 text-primary-600 text-xl mt-1" />
                                <span>
                                    {request.recipient?.address?.street},{' '}
                                    {request.recipient?.address?.city}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Volunteer Information */}
                    {request.volunteer && (
                        <div className="mb-6 border-t pt-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                Volunteer Information
                            </h2>
                            <div className="bg-green-50 rounded-lg p-4">
                                <div className="space-y-2">
                                    <div className="flex items-center text-green-800">
                                        <FaUser className="mr-3 text-xl" />
                                        <span className="font-semibold">{request.volunteer.name}</span>
                                    </div>
                                    <div className="flex items-center text-green-800">
                                        <FaPhone className="mr-3 text-xl" />
                                        <span>{request.volunteer.phone}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-6">
                        {/* Donor Actions */}
                        {isDonor && request.status === 'pending' && (
                            <>
                                <button
                                    onClick={handleApprove}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold text-lg"
                                >
                                    <FaCheck />
                                    Approve Request
                                </button>
                                <button
                                    onClick={() => setShowRejectModal(true)}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold text-lg"
                                >
                                    <FaTimes />
                                    Reject Request
                                </button>
                            </>
                        )}

                        {/* Recipient Actions */}
                        {isRecipient &&
                            ['pending', 'approved'].includes(request.status) && (
                                <button
                                    onClick={handleCancel}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold text-lg"
                                >
                                    <FaTimes />
                                    Cancel Request
                                </button>
                            )}

                        {/* Completed Status with Rating Button */}
                        {request.status === 'completed' && (
                            <div className="w-full space-y-3">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                                    <p className="text-green-800 font-semibold text-lg">
                                        ✅ This request has been completed successfully!
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowRatingModal(true)}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition font-semibold"
                                >
                                    <FaStar />
                                    Rate This Experience
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            Reject Request
                        </h2>

                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Reason for Rejection *
                            </label>
                            <textarea
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                rows="4"
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="Please provide a reason for rejection..."
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setRejectionReason('');
                                }}
                                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRejectSubmit}
                                disabled={!rejectionReason.trim()}
                                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold disabled:opacity-50"
                            >
                                Confirm Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rating Modal */}
            {showRatingModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            Rate Your Experience
                        </h2>

                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Your Rating
                            </label>
                            <Rating
                                value={ratingData.rating}
                                onChange={(value) => setRatingData({ ...ratingData, rating: value })}
                            />
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Review (Optional)
                            </label>
                            <textarea
                                value={ratingData.review}
                                onChange={(e) =>
                                    setRatingData({ ...ratingData, review: e.target.value })
                                }
                                rows="4"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="Share your experience..."
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowRatingModal(false);
                                    setRatingData({ rating: 0, review: '' });
                                }}
                                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRatingSubmit}
                                className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                            >
                                Submit Rating
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RequestDetails;