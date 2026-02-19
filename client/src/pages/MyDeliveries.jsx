import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getMyRequests, completeDelivery } from '../services/requestService';
import { FaTruck, FaCheck, FaMapMarkerAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const MyDeliveries = () => {
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyDeliveries();
    }, []);

    const fetchMyDeliveries = async () => {
        try {
            setLoading(true);
            const data = await getMyRequests();
            setDeliveries(data.requests || []);
        } catch (error) {
            toast.error('Error fetching deliveries');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async (requestId) => {
        if (
            window.confirm(
                'Have you successfully delivered the food? This action cannot be undone.'
            )
        ) {
            try {
                await completeDelivery(requestId);
                toast.success('🎉 Delivery marked as completed! Great work!');
                fetchMyDeliveries();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error completing delivery');
            }
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'volunteer-assigned':
                return 'bg-blue-100 text-blue-800';
            case 'in-transit':
                return 'bg-purple-100 text-purple-800';
            case 'completed':
                return 'bg-green-100 text-green-800';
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
                            My Deliveries
                        </h1>
                        <p className="text-gray-600">
                            Track and manage your assigned deliveries
                        </p>
                    </div>

                    <Link
                        to="/deliveries"
                        className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                    >
                        Browse Available
                    </Link>
                </div>

                {/* Deliveries List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading your deliveries...</p>
                    </div>
                ) : deliveries.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <FaTruck className="text-gray-300 text-6xl mx-auto mb-4" />
                        <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                            No deliveries yet
                        </h3>
                        <p className="text-gray-600 mb-6">
                            You haven't accepted any delivery tasks yet
                        </p>
                        <Link
                            to="/deliveries"
                            className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                        >
                            View Available Deliveries
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {deliveries.map((delivery) => (
                            <div
                                key={delivery._id}
                                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                            {delivery.donation?.foodType}
                                        </h3>
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold capitalize ${getStatusColor(
                                                delivery.status
                                            )}`}
                                        >
                                            {delivery.status.replace('-', ' ')}
                                        </span>
                                    </div>
                                    <FaTruck className="text-primary-600 text-3xl" />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    {/* Pickup Info */}
                                    <div className="p-4 bg-blue-50 rounded-lg">
                                        <p className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
                                            <FaMapMarkerAlt className="mr-2" />
                                            Pickup From
                                        </p>
                                        <p className="text-sm text-blue-900 mb-2">
                                            {delivery.donation?.location?.address}
                                        </p>
                                        <p className="text-sm text-blue-700">
                                            <span className="font-semibold">Donor:</span>{' '}
                                            {delivery.donor?.name}
                                        </p>
                                        <p className="text-sm text-blue-700">
                                            <span className="font-semibold">Phone:</span>{' '}
                                            {delivery.donor?.phone}
                                        </p>
                                    </div>

                                    {/* Delivery Info */}
                                    <div className="p-4 bg-green-50 rounded-lg">
                                        <p className="text-sm font-semibold text-green-800 mb-3 flex items-center">
                                            <FaMapMarkerAlt className="mr-2" />
                                            Deliver To
                                        </p>
                                        <p className="text-sm text-green-900 mb-2">
                                            {delivery.recipient?.address?.street},{' '}
                                            {delivery.recipient?.address?.city}
                                        </p>
                                        <p className="text-sm text-green-700">
                                            <span className="font-semibold">Recipient:</span>{' '}
                                            {delivery.recipient?.name}
                                        </p>
                                        <p className="text-sm text-green-700">
                                            <span className="font-semibold">Phone:</span>{' '}
                                            {delivery.recipient?.phone}
                                        </p>
                                    </div>
                                </div>

                                {/* Delivery Details */}
                                <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="text-sm text-gray-500">Quantity</p>
                                        <p className="font-semibold text-gray-900">
                                            {delivery.donation?.quantity}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Servings</p>
                                        <p className="font-semibold text-gray-900">
                                            {delivery.donation?.servings} people
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Feeding</p>
                                        <p className="font-semibold text-gray-900">
                                            {delivery.peopleToFeed} people
                                        </p>
                                    </div>
                                </div>

                                {/* Action Button */}
                                {['volunteer-assigned', 'in-transit'].includes(
                                    delivery.status
                                ) && (
                                        <button
                                            onClick={() => handleComplete(delivery._id)}
                                            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold text-lg"
                                        >
                                            <FaCheck />
                                            Mark as Delivered
                                        </button>
                                    )}

                                {delivery.status === 'completed' && (
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                        <p className="text-green-800 font-semibold">
                                            ✅ Delivery Completed! Thank you for your service!
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyDeliveries;