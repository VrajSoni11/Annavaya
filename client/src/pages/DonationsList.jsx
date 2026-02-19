import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import { getAllDonations } from '../services/donationService';
import {
    FaUtensils,
    FaMapMarkerAlt,
    FaClock,
    FaLeaf,
    FaSearch,
    FaFilter,
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const DonationsList = () => {
    const { user } = useSelector((state) => state.auth);
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [dietaryFilter, setDietaryFilter] = useState({
        vegetarian: false,
        vegan: false,
    });

    useEffect(() => {
        fetchDonations();
    }, [category, dietaryFilter]);

    const fetchDonations = async () => {
        try {
            setLoading(true);
            const params = {};

            if (search) params.search = search;
            if (category) params.category = category;
            if (dietaryFilter.vegetarian) params.vegetarian = 'true';
            if (dietaryFilter.vegan) params.vegan = 'true';

            const data = await getAllDonations(params);
            setDonations(data.donations || []);
        } catch (error) {
            toast.error('Error fetching donations');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchDonations();
    };

    const getTimeRemaining = (expiryTime) => {
        const now = new Date();
        const expiry = new Date(expiryTime);
        const diff = expiry - now;

        if (diff <= 0) return 'Expired';

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return `${hours}h ${minutes}m left`;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Browse Available Food
                    </h1>
                    <p className="text-gray-600">
                        Find and request food donations in your area
                    </p>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                    <form onSubmit={handleSearch} className="mb-4">
                        <div className="flex gap-4">
                            <div className="flex-1 relative">
                                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by food type..."
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                            >
                                Search
                            </button>
                        </div>
                    </form>

                    {/* Filters */}
                    <div className="flex flex-wrap gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <FaFilter className="inline mr-2" />
                                Category
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                            >
                                <option value="">All Categories</option>
                                <option value="cooked-food">Cooked Food</option>
                                <option value="raw-ingredients">Raw Ingredients</option>
                                <option value="packaged-food">Packaged Food</option>
                                <option value="baked-goods">Baked Goods</option>
                                <option value="beverages">Beverages</option>
                                <option value="others">Others</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Dietary Preferences
                            </label>
                            <div className="flex gap-4">
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={dietaryFilter.vegetarian}
                                        onChange={(e) =>
                                            setDietaryFilter({
                                                ...dietaryFilter,
                                                vegetarian: e.target.checked,
                                            })
                                        }
                                        className="mr-2"
                                    />
                                    <FaLeaf className="text-green-600 mr-1" />
                                    <span className="text-sm">Vegetarian</span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={dietaryFilter.vegan}
                                        onChange={(e) =>
                                            setDietaryFilter({
                                                ...dietaryFilter,
                                                vegan: e.target.checked,
                                            })
                                        }
                                        className="mr-2"
                                    />
                                    <FaLeaf className="text-green-700 mr-1" />
                                    <span className="text-sm">Vegan</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Donations Grid */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading donations...</p>
                    </div>
                ) : donations.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <FaUtensils className="text-gray-300 text-6xl mx-auto mb-4" />
                        <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                            No donations found
                        </h3>
                        <p className="text-gray-600">
                            Try adjusting your search filters or check back later
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {donations.map((donation) => (
                            <div
                                key={donation._id}
                                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow"
                            >
                                {/* Image */}
                                <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                                    <FaUtensils className="text-white text-6xl" />
                                </div>

                                {/* Content */}
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="text-xl font-bold text-gray-900">
                                            {donation.foodType}
                                        </h3>
                                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                                            {donation.category?.replace('-', ' ')}
                                        </span>
                                    </div>

                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                        {donation.description}
                                    </p>

                                    {/* Details */}
                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <FaUtensils className="mr-2 text-primary-600" />
                                            <span>
                                                {donation.quantity} • {donation.servings} servings
                                            </span>
                                        </div>

                                        <div className="flex items-center text-sm text-gray-600">
                                            <FaMapMarkerAlt className="mr-2 text-primary-600" />
                                            <span className="line-clamp-1">
                                                {donation.location?.address}
                                            </span>
                                        </div>

                                        <div className="flex items-center text-sm text-gray-600">
                                            <FaClock className="mr-2 text-primary-600" />
                                            <span>{getTimeRemaining(donation.expiryTime)}</span>
                                        </div>
                                    </div>

                                    {/* Dietary Info */}
                                    {(donation.dietaryInfo?.vegetarian ||
                                        donation.dietaryInfo?.vegan) && (
                                            <div className="flex gap-2 mb-4">
                                                {donation.dietaryInfo.vegetarian && (
                                                    <span className="flex items-center px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                                        <FaLeaf className="mr-1" />
                                                        Vegetarian
                                                    </span>
                                                )}
                                                {donation.dietaryInfo.vegan && (
                                                    <span className="flex items-center px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                                        <FaLeaf className="mr-1" />
                                                        Vegan
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                    {/* Donor Info */}
                                    <div className="border-t pt-4 mb-4">
                                        <p className="text-sm text-gray-600">
                                            <span className="font-semibold">Donor:</span>{' '}
                                            {donation.donor?.name}
                                        </p>
                                    </div>

                                    {/* Action Button */}
                                    <Link
                                        to={`/donations/${donation._id}`}
                                        className="block w-full text-center px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold"
                                    >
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

export default DonationsList;