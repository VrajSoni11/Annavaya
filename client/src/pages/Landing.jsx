import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import {
  FaUtensils,
  FaHandHoldingHeart,
  FaTruck,
  FaChartLine,
  FaUsers,
  FaLeaf,
  FaHeart,
  FaStar,
  FaArrowRight,
  FaCheckCircle,
  FaQuoteLeft,
  FaPlay,
} from 'react-icons/fa';

const Landing = () => {
  const [statsRef, statsInView] = useInView({ threshold: 0.3, triggerOnce: true });
  const [testimonialsRef, testimonialsInView] = useInView({ threshold: 0.2, triggerOnce: true });

  const stats = [
    { value: '10,000+', label: 'Meals Donated', icon: FaUtensils },
    { value: '500+', label: 'Active Donors', icon: FaUsers },
    { value: '150+', label: 'NGOs Served', icon: FaHeart },
    { value: '5,000kg', label: 'CO₂ Saved', icon: FaLeaf },
  ];

  const testimonials = [
    {
      name: 'Dhyan Shah',
      role: 'NGO Director',
      image: '👩‍💼',
      text: 'Annavaya has transformed how we receive food donations. The platform is intuitive and has helped us feed 500+ people monthly.',
      rating: 5,
    },
    {
      name: 'James Patel',
      role: 'Restaurant Owner',
      image: '👨‍🍳',
      text: 'Instead of wasting excess food, we now help those in need. It feels amazing to make a real difference!',
      rating: 5,
    },
    {
      name: 'Darsh Patel',
      role: 'Volunteer',
      image: '🚗',
      text: 'Being a volunteer driver has been incredibly rewarding. The app makes deliveries smooth and organized.',
      rating: 5,
    },
  ];

  const features = [
    {
      icon: FaUtensils,
      title: 'Easy Donation',
      description: 'Post excess food in seconds with photos, quantity, and pickup details.',
      gradient: 'from-primary-400 to-primary-600',
    },
    {
      icon: FaUsers,
      title: 'Smart Matching',
      description: 'AI-powered matching connects donors with nearby recipients instantly.',
      gradient: 'from-accent-400 to-accent-600',
    },
    {
      icon: FaTruck,
      title: 'Reliable Delivery',
      description: 'Verified volunteers ensure safe and timely food delivery.',
      gradient: 'from-primary-500 to-primary-700',
    },
    {
      icon: FaChartLine,
      title: 'Track Impact',
      description: 'See real-time analytics of meals served and environmental impact.',
      gradient: 'from-accent-500 to-accent-700',
    },
  ];

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-lg shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-3"
            >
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-4"
            >
              <Link
                to="/login"
                className="px-6 py-2 text-gray-700 hover:text-primary-600 font-medium transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-full hover:shadow-lg transform hover:-translate-y-0.5 transition font-semibold"
              >
                Get Started
              </Link>
            </motion.div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-accent-50">
          <div className="absolute top-0 left-0 w-96 h-96 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center space-x-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full mb-6">
                <FaStar className="text-accent-500" />
                <span className="text-sm font-semibold">Trusted by 500+ Organizations</span>
              </div>

              <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                Fighting Hunger,
                <span className="block bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                  One Meal at a Time
                </span>
              </h1>

              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Join India's largest food rescue network. Connect donors, recipients, and volunteers
                to reduce waste and nourish communities.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/register"
                  className="group px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-full hover:shadow-2xl transform hover:-translate-y-1 transition font-semibold text-lg flex items-center justify-center"
                >
                  Start Making Impact
                  <FaArrowRight className="ml-2 group-hover:translate-x-1 transition" />
                </Link>
                <button className="px-8 py-4 bg-white border-2 border-primary-600 text-primary-600 rounded-full hover:bg-primary-50 transition font-semibold text-lg flex items-center justify-center">
                  <FaPlay className="mr-2" />
                  Watch Demo
                </button>
              </div>

              {/* Quick Stats */}
              <div className="mt-12 grid grid-cols-3 gap-6">
                <div>
                  <div className="text-3xl font-bold text-primary-600">10K+</div>
                  <div className="text-sm text-gray-600">Meals Donated</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-accent-600">500+</div>
                  <div className="text-sm text-gray-600">Active Users</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-primary-700">5T</div>
                  <div className="text-sm text-gray-600">CO₂ Saved</div>
                </div>
              </div>
            </motion.div>

            {/* Right Content - Hero Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative w-full h-[600px]">
                {/* Main Card */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-accent-500 rounded-3xl shadow-2xl transform rotate-3"></div>
                <div className="absolute inset-0 bg-white rounded-3xl shadow-2xl p-8 transform -rotate-2 hover:rotate-0 transition duration-500">
                  <div className="h-full flex flex-col justify-between">
                    {/* Food Image Placeholder */}
                    <div className="bg-gradient-to-br from-primary-100 to-accent-100 rounded-2xl h-64 flex items-center justify-center">
                      <FaUtensils className="text-8xl text-primary-500" />
                    </div>

                    {/* Info Cards */}
                    <div className="space-y-4">
                      <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm opacity-90">Fresh Biryani</div>
                            <div className="text-2xl font-bold">50 Servings</div>
                          </div>
                          <FaCheckCircle className="text-3xl" />
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-accent-500 to-accent-600 text-white p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm opacity-90">Pickup in</div>
                            <div className="text-2xl font-bold">30 mins</div>
                          </div>
                          <FaTruck className="text-3xl" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="absolute -top-6 -right-6 bg-white rounded-full p-4 shadow-xl"
                >
                  <FaHeart className="text-3xl text-red-500" />
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="absolute -bottom-6 -left-6 bg-white rounded-full p-4 shadow-xl"
                >
                  <FaLeaf className="text-3xl text-green-500" />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-20 bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={statsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="bg-white bg-opacity-20 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="text-4xl text-white" />
                </div>
                <div className="text-4xl font-bold text-white mb-2">{stat.value}</div>
                <div className="text-primary-100">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose Annavaya?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A complete platform designed to make food donation seamless, efficient, and impactful.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                data-aos="fade-up"
                data-aos-delay={index * 100}
                whileHover={{ y: -10 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition rounded-2xl blur"></div>
                <div className="relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition">
                  <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 transform group-hover:scale-110 transition`}>
                    <feature.icon className="text-3xl text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Simple 3-Step Process
            </h2>
            <p className="text-xl text-gray-600">From donation to delivery in minutes</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { step: '01', title: 'Post Food', desc: 'Donors list excess food with details', icon: FaUtensils, color: 'primary' },
              { step: '02', title: 'Match & Approve', desc: 'Recipients request, donors approve', icon: FaHandHoldingHeart, color: 'accent' },
              { step: '03', title: 'Deliver', desc: 'Volunteers deliver food safely', icon: FaTruck, color: 'primary' },
            ].map((item, index) => (
              <div key={index} data-aos="zoom-in" data-aos-delay={index * 100} className="relative">
                {/* Connecting Line */}
                {index < 2 && (
                  <div className="hidden md:block absolute top-20 left-full w-full h-1 bg-gradient-to-r from-primary-300 to-accent-300 -z-10"></div>
                )}

                <div className="text-center">
                  <div className={`w-40 h-40 bg-gradient-to-br from-${item.color}-400 to-${item.color}-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl`}>
                    <item.icon className="text-6xl text-white" />
                  </div>
                  <div className="text-5xl font-bold text-gray-200 mb-2">{item.step}</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section ref={testimonialsRef} className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Loved by Our Community
            </h2>
            <p className="text-xl text-gray-600">See what our users have to say</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={testimonialsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: index * 0.2 }}
                className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition"
              >
                <FaQuoteLeft className="text-4xl text-primary-200 mb-4" />
                <p className="text-gray-700 mb-6 leading-relaxed">{testimonial.text}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-4xl">{testimonial.image}</div>
                    <div>
                      <div className="font-bold text-gray-900">{testimonial.name}</div>
                      <div className="text-sm text-gray-600">{testimonial.role}</div>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <FaStar key={i} className="text-accent-500" />
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500">
        <div className="max-w-4xl mx-auto text-center" data-aos="zoom-in">
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Ready to Make an Impact?
          </h2>
          <p className="text-xl text-white text-opacity-90 mb-10">
            Join thousands making a difference. Start your journey today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="group px-10 py-5 bg-white text-primary-600 rounded-full hover:shadow-2xl transform hover:-translate-y-1 transition font-bold text-xl flex items-center justify-center"
            >
              Get Started Free
              <FaArrowRight className="ml-3 group-hover:translate-x-2 transition" />
            </Link>
            <Link
              to="/login"
              className="px-10 py-5 bg-transparent border-3 border-white text-white rounded-full hover:bg-white hover:text-primary-600 transition font-bold text-xl"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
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
              </div>
              <p className="text-gray-400">Nourishing communities, one meal at a time.</p>
            </div>

            <div>
              <h3 className="font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/" className="hover:text-white transition">Home</Link></li>
                <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-white transition">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4">Legal</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4">Connect</h3>
              <div className="flex space-x-4">
                <a href="#" className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center hover:bg-primary-700 transition">
                  <FaHeart />
                </a>
                <a href="#" className="w-10 h-10 bg-accent-600 rounded-full flex items-center justify-center hover:bg-accent-700 transition">
                  <FaUsers />
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© 2026 Annavaya. All rights reserved. Made with ❤️ for humanity by Vraj Soni</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Landing;