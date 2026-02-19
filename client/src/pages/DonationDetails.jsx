import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import { getDonation, deleteDonation } from '../services/donationService';
import { createRequest } from '../services/requestService';
import {
    FaUtensils,
    FaMapMarkerAlt,
    FaClock,
    FaUser,
    FaPhone,
    FaEnvelope,
    FaLeaf,
    FaTrash,
    FaEdit,
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const DonationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [donation, setDonation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [requestData, setRequestData] = useState({
        message: '',
        peopleToFeed: '',
        specialRequirements: '',
    });

    useEffect(() => {
        fetchDonation();
    }, [id]);

    const fetchDonation = async () => {
        try {
            setLoading(true);
            const data = await getDonation(id);
            setDonation(data.donation);
        } catch (error) {
            toast.error('Error fetching donation details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this donation?')) {
            try {
                await deleteDonation(id);
                toast.success('Donation deleted successfully!');
                navigate('/donations/my-donations');
            } catch (error) {
                toast.error('Error deleting donation');
                console.error(error);
            }
        }
    };

    const handleRequestSubmit = async (e) => {
        e.preventDefault();

        try {
            await createRequest({
                donationId: id,
                ...requestData,
            });
            toast.success('Request sent successfully! Waiting for donor approval.');
            setShowRequestModal(false);
            navigate('/requests');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error sending request');
            console.error(error);
        }
    };

    const getTimeRemaining = (expiryTime) => {
        const now = new Date();
        const expiry = new Date(expiryTime);
        const diff = expiry - now;

        if (diff <= 0) return 'Expired';

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return `${hours}h ${minutes}m remaining`;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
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

    if (!donation) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Donation not found
                        </h2>
                    </div>
                </div>
            </div>
        );
    }

    const isDonor = user?.id === donation.donor?._id;
    const isRecipient = user?.role === 'recipient';

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Hero Image */}
                <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
                    <div className="h-64 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                        <FaUtensils className="text-white text-8xl" />
                    </div>
                </div>

                {/* Main Content */}
                <div className="bg-white rounded-xl shadow-md p-8">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-900 mb-2">
                                {donation.foodType}
                            </h1>
                            <span
                                className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${donation.status === 'available'
                                        ? 'bg-green-100 text-green-800'
                                        : donation.status === 'claimed'
                                            ? 'bg-blue-100 text-blue-800'
                                            : donation.status === 'completed'
                                                ? 'bg-gray-100 text-gray-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                    }`}
                            >
                                {donation.status}
                            </span>
                        </div>

                        {/* Action Buttons for Donor */}
                        {isDonor && (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => navigate(`/donations/edit/${id}`)}
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center gap-2"
                                >
                                    <FaEdit />
                                    Edit
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
                                >
                                    <FaTrash />
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">
                            Description
                        </h2>
                        <p className="text-gray-700 leading-relaxed">
                            {donation.description}
                        </p>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-1">
                                    Category
                                </h3>
                                <p className="text-gray-900 capitalize">
                                    {donation.category?.replace('-', ' ')}
                                </p>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-1">
                                    Quantity
                                </h3>
                                <p className="text-gray-900">{donation.quantity}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-1">
                                    Servings
                                </h3>
                                <p className="text-gray-900">
                                    {donation.servings} people
                                </p>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-1">
                                    Perishable
                                </h3>
                                <p className="text-gray-900">
                                    {donation.perishable ? 'Yes' : 'No'}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-1 flex items-center">
                                    <FaClock className="mr-2 text-primary-600" />
                                    Time Remaining
                                </h3>
                                <p className="text-gray-900 font-semibold">
                                    {getTimeRemaining(donation.expiryTime)}
                                </p>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-1">
                                    Expiry Time
                                </h3>
                                <p className="text-gray-900">
                                    {formatDate(donation.expiryTime)}
                                </p>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 mb-1">
                                    Pickup Time
                                </h3>
                                <p className="text-gray-900">
                                    {formatDate(donation.pickupTimeStart)} -{' '}
                                    {new Date(donation.pickupTimeEnd).toLocaleTimeString(
                                        'en-IN',
                                        { timeStyle: 'short' }
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Dietary Info */}
                    {(donation.dietaryInfo?.vegetarian ||
                        donation.dietaryInfo?.vegan ||
                        donation.dietaryInfo?.glutenFree) && (
                            <div className="mb-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-3">
                                    Dietary Information
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {donation.dietaryInfo.vegetarian && (
                                        <span className="flex items-center px-3 py-2 bg-green-100 text-green-800 rounded-lg">
                                            <FaLeaf className="mr-2" />
                                            Vegetarian
                                        </span>
                                    )}
                                    {donation.dietaryInfo.vegan && (
                                        <span className="flex items-center px-3 py-2 bg-green-100 text-green-800 rounded-lg">
                                            <FaLeaf className="mr-2" />
                                            Vegan
                                        </span>
                                    )}
                                    {donation.dietaryInfo.glutenFree && (
                                        <span className="px-3 py-2 bg-blue-100 text-blue-800 rounded-lg">
                                            Gluten Free
                                        </span>
                                    )}
                                    {donation.dietaryInfo.containsNuts && (
                                        <span className="px-3 py-2 bg-red-100 text-red-800 rounded-lg">
                                            Contains Nuts
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                    {/* Location */}
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-3 flex items-center">
                            <FaMapMarkerAlt className="mr-2 text-primary-600" />
                            Pickup Location
                        </h2>
                        <p className="text-gray-700">{donation.location?.address}</p>
                    </div>

                    {/* Special Instructions */}
                    {donation.specialInstructions && (
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">
                                Special Instructions
                            </h2>
                            <p className="text-gray-700">{donation.specialInstructions}</p>
                        </div>
                    )}

                    {/* Donor Information */}
                    <div className="border-t pt-6 mb-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                            Donor Information
                        </h2>
                        <div className="space-y-2">
                            <div className="flex items-center text-gray-700">
                                <FaUser className="mr-3 text-primary-600" />
                                <span className="font-semibold">{donation.donor?.name}</span>
                            </div>
                            <div className="flex items-center text-gray-700">
                                <FaPhone className="mr-3 text-primary-600" />
                                <span>{donation.donor?.phone}</span>
                            </div>
                            <div className="flex items-center text-gray-700">
                                <FaEnvelope className="mr-3 text-primary-600" />
                                <span>{donation.donor?.email}</span>
                            </div>
                        </div>
                    </div>

                    {/* Request Button for Recipients */}
                    {isRecipient && donation.status === 'available' && (
                        <button
                            onClick={() => setShowRequestModal(true)}
                            className="w-full py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold text-lg"
                        >
                            Request This Donation
                        </button>
                    )}

                    {/* Already Claimed Message */}
                    {donation.status === 'claimed' && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                            <p className="text-blue-800 font-semibold">
                                This donation has been claimed and is awaiting delivery
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Request Modal */}
            {showRequestModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            Request Donation
                        </h2>

                        <form onSubmit={handleRequestSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    How many people do you need to feed?
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    value={requestData.peopleToFeed}
                                    onChange={(e) =>
                                        setRequestData({
                                            ...requestData,
                                            peopleToFeed: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="e.g., 50"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Message to Donor
                                </label>
                                <textarea
                                    required
                                    rows="4"
                                    value={requestData.message}
                                    onChange={(e) =>
                                        setRequestData({
                                            ...requestData,
                                            message: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="Tell the donor about your organization and why you need this food..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Special Requirements (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={requestData.specialRequirements}
                                    onChange={(e) =>
                                        setRequestData({
                                            ...requestData,
                                            specialRequirements: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="e.g., Need vegetarian only"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowRequestModal(false)}
                                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                                >
                                    Send Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DonationDetails;