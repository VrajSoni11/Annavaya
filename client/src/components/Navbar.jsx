import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { FaUtensils, FaBell, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Navbar = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully!');
        navigate('/');
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/dashboard" className="flex items-center">
                        <img
                            src="/design.png"
                            alt="Annavaya Logo"
                            className="h-10 w-10 mr-2"
                        />
                        <img
                            src="/textt.png"
                            alt="Annavaya Text"
                            className="h-10 w-100 mr-2"
                        />
                    </Link>

                    {/* Navigation Links */}
                    <div className="flex items-center space-x-6">
                        <Link
                            to="/dashboard"
                            className="text-gray-700 hover:text-primary-600 font-medium transition"
                        >
                            Dashboard
                        </Link>


                        {user?.role === 'donor' && (
                            <>
                                <Link
                                    to="/donations/create"
                                    className="text-gray-700 hover:text-primary-600 font-medium transition"
                                >
                                    Create Donation
                                </Link>
                                <Link
                                    to="/donations/my-donations"
                                    className="text-gray-700 hover:text-primary-600 font-medium transition"
                                >
                                    My Donations
                                </Link>
                            </>
                        )}

                        {user?.role === 'recipient' && (
                            <>
                                <Link
                                    to="/donations"
                                    className="text-gray-700 hover:text-primary-600 font-medium transition"
                                >
                                    Browse Food
                                </Link>
                                <Link
                                    to="/requests"
                                    className="text-gray-700 hover:text-primary-600 font-medium transition"
                                >
                                    My Requests
                                </Link>
                            </>
                        )}

                        {user?.role === 'volunteer' && (
                            <>
                                <Link
                                    to="/deliveries"
                                    className="text-gray-700 hover:text-primary-600 font-medium transition"
                                >
                                    Available Deliveries
                                </Link>
                                <Link
                                    to="/my-deliveries"
                                    className="text-gray-700 hover:text-primary-600 font-medium transition"
                                >
                                    My Deliveries
                                </Link>
                            </>
                        )}

                        {/* Notifications */}
                        <Link
                            to="/notifications"
                            className="text-gray-700 hover:text-primary-600 relative"
                        >
                            <FaBell className="text-xl" />
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                                3
                            </span>
                        </Link>

                        {/* Profile Dropdown */}
                        <div className="relative group">
                            <button className="flex items-center space-x-2 text-gray-700 hover:text-primary-600">
                                <FaUser className="text-xl" />
                                <span className="font-medium">{user?.name}</span>
                            </button>

                            {/* Dropdown Menu */}
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                                <Link
                                    to="/profile"
                                    className="block px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
                                >
                                    My Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left block px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
                                >
                                    <FaSignOutAlt className="inline mr-2" />
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;