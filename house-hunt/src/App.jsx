import React, { useState, useEffect, useRef } from 'react';
import { auth, provider } from './firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import {
  Search, Home, PlusCircle, MapPin, Bed, Bath,
  Maximize, ShieldCheck, Phone, User, X, Filter,
  CheckCircle, ArrowRight, Menu, Loader, Upload,
  LogOut, LayoutDashboard, Trash2, Mail, Lock,
  Settings, Save, Briefcase, Key, ChevronLeft,
  ChevronRight, Images, MessageCircle, Send, MessageSquare
} from 'lucide-react';

// --- Mock Data ---
const INITIAL_PROPERTIES = [
  {
    id: 1,
    title: "Luxury 3BHK in Green Valley",
    location: "Koramangala, Bangalore",
    rent: 45000,
    deposit: 200000,
    type: "Apartment",
    bhk: 3,
    sqft: 1850,
    furnished: "Fully Furnished",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1484154218962-a1c002085d2f?auto=format&fit=crop&q=80&w=800"
    ],
    owner: "Rajesh Kumar",
    contact: "9988776655",
    postedDaysAgo: 2,
    amenities: ["Gym", "Pool", "Parking"]
  },
  {
    id: 2,
    title: "Cozy 1BHK Studio Near Tech Park",
    location: "Hitech City, Hyderabad",
    rent: 18000,
    deposit: 50000,
    type: "Studio",
    bhk: 1,
    sqft: 600,
    furnished: "Semi Furnished",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=800"
    ],
    owner: "Sneha Reddy",
    contact: "9876543210",
    postedDaysAgo: 1,
    amenities: ["WiFi", "Security"]
  },
  {
    id: 3,
    title: "Spacious Villa with Garden",
    location: "Whitefield, Bangalore",
    rent: 85000,
    deposit: 500000,
    type: "Villa",
    bhk: 4,
    sqft: 3200,
    furnished: "Unfurnished",
    images: [
      "https://images.unsplash.com/photo-1600596542815-27bfef40d3c6?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=80&w=800"
    ],
    owner: "Vikram Singh",
    contact: "8899001122",
    postedDaysAgo: 5,
    amenities: ["Garden", "Garage", "Pet Friendly"]
  }
];

// --- Components ---

// 1. Loading Screen
const LoadingScreen = () => (
  <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[100] flex flex-col items-center justify-center">
    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-teal-600 mb-4"></div>
    <p className="text-teal-800 font-semibold animate-pulse">Loading HouseHunt...</p>
  </div>
);

// 2. Navigation Bar
const Navbar = ({ currentView, navigate, user, onLogout }) => (
  <nav className="bg-white shadow-md sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16 items-center">
        <div
          className="flex items-center cursor-pointer group"
          onClick={() => navigate('home')}
        >
          <div className="bg-teal-600 p-1.5 rounded-lg mr-2 group-hover:bg-teal-700 transition-colors">
            <Home className="h-6 w-6 text-white" />
          </div>
          <span className="font-bold text-2xl text-gray-800 tracking-tight">
            House<span className="text-teal-600">Hunt</span>
          </span>
        </div>

        <div className="hidden md:flex space-x-6 items-center">
          <button
            onClick={() => navigate('browse')}
            className={`font-medium transition-colors ${currentView === 'browse' ? 'text-teal-600' : 'text-gray-600 hover:text-teal-600'}`}
          >
            Browse Properties
          </button>

          {user ? (
            <>
              {user.type === 'owner' && (
                <>
                  <button
                    onClick={() => navigate('my-properties')}
                    className={`font-medium transition-colors flex items-center ${currentView === 'my-properties' ? 'text-teal-600' : 'text-gray-600 hover:text-teal-600'}`}
                  >
                    <LayoutDashboard className="h-4 w-4 mr-1" /> Dashboard
                  </button>
                  <button
                    onClick={() => navigate('post')}
                    className="flex items-center bg-teal-600 text-white px-4 py-2 rounded-full hover:bg-teal-700 transition-all transform hover:scale-105 shadow-lg shadow-teal-200"
                  >
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Post Property
                  </button>
                </>
              )}

              <div className="flex items-center pl-4 border-l border-gray-200 ml-4 space-x-4">
                <button
                  onClick={() => navigate('chats')}
                  className={`flex items-center group ${currentView === 'chats' ? 'text-teal-600' : 'text-gray-600'}`}
                  title="My Chats"
                >
                  <div className={`p-2 rounded-full transition-all ${currentView === 'chats' ? 'bg-teal-100 text-teal-700' : 'hover:bg-gray-100 text-gray-500'}`}>
                    <MessageSquare className="h-5 w-5" />
                  </div>
                </button>

                <button
                  onClick={() => navigate('profile')}
                  className={`flex items-center group ${currentView === 'profile' ? 'text-teal-600' : 'text-gray-600'}`}
                  title="User Profile"
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold mr-2 transition-all ${currentView === 'profile' ? 'bg-teal-600 text-white shadow-md' : 'bg-teal-100 text-teal-700 group-hover:bg-teal-200'}`}>
                    {user.name.charAt(0)}
                  </div>
                  <div className="hidden xl:flex flex-col items-start">
                    <span className="text-sm font-medium group-hover:text-teal-600 transition-colors">
                      {user.name.split(' ')[0]}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{user.type}</span>
                  </div>
                </button>
                <button onClick={onLogout} className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-full hover:bg-red-50" title="Logout">
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate('post')}
                className="flex items-center bg-teal-600 text-white px-4 py-2 rounded-full hover:bg-teal-700 transition-all transform hover:scale-105 shadow-lg shadow-teal-200"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Post Free Property
              </button>
              <button
                onClick={() => navigate('login')}
                className="text-gray-600 hover:text-gray-900 font-medium border border-gray-300 px-4 py-2 rounded-full hover:bg-gray-50"
              >
                Login
              </button>
            </>
          )}
        </div>

        <div className="md:hidden">
          <Menu className="h-6 w-6 text-gray-600" />
        </div>
      </div>
    </div>
  </nav>
);

// 3. Hero Section
const Hero = ({ navigate }) => (
  <div className="relative bg-gray-50 overflow-hidden">
    <div className="absolute inset-y-0 right-0 w-1/2 bg-teal-50 rounded-l-[100px] hidden lg:block transform translate-x-20" />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative">
      <div className="lg:w-1/2 z-10 relative">
        <div className="inline-block bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm font-semibold mb-6">
          Zero Brokerage. 100% Trust.
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
          Find Your Dream <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-blue-600">
            Rental Home
          </span>
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-lg">
          Connect directly with owners. No hidden charges, no middlemen.
          The smartest way to rent in the city.
        </p>

        <div className="bg-white p-2 rounded-full shadow-xl flex flex-col sm:flex-row items-center border border-gray-100 max-w-md">
          <div className="flex-1 px-4 py-2 w-full">
            <label className="block text-xs text-gray-400 font-semibold uppercase">City</label>
            <input
              type="text"
              placeholder="Enter City (e.g. Bangalore)"
              className="w-full outline-none text-gray-700 font-medium"
            />
          </div>
          <div className="h-8 w-px bg-gray-200 hidden sm:block mx-2"></div>
          <button
            onClick={() => navigate('browse')}
            className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-8 py-3 font-medium transition-colors w-full sm:w-auto mt-2 sm:mt-0 flex items-center justify-center"
          >
            Search <Search className="ml-2 h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 flex items-center space-x-6 text-gray-500">
          <div className="flex items-center">
            <CheckCircle className="text-teal-500 h-5 w-5 mr-2" /> Verified Owners
          </div>
          <div className="flex items-center">
            <CheckCircle className="text-teal-500 h-5 w-5 mr-2" /> No Brokerage
          </div>
        </div>
      </div>

      <div className="hidden lg:block absolute right-0 top-1/2 transform -translate-y-1/2 w-5/12 h-[500px] rounded-3xl overflow-hidden shadow-2xl mr-8">
        <img
          src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1000"
          alt="Modern Interior"
          className="object-cover w-full h-full"
        />
        <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-lg">
          <p className="text-sm font-bold text-gray-800">Happy Tenants</p>
          <p className="text-xs text-teal-600">10k+ Properties Rented</p>
        </div>
      </div>
    </div>
  </div>
);

// 4. Property Card Component
const PropertyCard = ({ property, onViewDetails, isOwnerView, onDelete }) => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 hover:shadow-2xl transition-all duration-300 group relative flex flex-col h-full">
    <div
      className="relative h-56 overflow-hidden cursor-pointer"
      onClick={() => onViewDetails(property)}
    >
      <img
        src={property.images[0]}
        alt={property.title}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold text-gray-800 shadow-sm z-10">
        {property.type}
      </div>
      {property.images.length > 1 && (
        <div className="absolute top-4 right-4 bg-black/50 backdrop-blur px-2 py-1 rounded-md text-xs font-medium text-white flex items-center z-10">
          <Images className="h-3 w-3 mr-1" /> {property.images.length}
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
        <p className="text-white text-sm font-medium flex items-center">
          <MapPin className="h-3 w-3 mr-1" /> {property.location}
        </p>
      </div>
    </div>

    <div className="p-5 flex-1 flex flex-col">
      <div className="flex justify-between items-start mb-2">
        <h3
          className="text-lg font-bold text-gray-900 leading-tight line-clamp-1 cursor-pointer hover:text-teal-600"
          title={property.title}
          onClick={() => onViewDetails(property)}
        >
          {property.title}
        </h3>
      </div>

      <div className="flex items-baseline mb-4">
        <span className="text-2xl font-bold text-teal-600">₹{property.rent.toLocaleString()}</span>
        <span className="text-gray-500 text-sm ml-1">/month</span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4 border-y border-gray-100 py-3">
        <div className="flex flex-col items-center text-center">
          <Bed className="h-4 w-4 text-gray-400 mb-1" />
          <span className="text-xs font-semibold text-gray-700">{property.bhk} BHK</span>
        </div>
        <div className="flex flex-col items-center text-center border-l border-gray-100">
          <Maximize className="h-4 w-4 text-gray-400 mb-1" />
          <span className="text-xs font-semibold text-gray-700">{property.sqft} Sq.ft</span>
        </div>
        <div className="flex flex-col items-center text-center border-l border-gray-100">
          <Bath className="h-4 w-4 text-gray-400 mb-1" />
          <span className="text-xs font-semibold text-gray-700">{property.furnished}</span>
        </div>
      </div>

      <div className="mt-auto">
        {isOwnerView ? (
          <button
            onClick={() => onDelete(property.id)}
            className="w-full bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center justify-center"
          >
            <Trash2 className="h-4 w-4 mr-2" /> Delete Listing
          </button>
        ) : (
          <div className="flex justify-between items-center">
            <div className="text-xs text-gray-500">
              Posted by {property.owner.split(' ')[0]}
            </div>
            <button
              onClick={() => onViewDetails(property)}
              className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors shadow-md shadow-teal-100 flex items-center"
            >
              View Details
            </button>
          </div>
        )}
      </div>
    </div>
  </div>
);

// 5. Auth Page (Login/Signup)
const AuthPage = ({ type, navigate }) => {
  const [isLogin, setIsLogin] = useState(type === 'login');
  const [role, setRole] = useState('tenant');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        localStorage.setItem('hh-user-type', role);
        localStorage.setItem('hh-user-name', formData.email.split('@')[0]);
        await signInWithEmailAndPassword(auth, formData.email, formData.password);
      } else {
        localStorage.setItem('hh-user-type', role);
        localStorage.setItem('hh-user-name', formData.name || 'New User');
        await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const handleGoogle = async () => {
    try {
      localStorage.setItem('hh-user-type', role);
      await signInWithPopup(auth, provider);
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full border border-gray-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p className="text-gray-500 mt-2">
            {isLogin ? 'Login to continue' : 'Join HouseHunt to find or list homes'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-2 gap-4 mb-6">
              <button
                type="button"
                onClick={() => setRole('tenant')}
                className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-200 ${role === 'tenant'
                    ? 'border-teal-500 bg-teal-50 text-teal-700 shadow-md'
                    : 'border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300'
                  }`}
              >
                <Key className={`h-6 w-6 mb-2 ${role === 'tenant' ? 'text-teal-600' : 'text-gray-400'}`} />
                <span className="text-sm font-bold">I'm a Tenant</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-200 ${role === 'owner'
                    ? 'border-teal-500 bg-teal-50 text-teal-700 shadow-md'
                    : 'border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300'
                  }`}
              >
                <Briefcase className={`h-6 w-6 mb-2 ${role === 'owner' ? 'text-teal-600' : 'text-gray-400'}`} />
                <span className="text-sm font-bold">I'm an Owner</span>
              </button>
            </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="email"
                required
                className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="password"
                required
                className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-lg font-bold text-lg hover:bg-teal-700 transition-transform transform active:scale-95 shadow-lg shadow-teal-200 mt-6">
            {isLogin ? 'Login' : `Sign Up as ${role === 'tenant' ? 'Tenant' : 'Owner'}`}
          </button>

          <button
            type="button"
            onClick={handleGoogle}
            className="w-full bg-white text-gray-700 border border-gray-300 py-3 rounded-lg font-bold text-lg hover:bg-gray-50 transition-transform transform active:scale-95 mt-4 flex items-center justify-center"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign in with Google
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-teal-600 font-bold hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
};

// 6. My Properties Dashboard
const MyProperties = ({ properties, user, onDelete, navigate }) => {
  const myProperties = properties.filter(p => p.owner === user.name);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">My Properties</h2>
          <p className="text-gray-600 mt-1">Manage your active listings</p>
        </div>
        <button
          onClick={() => navigate('post')}
          className="bg-teal-600 text-white px-6 py-2 rounded-lg flex items-center hover:bg-teal-700 transition-colors shadow-md"
        >
          <PlusCircle className="h-5 w-5 mr-2" /> Add New
        </button>
      </div>

      {myProperties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {myProperties.map(p => (
            <PropertyCard
              key={p.id}
              property={p}
              isOwnerView={true}
              onDelete={onDelete}
              onViewDetails={() => { }} // No view details needed in dashboard view
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
          <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Home className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Properties Listed</h3>
          <p className="text-gray-500 mb-6">You haven't posted any properties for rent yet.</p>
          <button
            onClick={() => navigate('post')}
            className="text-teal-600 font-bold hover:underline"
          >
            Post your first property now
          </button>
        </div>
      )}
    </div>
  );
};

// 7. Post Property Form
const PostProperty = ({ onPost, onCancel, user, navigate }) => {
  if (!user) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center px-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8">
          <Lock className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Login Required</h3>
          <p className="text-gray-600 mb-6">You need to be logged in to post a property.</p>
          <div className="flex space-x-4 justify-center">
            <button onClick={onCancel} className="px-4 py-2 text-gray-600 hover:text-gray-900">Cancel</button>
            <button
              onClick={() => navigate('login')}
              className="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700"
            >
              Login Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user.type === 'tenant') {
    return (
      <div className="max-w-md mx-auto mt-20 text-center px-4">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-8">
          <Key className="h-12 w-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Tenant Account</h3>
          <p className="text-gray-600 mb-6">Your account is registered as a Tenant. You can browse listings but cannot post properties.</p>
          <div className="flex space-x-4 justify-center">
            <button onClick={() => navigate('home')} className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">Browse Homes</button>
          </div>
        </div>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    rent: '',
    bhk: '1',
    type: 'Apartment',
    contact: '',
    owner: user.name,
    images: [],
    imagePreviews: []
  });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const newPreviews = files.map(f => URL.createObjectURL(f));
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...files],
        imagePreviews: [...prev.imagePreviews, ...newPreviews]
      }));
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
      imagePreviews: prev.imagePreviews.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newProperty = {
      id: Date.now(),
      ...formData,
      rent: parseInt(formData.rent),
      sqft: 1000,
      deposit: parseInt(formData.rent) * 5,
      furnished: "Semi Furnished",
      postedDaysAgo: 0,
      amenities: ["Parking"],
      // If no images uploaded, use placeholder. Otherwise use previews (in real app would be uploaded URLs)
      images: formData.imagePreviews.length > 0
        ? formData.imagePreviews
        : ["https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&q=80&w=800"]
    };
    onPost(newProperty);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        <div className="bg-teal-600 px-8 py-6">
          <h2 className="text-2xl font-bold text-white">Post Your Property</h2>
          <p className="text-teal-100 mt-1">Free listing for {user.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Image Upload Section */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Property Photos</label>

            {/* Preview Grid */}
            {formData.imagePreviews.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mb-4">
                {formData.imagePreviews.map((preview, idx) => (
                  <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 group">
                    <img src={preview} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {idx === 0 && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] text-center py-1">Cover</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-3 text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span></p>
                  <p className="text-xs text-gray-500">Add multiple photos</p>
                </div>
                <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageChange} />
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Property Title</label>
              <input
                required
                type="text"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                placeholder="e.g. Spacious 2BHK near Metro Station"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location / Area</label>
                <input
                  required
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="e.g. Indiranagar"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expected Rent (₹)</label>
                <input
                  required
                  type="number"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="e.g. 25000"
                  value={formData.rent}
                  onChange={(e) => setFormData({ ...formData, rent: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">BHK Type</label>
                <select
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                  value={formData.bhk}
                  onChange={(e) => setFormData({ ...formData, bhk: e.target.value })}
                >
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
                <select
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Independent House / Villa</option>
                  <option value="Studio">Studio</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Your Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                  <input
                    disabled
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                    value={formData.owner}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                  <input
                    required
                    type="tel"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 rounded-lg font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-3 rounded-lg font-medium bg-teal-600 text-white hover:bg-teal-700 shadow-lg shadow-teal-200 transition-all transform hover:-translate-y-0.5"
            >
              Post Property
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 8. User Profile Component
const UserProfile = ({ user, onUpdateUser, properties }) => {
  const [formData, setFormData] = useState({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    location: user.location || '',
    bio: user.bio || ''
  });
  const [isEditing, setIsEditing] = useState(false);

  const myListingsCount = properties.filter(p => p.owner === user.name).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdateUser({ ...user, ...formData });
    setIsEditing(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row gap-8">

        {/* Sidebar / Profile Card */}
        <div className="md:w-1/3 lg:w-1/4">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="h-32 bg-gradient-to-r from-teal-500 to-blue-500"></div>
            <div className="px-6 pb-6 relative">
              <div className="-mt-12 mb-4 flex justify-center md:justify-start">
                <div className="w-24 h-24 bg-white rounded-full p-1 shadow-md">
                  <div className="w-full h-full bg-teal-100 rounded-full flex items-center justify-center text-3xl font-bold text-teal-700">
                    {user.name.charAt(0)}
                  </div>
                </div>
              </div>

              <div className="text-center md:text-left mb-6">
                <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                <p className="text-gray-500 text-sm flex items-center justify-center md:justify-start mt-1">
                  <MapPin className="h-3 w-3 mr-1" /> {user.location || 'Location not set'}
                </p>
                <span className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${user.type === 'owner' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                  {user.type}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-6">
                {user.type === 'owner' && (
                  <div className="text-center p-3 bg-gray-50 rounded-xl">
                    <p className="text-2xl font-bold text-teal-600">{myListingsCount}</p>
                    <p className="text-xs text-gray-500 font-semibold uppercase">Properties</p>
                  </div>
                )}
                <div className={`${user.type === 'owner' ? '' : 'col-span-2'} text-center p-3 bg-gray-50 rounded-xl`}>
                  <p className="text-2xl font-bold text-blue-600">{user.joinedDate ? '2023' : '2024'}</p>
                  <p className="text-xs text-gray-500 font-semibold uppercase">Member Since</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content / Edit Form */}
        <div className="md:w-2/3 lg:w-3/4">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Profile Settings</h3>
                <p className="text-gray-500 text-sm">Manage your personal information</p>
              </div>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isEditing ? 'bg-gray-100 text-gray-600' : 'bg-teal-50 text-teal-700 hover:bg-teal-100'}`}
              >
                {isEditing ? 'Cancel Editing' : 'Edit Profile'}
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      className={`w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition-colors ${isEditing ? 'bg-white border-gray-300' : 'bg-gray-50 border-transparent text-gray-600'}`}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      disabled={true} // Email usually not editable
                      className="w-full pl-10 p-3 border border-transparent rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                      value={formData.email}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      disabled={!isEditing}
                      className={`w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition-colors ${isEditing ? 'bg-white border-gray-300' : 'bg-gray-50 border-transparent text-gray-600'}`}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      className={`w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition-colors ${isEditing ? 'bg-white border-gray-300' : 'bg-gray-50 border-transparent text-gray-600'}`}
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end pt-6 border-t border-gray-100 animate-in fade-in">
                  <button
                    type="submit"
                    className="bg-teal-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-teal-700 shadow-lg shadow-teal-200 flex items-center"
                  >
                    <Save className="h-4 w-4 mr-2" /> Save Changes
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Additional Info Block */}
          <div className="mt-8 bg-teal-900 rounded-2xl p-8 text-white flex flex-col md:flex-row items-center justify-between shadow-xl">
            <div>
              <h4 className="text-xl font-bold mb-2">Need Help?</h4>
              <p className="text-teal-200 max-w-md">Contact our priority support team if you are facing issues with your listings or profile.</p>
            </div>
            <button className="mt-4 md:mt-0 bg-white text-teal-900 px-6 py-3 rounded-lg font-bold hover:bg-teal-50 transition-colors">
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 9. Chat List Component (New)
const ChatList = ({ chats, onOpenChat, currentUser }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 min-h-[500px] flex flex-col">
        <div className="bg-teal-600 p-6">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <MessageSquare className="h-6 w-6 mr-2" /> My Chats
          </h2>
          <p className="text-teal-100 mt-1">
            {chats.length} Active Conversations
          </p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {chats.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {chats.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => onOpenChat(chat.property)}
                  className="w-full p-6 flex items-center hover:bg-gray-50 transition-colors text-left group"
                >
                  <div className="relative">
                    <div className="w-14 h-14 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold text-xl group-hover:bg-teal-200 transition-colors">
                      {chat.property.owner.charAt(0)}
                    </div>
                    {/* Online Indicator Mock */}
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                  </div>

                  <div className="ml-4 flex-1">
                    <div className="flex justify-between items-baseline mb-1">
                      <h3 className="font-bold text-gray-900">{chat.property.owner}</h3>
                      <span className="text-xs text-gray-400">{chat.lastActive || '2m ago'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-500 truncate w-64">
                        Regarding: <span className="font-medium text-gray-700">{chat.property.title}</span>
                      </p>
                      <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-teal-500 transition-colors" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-20 text-gray-400">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="h-8 w-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-bold text-gray-600 mb-1">No Conversations Yet</h3>
              <p className="text-sm">Start chatting with owners from property pages.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 10. Chat Window Component
const ChatWindow = ({ property, currentUser, onClose }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'owner',
      text: `Hi ${currentUser.name.split(' ')[0]}! Thanks for viewing ${property.title}. Do you have any questions?`,
      time: 'Just now'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: inputText,
      time: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // Simulate Owner Reply
    setTimeout(() => {
      const replyMsg = {
        id: Date.now() + 1,
        sender: 'owner',
        text: "Thanks for the message! I'm currently a bit tied up but will get back to you with the details shortly.",
        time: 'Just now'
      };
      setMessages(prev => [...prev, replyMsg]);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[600px] animate-in fade-in zoom-in duration-200">

        {/* Chat Header */}
        <div className="bg-teal-700 p-4 flex items-center justify-between text-white shadow-md z-10">
          <div className="flex items-center">
            <div className="relative">
              <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-800 font-bold text-lg">
                {property.owner.charAt(0)}
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-teal-700"></div>
            </div>
            <div className="ml-3">
              <h3 className="font-bold text-sm">{property.owner}</h3>
              <p className="text-xs text-teal-100 truncate w-48">{property.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-teal-600 rounded-full transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2 rounded-2xl shadow-sm text-sm ${msg.sender === 'user'
                    ? 'bg-teal-600 text-white rounded-br-none'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                  }`}
              >
                <p>{msg.text}</p>
                <p className={`text-[10px] mt-1 text-right ${msg.sender === 'user' ? 'text-teal-100' : 'text-gray-400'}`}>
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex items-center gap-2">
          <input
            type="text"
            className="flex-1 bg-gray-100 text-gray-800 rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
            placeholder="Type a message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-3 bg-teal-600 text-white rounded-full hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

// 11. Property Details Modal (Gallery + Info)
const PropertyDetailsModal = ({ property, onClose, onChat }) => {
  const [currentImage, setCurrentImage] = useState(0);

  const nextImage = () => {
    setCurrentImage((prev) => (prev === property.images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev === 0 ? property.images.length - 1 : prev - 1));
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
      <div className="bg-white rounded-2xl max-w-5xl w-full h-[90vh] shadow-2xl flex flex-col md:flex-row overflow-hidden animate-in fade-in zoom-in duration-200">

        {/* Left Side: Image Gallery */}
        <div className="w-full md:w-2/3 bg-gray-900 relative flex flex-col">
          {/* Main Image */}
          <div className="flex-1 relative flex items-center justify-center bg-black">
            <img
              src={property.images[currentImage]}
              alt={`View ${currentImage + 1}`}
              className="max-h-full max-w-full object-contain"
            />

            {property.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {property.images.length > 1 && (
            <div className="h-24 bg-gray-900 p-4 flex space-x-2 overflow-x-auto border-t border-gray-800">
              {property.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImage(idx)}
                  className={`flex-shrink-0 h-full aspect-square rounded-md overflow-hidden border-2 transition-all ${currentImage === idx ? 'border-teal-500 opacity-100' : 'border-transparent opacity-50 hover:opacity-80'}`}
                >
                  <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full md:hidden"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Right Side: Details & Contact */}
        <div className="w-full md:w-1/3 bg-white flex flex-col h-full">
          <div className="p-6 flex-1 overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="bg-teal-100 text-teal-800 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">{property.type}</span>
                <h2 className="text-2xl font-bold text-gray-900 mt-2 leading-tight">{property.title}</h2>
                <p className="text-gray-500 flex items-center mt-1"><MapPin className="h-4 w-4 mr-1" /> {property.location}</p>
              </div>
              <button onClick={onClose} className="hidden md:block p-1 hover:bg-gray-100 rounded-full">
                <X className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            <div className="flex items-baseline mb-6 pb-6 border-b border-gray-100">
              <span className="text-3xl font-bold text-teal-600">₹{property.rent.toLocaleString()}</span>
              <span className="text-gray-500 ml-1">/month</span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <Bed className="h-5 w-5 mx-auto text-gray-400 mb-1" />
                <span className="block text-sm font-bold text-gray-900">{property.bhk} BHK</span>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <Maximize className="h-5 w-5 mx-auto text-gray-400 mb-1" />
                <span className="block text-sm font-bold text-gray-900">{property.sqft} Sq.ft</span>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <Bath className="h-5 w-5 mx-auto text-gray-400 mb-1" />
                <span className="block text-sm font-bold text-gray-900">{property.furnished}</span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-gray-900 mb-3">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity, i) => (
                  <span key={i} className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                    {amenity}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-xl mb-6">
              <h4 className="font-bold text-yellow-800 flex items-center text-sm mb-1">
                <ShieldCheck className="h-4 w-4 mr-2" /> Verified Owner
              </h4>
              <p className="text-xs text-yellow-700">Deposit: ₹{property.deposit.toLocaleString()} (Refundable)</p>
            </div>
          </div>

          {/* Bottom Contact Section */}
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-4">Contact Owner</h3>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-teal-200 rounded-full flex items-center justify-center text-teal-800 font-bold mr-3">
                  {property.owner.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{property.owner}</p>
                  <p className="text-xs text-gray-500">Posted {property.postedDaysAgo} days ago</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => onChat(property)}
                className="flex-1 bg-white text-teal-700 border border-teal-200 py-3 rounded-xl font-bold flex items-center justify-center hover:bg-teal-50 transition-colors shadow-sm"
              >
                <MessageCircle className="h-5 w-5 mr-2" /> Chat
              </button>
              <a
                href={`tel:${property.contact}`}
                className="flex-1 bg-teal-600 text-white py-3 rounded-xl font-bold flex items-center justify-center hover:bg-teal-700 transition-colors shadow-lg shadow-teal-200"
              >
                <Phone className="h-5 w-5 mr-2" /> Call
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [properties, setProperties] = useState(() => {
    const stored = localStorage.getItem('hh-properties');
    return stored ? JSON.parse(stored) : INITIAL_PROPERTIES;
  });
  const [currentView, setCurrentView] = useState('home');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [activeChatProperty, setActiveChatProperty] = useState(null);
  const [filterBHK, setFilterBHK] = useState('all');
  const [user, setUser] = useState(null);
  // State to store list of active chat sessions
  const [chatSessions, setChatSessions] = useState([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const type = localStorage.getItem('hh-user-type') || 'tenant';
        const name = localStorage.getItem('hh-user-name') || firebaseUser.displayName || firebaseUser.email.split('@')[0];
        setUser({
          uid: firebaseUser.uid,
          name: name,
          email: firebaseUser.email,
          type: type,
          phone: '9876543210',
          location: 'Bangalore, India',
          joinedDate: '2024-01-15',
          bio: 'Real estate enthusiast.'
        });
        setCurrentView('home');
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('hh-properties', JSON.stringify(properties));
  }, [properties]);

  // Custom Navigation with Loading Transition
  const navigate = (view) => {
    if (view === currentView) return;
    setIsLoading(true);
    setTimeout(() => {
      setCurrentView(view);
      setIsLoading(false);
      window.scrollTo(0, 0);
    }, 600);
  };

  const handleUpdateUser = (updatedUser) => {
    setIsLoading(true);
    setTimeout(() => {
      setUser(updatedUser);
      setIsLoading(false);
    }, 500);
  };

  const handleLogout = () => {
    setIsLoading(true);
    signOut(auth).then(() => {
      setCurrentView('home');
      setIsLoading(false);
    });
  };

  const handlePostProperty = (newProperty) => {
    setIsLoading(true);
    setTimeout(() => {
      setProperties([newProperty, ...properties]);
      setCurrentView('my-properties');
      setIsLoading(false);
    }, 600);
  };

  // Handle Chat Initialization
  const handleChatStart = (property) => {
    if (!user) {
      setSelectedProperty(null);
      navigate('login');
      return;
    }
    if (user.type === 'owner' && user.name === property.owner) {
      alert("You cannot chat with yourself!");
      return;
    }

    // Check if chat session already exists, if not create one
    setChatSessions(prevSessions => {
      const exists = prevSessions.find(session => session.property.id === property.id);
      if (!exists) {
        return [...prevSessions, { id: Date.now(), property, lastActive: 'Just now' }];
      }
      return prevSessions;
    });

    setActiveChatProperty(property);
    setSelectedProperty(null); // Close details modal when chat opens
  };

  const handleDeleteProperty = (id) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      setProperties(properties.filter(p => p.id !== id));
    }
  };

  const filteredProperties = properties.filter(p =>
    filterBHK === 'all' ? true : p.bhk.toString() === filterBHK
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 relative">
      {isLoading && <LoadingScreen />}

      <Navbar
        navigate={navigate}
        currentView={currentView}
        user={user}
        onLogout={handleLogout}
      />

      <main>
        {/* VIEW: HOME */}
        {currentView === 'home' && (
          <>
            <Hero navigate={navigate} />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">Featured Listings</h2>
                  <p className="text-gray-600 mt-2">Handpicked properties for you</p>
                </div>
                <button
                  onClick={() => navigate('browse')}
                  className="text-teal-600 font-semibold flex items-center hover:text-teal-700"
                >
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {properties.slice(0, 3).map(p => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    onViewDetails={setSelectedProperty}
                  />
                ))}
              </div>
            </div>

            {/* Value Props */}
            <div className="bg-teal-900 text-white py-16">
              <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="p-6 bg-teal-800 rounded-2xl transform transition hover:scale-105">
                  <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-teal-600/50">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Direct Owner Contact</h3>
                  <p className="text-teal-200 text-sm">Connect directly without any middleman interference.</p>
                </div>
                <div className="p-6 bg-teal-800 rounded-2xl transform transition hover:scale-105">
                  <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-teal-600/50">
                    <ShieldCheck className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Verified Listings</h3>
                  <p className="text-teal-200 text-sm">Every listing is checked to ensure it's genuine.</p>
                </div>
                <div className="p-6 bg-teal-800 rounded-2xl transform transition hover:scale-105">
                  <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-teal-600/50">
                    <CheckCircle className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Zero Brokerage</h3>
                  <p className="text-teal-200 text-sm">Save months of rent by avoiding brokerage fees.</p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* VIEW: BROWSE */}
        {currentView === 'browse' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-8 flex flex-wrap items-center gap-4 sticky top-20 z-40">
              <div className="flex items-center text-gray-500 mr-4">
                <Filter className="h-5 w-5 mr-2" />
                <span className="font-bold">Filters:</span>
              </div>

              {['all', '1', '2', '3', '4'].map((bhk) => (
                <button
                  key={bhk}
                  onClick={() => setFilterBHK(bhk)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filterBHK === bhk
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                  {bhk === 'all' ? 'All Properties' : `${bhk} BHK`}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProperties.length > 0 ? (
                filteredProperties.map(p => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    onViewDetails={setSelectedProperty}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-20 text-gray-500">
                  <div className="text-6xl mb-4">🏠</div>
                  <p>No properties found matching your criteria.</p>
                  <button
                    onClick={() => setFilterBHK('all')}
                    className="text-teal-600 font-bold mt-2 hover:underline"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW: AUTH (LOGIN/SIGNUP) */}
        {currentView === 'login' && (
          <AuthPage type="login" navigate={navigate} />
        )}

        {/* VIEW: POST PROPERTY */}
        {currentView === 'post' && (
          <PostProperty
            onPost={handlePostProperty}
            onCancel={() => navigate('home')}
            user={user}
            navigate={navigate}
          />
        )}

        {/* VIEW: MY PROPERTIES */}
        {currentView === 'my-properties' && user && (
          <MyProperties
            properties={properties}
            user={user}
            onDelete={handleDeleteProperty}
            navigate={navigate}
          />
        )}

        {/* VIEW: CHAT LIST */}
        {currentView === 'chats' && user && (
          <ChatList
            chats={chatSessions}
            currentUser={user}
            onOpenChat={(prop) => {
              setActiveChatProperty(prop);
            }}
          />
        )}

        {/* VIEW: USER PROFILE */}
        {currentView === 'profile' && user && (
          <UserProfile
            user={user}
            onUpdateUser={handleUpdateUser}
            properties={properties}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-400 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center md:text-left grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-4">HouseHunt</h3>
            <p className="text-sm">The world's largest NoBrokerage property site.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">For Tenants</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white cursor-pointer">Search Listings</li>
              <li className="hover:text-white cursor-pointer">Post Requirement</li>
              <li className="hover:text-white cursor-pointer">Rental Agreement</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">For Owners</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white cursor-pointer">Post Property</li>
              <li className="hover:text-white cursor-pointer">My Listings</li>
              <li className="hover:text-white cursor-pointer">Owner Advice</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Contact Us</h4>
            <p className="text-sm">help@househunt.com</p>
            <p className="text-sm">+91 999 888 7777</p>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {selectedProperty && (
        <PropertyDetailsModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onChat={handleChatStart}
        />
      )}

      {/* Chat Window Overlay */}
      {activeChatProperty && user && (
        <ChatWindow
          property={activeChatProperty}
          currentUser={user}
          onClose={() => setActiveChatProperty(null)}
        />
      )}
    </div>
  );
}
