import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import {
  FaUtensils,
  FaHandHoldingHeart,
  FaTruck,
  FaPlus,
  FaClipboardList,
  FaChartLine,
} from 'react-icons/fa';
import { getMyDonations, getDonationStats } from '../services/donationService';
import { getMyRequests, getAvailableDeliveries } from '../services/requestService';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState({});
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user?.role]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      if (user?.role === 'donor') {
        const [donationsRes, statsRes] = await Promise.all([
          getMyDonations(),
          getDonationStats(),
        ]);
        setRecentItems(donationsRes.donations?.slice(0, 5) || []);
        setStats(statsRes);
      } else if (user?.role === 'recipient') {
        const requestsRes = await getMyRequests();
        setRecentItems(requestsRes.requests?.slice(0, 5) || []);
        setStats({
          total: requestsRes.count || 0,
          pending: requestsRes.requests?.filter((r) => r.status === 'pending').length || 0,
          approved: requestsRes.requests?.filter((r) => r.status === 'approved').length || 0,
        });
      } else if (user?.role === 'volunteer') {
        const deliveriesRes = await getAvailableDeliveries();
        const myDeliveriesRes = await getMyRequests();
        setRecentItems(deliveriesRes.requests?.slice(0, 5) || []);
        setStats({
          available: deliveriesRes.count || 0,
          myDeliveries: myDeliveriesRes.count || 0,
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-gray-600 text-lg">
            You're making a difference as a{' '}
            <span className="font-semibold text-primary-600 capitalize">
              {user?.role}
            </span>
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {user?.role === 'donor' && (
            <>
              <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-md p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-primary-100 text-sm mb-1">Total Donations</p>
                    <p className="text-3xl font-bold">
                      {stats.totalDonations || 0}
                    </p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-full">
                    <FaUtensils className="text-white text-2xl" />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-accent-500 to-accent-600 rounded-xl shadow-md p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-accent-100 text-sm mb-1">Active Donations</p>
                    <p className="text-3xl font-bold">
                      {recentItems.filter((d) => d.status === 'available').length}
                    </p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-full">
                    <FaHandHoldingHeart className="text-white text-2xl" />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-primary-700 to-primary-800 rounded-xl shadow-md p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-primary-100 text-sm mb-1">Completed</p>
                    <p className="text-3xl font-bold">
                      {recentItems.filter((d) => d.status === 'completed').length}
                    </p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-full">
                    <FaChartLine className="text-white text-2xl" />
                  </div>
                </div>
              </div>
            </>
          )}

          {user?.role === 'recipient' && (
            <>
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Total Requests</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.total || 0}
                    </p>
                  </div>
                  <div className="bg-primary-100 p-3 rounded-full">
                    <FaClipboardList className="text-primary-600 text-2xl" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Pending</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.pending || 0}
                    </p>
                  </div>
                  <div className="bg-yellow-100 p-3 rounded-full">
                    <FaUtensils className="text-yellow-600 text-2xl" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Approved</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.approved || 0}
                    </p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <FaHandHoldingHeart className="text-green-600 text-2xl" />
                  </div>
                </div>
              </div>
            </>
          )}

          {user?.role === 'volunteer' && (
            <>
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Available Deliveries</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.available || 0}
                    </p>
                  </div>
                  <div className="bg-primary-100 p-3 rounded-full">
                    <FaTruck className="text-primary-600 text-2xl" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">My Deliveries</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.myDeliveries || 0}
                    </p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <FaClipboardList className="text-blue-600 text-2xl" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Completed</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {recentItems.filter((d) => d.status === 'completed').length}
                    </p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <FaChartLine className="text-green-600 text-2xl" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {user?.role === 'donor' && (
              <>
                <Link
                  to="/donations/create"
                  className="flex items-center justify-center space-x-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white py-4 px-6 rounded-lg hover:from-primary-700 hover:to-primary-600 transition shadow-md hover:shadow-lg transform hover:-translate-y-1"
                >
                  <FaPlus />
                  <span className="font-semibold">Create Donation</span>
                </Link>
                <Link
                  to="/donations/my-donations"
                  className="flex items-center justify-center space-x-3 bg-gray-100 text-gray-700 py-4 px-6 rounded-lg hover:bg-gray-200 transition"
                >
                  <FaClipboardList />
                  <span className="font-semibold">View My Donations</span>
                </Link>
                <Link
                  to="/requests"
                  className="flex items-center justify-center space-x-3 bg-gray-100 text-gray-700 py-4 px-6 rounded-lg hover:bg-gray-200 transition"
                >
                  <FaHandHoldingHeart />
                  <span className="font-semibold">View Requests</span>
                </Link>
              </>
            )}

            {user?.role === 'recipient' && (
              <>
                <Link
                  to="/donations"
                  className="flex items-center justify-center space-x-3 bg-primary-600 text-white py-4 px-6 rounded-lg hover:bg-primary-700 transition"
                >
                  <FaUtensils />
                  <span className="font-semibold">Browse Food</span>
                </Link>
                <Link
                  to="/requests"
                  className="flex items-center justify-center space-x-3 bg-gray-100 text-gray-700 py-4 px-6 rounded-lg hover:bg-gray-200 transition"
                >
                  <FaClipboardList />
                  <span className="font-semibold">My Requests</span>
                </Link>
              </>
            )}

            {user?.role === 'volunteer' && (
              <>
                <Link
                  to="/deliveries"
                  className="flex items-center justify-center space-x-3 bg-primary-600 text-white py-4 px-6 rounded-lg hover:bg-primary-700 transition"
                >
                  <FaTruck />
                  <span className="font-semibold">Available Deliveries</span>
                </Link>
                <Link
                  to="/my-deliveries"
                  className="flex items-center justify-center space-x-3 bg-gray-100 text-gray-700 py-4 px-6 rounded-lg hover:bg-gray-200 transition"
                >
                  <FaClipboardList />
                  <span className="font-semibold">My Deliveries</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Recent Activity
          </h2>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading...</p>
            </div>
          ) : recentItems.length === 0 ? (
            <div className="text-center py-8">
              <FaUtensils className="text-gray-300 text-5xl mx-auto mb-4" />
              <p className="text-gray-600">No recent activity yet</p>
              <p className="text-gray-500 text-sm mt-2">
                Start by creating your first donation or request!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentItems.map((item, index) => (
                <div
                  key={item._id || index}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {item.foodType || item.donation?.foodType || 'Food Item'}
                      </h3>
                      <p className="text-gray-600 text-sm mt-1">
                        {item.quantity || item.donation?.quantity || 'N/A'} •{' '}
                        <span className="capitalize">{item.status}</span>
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${item.status === 'available'
                        ? 'bg-green-100 text-green-800'
                        : item.status === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : item.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;