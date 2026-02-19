import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
} from '../services/notificationService';
import { FaBell, FaCheck, FaTrash, FaClock } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const data = await getMyNotifications();
            setNotifications(data.notifications || []);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await markAsRead(id);
            fetchNotifications();
        } catch (error) {
            toast.error('Error marking notification as read');
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead();
            toast.success('All notifications marked as read');
            fetchNotifications();
        } catch (error) {
            toast.error('Error marking all as read');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteNotification(id);
            toast.success('Notification deleted');
            fetchNotifications();
        } catch (error) {
            toast.error('Error deleting notification');
        }
    };

    const handleDeleteAll = async () => {
        if (window.confirm('Are you sure you want to delete all notifications?')) {
            try {
                await deleteAllNotifications();
                toast.success('All notifications deleted');
                fetchNotifications();
            } catch (error) {
                toast.error('Error deleting notifications');
            }
        }
    };

    const getNotificationIcon = (type) => {
        const icons = {
            'new-request': '📋',
            'request-approved': '✅',
            'request-rejected': '❌',
            'volunteer-assigned': '🚗',
            'delivery-completed': '🎉',
            'new-donation': '🍽️',
            default: '🔔',
        };
        return icons[type] || icons.default;
    };

    const formatTime = (date) => {
        const now = new Date();
        const notifDate = new Date(date);
        const diffMs = now - notifDate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return notifDate.toLocaleDateString();
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">
                            Notifications
                        </h1>
                        <p className="text-gray-600">Stay updated with all activities</p>
                    </div>
                    <div className="flex gap-2">
                        {notifications.some((n) => !n.read) && (
                            <button
                                onClick={handleMarkAllAsRead}
                                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-semibold text-sm"
                            >
                                Mark All Read
                            </button>
                        )}
                        {notifications.length > 0 && (
                            <button
                                onClick={handleDeleteAll}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold text-sm"
                            >
                                Clear All
                            </button>
                        )}
                    </div>
                </div>

                {/* Notifications List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading notifications...</p>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <FaBell className="text-gray-300 text-6xl mx-auto mb-4" />
                        <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                            No notifications
                        </h3>
                        <p className="text-gray-600">
                            You're all caught up! Check back later for updates.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifications.map((notification) => (
                            <div
                                key={notification._id}
                                className={`bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition ${!notification.read ? 'border-l-4 border-primary-600' : ''
                                    }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="text-4xl">
                                            {getNotificationIcon(notification.type)}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                                {notification.title}
                                            </h3>
                                            <p className="text-gray-700 mb-2">
                                                {notification.message}
                                            </p>
                                            <div className="flex items-center gap-4 text-sm text-gray-500">
                                                <span className="flex items-center">
                                                    <FaClock className="mr-1" />
                                                    {formatTime(notification.createdAt)}
                                                </span>
                                                {!notification.read && (
                                                    <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-semibold">
                                                        New
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 ml-4">
                                        {!notification.read && (
                                            <button
                                                onClick={() => handleMarkAsRead(notification._id)}
                                                className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition"
                                                title="Mark as read"
                                            >
                                                <FaCheck />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(notification._id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                            title="Delete"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;