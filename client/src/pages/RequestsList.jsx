import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import { getMyRequests, approveRequest, rejectRequest, cancelRequest } from '../services/requestService';
import { FaClipboardList, FaCheck, FaTimes, FaEye, FaClock } from 'react-icons/fa';
import { toast } from 'react-toastify';

const RequestsList = () => {
    const { user } = useSelector((state) => state.auth);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const data = await getMyRequests();
            setRequests(data.requests || []);
        } catch (error) {
            toast.error('Error fetching requests');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (requestId) => {
        if (window.confirm('Are you sure you want to approve this request?')) {
            try {
                await approveRequest(requestId);
                toast.success('Request approved! Waiting for volunteer assignment.');
                fetchRequests();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error approving request');
            }
        }
    };

    const handleRejectClick = (request) => {
        setSelectedRequest(request);
        setShowRejectModal(true);
    };

    const handleRejectSubmit = async () => {
        try {
            await rejectRequest(selectedRequest._id, rejectionReason);
            toast.success('Request rejected');
            setShowRejectModal(false);
            setRejectionReason('');
            fetchRequests();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error rejecting request');
        }
    };

    const handleCancel = async (requestId) => {
        if (window.confirm('Are you sure you want to cancel this request?')) {
            try {
                await cancelRequest(requestId);
                toast.success('Request cancelled');
                fetchRequests();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error cancelling request');
            }
        }
    };

    const filteredRequests =
        filter === 'all'
            ? requests
            : requests.filter((r) => r.status === filter);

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
            case 'cancelled':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        {user?.role === 'donor' ? 'Food Requests' : 'My Requests'}
                    </h1>
                    <p className="text-gray-600">
                        {user?.role === 'donor'
                            ? 'Review and manage requests for your donations'
                            : 'Track your food requests and their status'}
                    </p>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-md p-4 mb-6">
                    <div className="flex flex-wrap gap-2">
                        {['all', 'pending', 'approved', 'volunteer-assigned', 'completed', 'rejected'].map(
                            (status) => (
                                <button
                                    key={status}
                                    onClick={() => setFilter(status)}
                                    className={`px-4 py-2 rounded-lg font-medium transition capitalize ${filter === status
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {status.replace('-', ' ')}
                                </button>
                            )
                        )}
                    </div>
                </div>

                {/* Requests List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading requests...</p>
                    </div>
                ) : filteredRequests.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <FaClipboardList className="text-gray-300 text-6xl mx-auto mb-4" />
                        <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                            No requests found
                        </h3>
                        <p className="text-gray-600">
                            {filter === 'all'
                                ? user?.role === 'donor'
                                    ? "You haven't received any requests yet"
                                    : "You haven't made any requests yet"
                                : `No ${filter} requests`}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {filteredRequests.map((request) => (
                            <div
                                key={request._id}
                                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                            {request.donation?.foodType}
                                        </h3>
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold capitalize ${getStatusColor(
                                                request.status
                                            )}`}
                                        >
                                            {request.status.replace('-', ' ')}
                                        </span>
                                    </div>
                                    <FaClock className="text-gray-400 text-2xl" />
                                </div>

                                {/* Request Details */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                    <div>
                                        <p className="text-sm text-gray-500">People to Feed</p>
                                        <p className="font-semibold text-gray-900">
                                            {request.peopleToFeed}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Quantity</p>
                                        <p className="font-semibold text-gray-900">
                                            {request.donation?.quantity}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Requested On</p>
                                        <p className="font-semibold text-gray-900">
                                            {new Date(request.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {user?.role === 'donor' ? 'Requested By' : 'Donor'}
                                        </p>
                                        <p className="font-semibold text-gray-900">
                                            {user?.role === 'donor'
                                                ? request.recipient?.name
                                                : request.donor?.name}
                                        </p>
                                    </div>
                                </div>

                                {/* Message */}
                                {request.message && (
                                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                                        <p className="text-sm text-gray-500 mb-1">Message:</p>
                                        <p className="text-gray-700">{request.message}</p>
                                    </div>
                                )}

                                {/* Special Requirements */}
                                {request.specialRequirements && (
                                    <div className="bg-blue-50 rounded-lg p-4 mb-4">
                                        <p className="text-sm text-blue-600 mb-1">
                                            Special Requirements:
                                        </p>
                                        <p className="text-blue-800">{request.specialRequirements}</p>
                                    </div>
                                )}

                                {/* Rejection Reason */}
                                {request.status === 'rejected' && request.rejectionReason && (
                                    <div className="bg-red-50 rounded-lg p-4 mb-4">
                                        <p className="text-sm text-red-600 mb-1">Rejection Reason:</p>
                                        <p className="text-red-800">{request.rejectionReason}</p>
                                    </div>
                                )}

                                {/* Volunteer Info */}
                                {request.volunteer && (
                                    <div className="bg-green-50 rounded-lg p-4 mb-4">
                                        <p className="text-sm text-green-600 mb-1">
                                            Volunteer Assigned:
                                        </p>
                                        <p className="text-green-800 font-semibold">
                                            {request.volunteer.name} - {request.volunteer.phone}
                                        </p>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                    <Link
                                        to={`/requests/${request._id}`}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                                    >
                                        <FaEye />
                                        View Details
                                    </Link>

                                    {/* Donor Actions */}
                                    {user?.role === 'donor' && request.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => handleApprove(request._id)}
                                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                                            >
                                                <FaCheck />
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleRejectClick(request)}
                                                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
                                            >
                                                <FaTimes />
                                                Reject
                                            </button>
                                        </>
                                    )}

                                    {/* Recipient Actions */}
                                    {user?.role === 'recipient' &&
                                        ['pending', 'approved'].includes(request.status) && (
                                            <button
                                                onClick={() => handleCancel(request._id)}
                                                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold"
                                            >
                                                <FaTimes />
                                                Cancel
                                            </button>
                                        )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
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
                                placeholder="Please provide a reason..."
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
                                Reject Request
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RequestsList;