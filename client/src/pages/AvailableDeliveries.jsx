import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getAvailableDeliveries, acceptDelivery } from '../services/requestService';
import { FaTruck, FaMapMarkerAlt, FaClock, FaUtensils } from 'react-icons/fa';
import { toast } from 'react-toastify';

const AvailableDeliveries = () => {
    const navigate = useNavigate();
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDeliveries();
    }, []);

    const fetchDeliveries = async () => {
        try {
            setLoading(true);
            const data = await getAvailableDeliveries();
            setDeliveries(data.requests || []);
        } catch (error) {
            toast.error('Error fetching deliveries');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (requestId) => {
        if (
            window.confirm(
                'Are you sure you want to accept this delivery? You will be responsible for picking up and delivering the food.'
            )
        ) {
            try {
                await acceptDelivery(requestId);
                toast.success('Delivery accepted! Please pick up the food soon.');
                navigate('/my-deliveries');
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error accepting delivery');
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Available Deliveries
                    </h1>
                    <p className="text-gray-600">
                        Accept delivery tasks and help transport food to those in need
                    </p>
                </div>

                {/* Deliveries List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading available deliveries...</p>
                    </div>
                ) : deliveries.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <FaTruck className="text-gray-300 text-6xl mx-auto mb-4" />
                        <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                            No deliveries available
                        </h3>
                        <p className="text-gray-600">
                            Check back later for new delivery opportunities
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {deliveries.map((delivery) => (
                            <div
                                key={delivery._id}
                                className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition"
                            >
                                {/* Food Info */}
                                <div className="mb-4">
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                        {delivery.donation?.foodType}
                                    </h3>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                        <span className="flex items-center">
                                            <FaUtensils className="mr-1 text-primary-600" />
                                            {delivery.donation?.quantity}
                                        </span>
                                        <span>•</span>
                                        <span>{delivery.donation?.servings} servings</span>
                                    </div>
                                </div>

                                {/* Pickup Location */}
                                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                                    <p className="text-sm font-semibold text-blue-800 mb-2 flex items-center">
                                        <FaMapMarkerAlt className="mr-2" />
                                        Pickup Location
                                    </p>
                                    <p className="text-sm text-blue-900">
                                        {delivery.donation?.location?.address}
                                    </p>
                                    <p className="text-sm text-blue-700 mt-2">
                                        <span className="font-semibold">Donor:</span>{' '}
                                        {delivery.donor?.name} - {delivery.donor?.phone}
                                    </p>
                                </div>

                                {/* Delivery Location */}
                                <div className="mb-4 p-4 bg-green-50 rounded-lg">
                                    <p className="text-sm font-semibold text-green-800 mb-2 flex items-center">
                                        <FaMapMarkerAlt className="mr-2" />
                                        Delivery Location
                                    </p>
                                    <p className="text-sm text-green-900">
                                        {delivery.recipient?.address?.street},{' '}
                                        {delivery.recipient?.address?.city}
                                    </p>
                                    <p className="text-sm text-green-700 mt-2">
                                        <span className="font-semibold">Recipient:</span>{' '}
                                        {delivery.recipient?.name} - {delivery.recipient?.phone}
                                    </p>
                                </div>

                                {/* Time Info */}
                                <div className="mb-4 flex items-center text-sm text-gray-600">
                                    <FaClock className="mr-2 text-primary-600" />
                                    <span>
                                        Pickup:{' '}
                                        {new Date(
                                            delivery.donation?.pickupTimeStart
                                        ).toLocaleString('en-IN', {
                                            dateStyle: 'short',
                                            timeStyle: 'short',
                                        })}
                                    </span>
                                </div>

                                {/* People to Feed */}
                                <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
                                    <p className="text-sm text-yellow-800">
                                        <span className="font-semibold">Feeding:</span>{' '}
                                        {delivery.peopleToFeed} people
                                    </p>
                                </div>

                                {/* Accept Button */}
                                <button
                                    onClick={() => handleAccept(delivery._id)}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold text-lg"
                                >
                                    <FaTruck />
                                    Accept Delivery
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AvailableDeliveries;