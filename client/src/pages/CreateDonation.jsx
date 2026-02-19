import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { createDonation } from '../services/donationService';
import { FaUtensils, FaMapMarkerAlt, FaClock } from 'react-icons/fa';
import { toast } from 'react-toastify';


const CreateDonation = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        foodType: '',
        quantity: '',
        description: '',
        category: 'cooked-food',
        servings: '',
        perishable: true,
        expiryTime: '',
        pickupTimeStart: '',
        pickupTimeEnd: '',
        location: {
            address: '',
            coordinates: {
                lat: 19.076,
                lng: 72.8777,
            },
        },
        dietaryInfo: {
            vegetarian: false,
            vegan: false,
            glutenFree: false,
            containsNuts: false,
        },
        specialInstructions: '',
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData({
                ...formData,
                [parent]: {
                    ...formData[parent],
                    [child]: type === 'checkbox' ? checked : value,
                },
            });
        } else {
            setFormData({
                ...formData,
                [name]: type === 'checkbox' ? checked : value,
            });
        }
    };

    const handleLocationChange = (e) => {
        setFormData({
            ...formData,
            location: {
                ...formData.location,
                address: e.target.value,
            },
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await createDonation(formData);
            toast.success('Donation created successfully!');
            navigate('/donations/my-donations');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error creating donation');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-xl shadow-md p-8">
                    <div className="flex items-center mb-6">
                        <FaUtensils className="text-primary-600 text-3xl mr-3" />
                        <h1 className="text-3xl font-bold text-gray-900">
                            Create Food Donation
                        </h1>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Information */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Basic Information
                            </h2>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Food Type *
                                </label>
                                <input
                                    type="text"
                                    name="foodType"
                                    value={formData.foodType}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="e.g., Vegetable Biryani"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category *
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    >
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
                                        Quantity *
                                    </label>
                                    <input
                                        type="text"
                                        name="quantity"
                                        value={formData.quantity}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                        placeholder="e.g., 5 kg"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Servings *
                                    </label>
                                    <input
                                        type="number"
                                        name="servings"
                                        value={formData.servings}
                                        onChange={handleChange}
                                        required
                                        min="1"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                        placeholder="e.g., 20"
                                    />
                                </div>

                                <div className="flex items-center pt-8">
                                    <input
                                        type="checkbox"
                                        name="perishable"
                                        checked={formData.perishable}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-primary-600 rounded"
                                    />
                                    <label className="ml-2 text-sm font-medium text-gray-700">
                                        Perishable food
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    rows="4"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="Describe the food, its preparation, and any important details..."
                                />
                            </div>
                        </div>

                        {/* Time & Location */}
                        <div className="space-y-4 border-t pt-6">
                            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                                <FaClock className="mr-2 text-primary-600" />
                                Time Details
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Expiry Time *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="expiryTime"
                                        value={formData.expiryTime}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Pickup Start Time *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="pickupTimeStart"
                                        value={formData.pickupTimeStart}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Pickup End Time *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="pickupTimeEnd"
                                        value={formData.pickupTimeEnd}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                    <FaMapMarkerAlt className="mr-2 text-primary-600" />
                                    Pickup Address *
                                </label>
                                <input
                                    type="text"
                                    value={formData.location.address}
                                    onChange={handleLocationChange}
                                    required
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="Enter complete address for pickup..."
                                />
                            </div>
                        </div>

                        {/* Dietary Information */}
                        <div className="space-y-4 border-t pt-6">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Dietary Information
                            </h2>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        name="dietaryInfo.vegetarian"
                                        checked={formData.dietaryInfo.vegetarian}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-primary-600 rounded"
                                    />
                                    <span className="ml-2 text-sm text-gray-700">
                                        Vegetarian
                                    </span>
                                </label>

                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        name="dietaryInfo.vegan"
                                        checked={formData.dietaryInfo.vegan}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-primary-600 rounded"
                                    />
                                    <span className="ml-2 text-sm text-gray-700">Vegan</span>
                                </label>

                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        name="dietaryInfo.glutenFree"
                                        checked={formData.dietaryInfo.glutenFree}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-primary-600 rounded"
                                    />
                                    <span className="ml-2 text-sm text-gray-700">
                                        Gluten Free
                                    </span>
                                </label>

                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        name="dietaryInfo.containsNuts"
                                        checked={formData.dietaryInfo.containsNuts}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-primary-600 rounded"
                                    />
                                    <span className="ml-2 text-sm text-gray-700">
                                        Contains Nuts
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* Special Instructions */}
                        <div className="space-y-4 border-t pt-6">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Special Instructions (Optional)
                            </h2>

                            <textarea
                                name="specialInstructions"
                                value={formData.specialInstructions}
                                onChange={handleChange}
                                rows="3"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="Any special handling or pickup instructions..."
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="flex gap-4 pt-6">
                            <button
                                type="button"
                                onClick={() => navigate('/dashboard')}
                                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold disabled:opacity-50"
                            >
                                {loading ? 'Creating...' : 'Create Donation'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateDonation;