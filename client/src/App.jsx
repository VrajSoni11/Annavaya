import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DonationsList from './pages/DonationsList';
import DonationDetails from './pages/DonationDetails';
import CreateDonation from './pages/CreateDonation';
import MyDonations from './pages/MyDonations';
import RequestsList from './pages/RequestsList';
import RequestDetails from './pages/RequestDetails';
import AvailableDeliveries from './pages/AvailableDeliveries';
import MyDeliveries from './pages/MyDeliveries';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

// Components
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes - Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Routes - Donations */}
          <Route
            path="/donations"
            element={
              <ProtectedRoute>
                <DonationsList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/donations/:id"
            element={
              <ProtectedRoute>
                <DonationDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/donations/create"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <CreateDonation />
              </ProtectedRoute>
            }
          />

          <Route
            path="/donations/my-donations"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <MyDonations />
              </ProtectedRoute>
            }
          />

          {/* Protected Routes - Requests */}
          <Route
            path="/requests"
            element={
              <ProtectedRoute>
                <RequestsList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/requests/:id"
            element={
              <ProtectedRoute>
                <RequestDetails />
              </ProtectedRoute>
            }
          />

          {/* Protected Routes - Volunteer Deliveries */}
          <Route
            path="/deliveries"
            element={
              <ProtectedRoute allowedRoles={['volunteer']}>
                <AvailableDeliveries />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-deliveries"
            element={
              <ProtectedRoute allowedRoles={['volunteer']}>
                <MyDeliveries />
              </ProtectedRoute>
            }
          />

          {/* Protected Routes - Notifications & Profile */}
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </Router>
  );
}

export default App;