import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getMyDonations } from '../services/donationService';
import { FaUtensils, FaEye, FaPlus } from 'react-icons/fa';
import { toast } from 'react-toastify';

const MyDonations = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchMyDonations();
    }, []);

    const fetchMyDonations = async () => {
        try {
            setLoading(true);
            const data = await getMyDonations();
            setDonations(data.donations || []);
        } catch (error) {
            toast.error('Error fetching donations');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredDonations =
        filter === 'all'
            ? donations
            : donations.filter((d) => d.status === filter);

    const getStatusColor = (status) => {
        switch (status) {
            case 'available':
                return 'bg-green-100 text-green-800';
            case 'claimed':
                return 'bg-blue-100 text-blue-800';
            case 'in-transit':
                return 'bg-yellow-100 text-yellow-800';
            case 'completed':
                return 'bg-gray-100 text-gray-800';
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">
                            My Donations
                        </h1>
                        <p className="text-gray-600">
                            Manage all your food donations in one place
                        </p>
                    </div>

                    <Link
                        to="/donations/create"
                        className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                    >
                        <FaPlus />
                        Create Donation
                    </Link>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-md p-4 mb-6">
                    <div className="flex flex-wrap gap-2">
                        {['all', 'available', 'claimed', 'in-transit', 'completed'].map(
                            (status) => (
                                <button
                                    key={status}
                                    onClick={() => setFilter(status)}
                                    className={`px-4 py-2 rounded-lg font-medium transition capitalize ${filter === status
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {status}
                                </button>
                            )
                        )}
                    </div>
                </div>

                {/* Donations List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading your donations...</p>
                    </div>
                ) : filteredDonations.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <FaUtensils className="text-gray-300 text-6xl mx-auto mb-4" />
                        <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                            No donations found
                        </h3>
                        <p className="text-gray-600 mb-6">
                            {filter === 'all'
                                ? "You haven't created any donations yet"
                                : `You don't have any ${filter} donations`}
                        </p>
                        <Link
                            to="/donations/create"
                            className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                        >
                            Create Your First Donation
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredDonations.map((donation) => (
                            <div
                                key={donation._id}
                                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h3 className="text-2xl font-bold text-gray-900">
                                                    {donation.foodType}
                                                </h3>
                                                <p className="text-gray-600 mt-1">
                                                    {donation.category?.replace('-', ' ')} •{' '}
                                                    {donation.quantity}
                                                </p>
                                            </div>
                                            <span
                                                className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${getStatusColor(
                                                    donation.status
                                                )}`}
                                            >
                                                {donation.status}
                                            </span>
                                        </div>

                                        <p className="text-gray-700 mb-4 line-clamp-2">
                                            {donation.description}
                                        </p>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                            <div>
                                                <p className="text-sm text-gray-500">Servings</p>
                                                <p className="font-semibold text-gray-900">
                                                    {donation.servings} people
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Created</p>
                                                <p className="font-semibold text-gray-900">
                                                    {new Date(donation.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Expiry</p>
                                                <p className="font-semibold text-gray-900">
                                                    {new Date(donation.expiryTime).toLocaleTimeString(
                                                        'en-IN',
                                                        { timeStyle: 'short' }
                                                    )}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Location</p>
                                                <p className="font-semibold text-gray-900 line-clamp-1">
                                                    {donation.location?.address?.split(',')[0]}
                                                </p>
                                            </div>
                                        </div>

                                        {donation.recipient && (
                                            <div className="bg-blue-50 rounded-lg p-3 mb-4">
                                                <p className="text-sm text-blue-800">
                                                    <span className="font-semibold">
                                                        Claimed by:
                                                    </span>{' '}
                                                    {donation.recipient.name}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-3 mt-4">
                                    <Link
                                        to={`/donations/${donation._id}`}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                                    >
                                        <FaEye />
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyDonations;