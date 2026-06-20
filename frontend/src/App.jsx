import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ListingPage from './pages/ListingPage';
import CreateListingPage from './pages/CreateListingPage';
import OrdersPage from './pages/OrdersPage';
import ReportsPage from './pages/ReportsPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import MyListingsPage from './pages/MyListingsPage';
import EditListingPage from './pages/EditListingPage';
import { useToast } from './hooks/useToast';
import Icon from './components/Icon';
import './index.css';

function App() {
  const [user, setUser] = React.useState(null);
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [darkMode, setDarkMode] = React.useState(localStorage.getItem('darkMode') === 'true');
  const { showToast, ToastContainer } = useToast();
  const token = localStorage.getItem('token');

  React.useEffect(() => {
    if (token) {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      setUser(userData);
    }
  }, [token]);

  React.useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setShowDropdown(false);
    showToast('Вы вышли из аккаунта', 'info');
    setTimeout(() => {
      window.location.href = '/';
    }, 500);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    showToast(darkMode ? 'Светлая тема активирована' : 'Темная тема активирована', 'success');
  };

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.user-menu')) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <Router>
      <ToastContainer />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-200">
        <nav className="bg-white dark:bg-gray-800 shadow-lg sticky top-0 z-50 transition-colors duration-200">
          <div className="container mx-auto px-4 py-3">
            <div className="flex justify-between items-center">
              <Link 
                to="/" 
                className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent hover:opacity-80 transition"
              >
                MarketPlace
              </Link>
              
              <div className="flex space-x-6">
                <Link to="/create" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition font-medium">
                <div className="flex items-center gap-2">
                  <Icon name="plus" className="w-5 h-5 text-gray-400" /> Разместить объявление
                </div>
                </Link>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={toggleDarkMode}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  aria-label="Переключить тему"
                >
                  {darkMode ? (
                    <span className="text-xl"><Icon name="sun" className="w-4 h-4 text-gray-400" /></span>
                  ) : (
                    <span className="text-xl"><Icon name="moon" className="w-4 h-4 text-gray-400" /></span>
                  )}
                </button>
                
                <div className="relative user-menu">
                  {user ? (
                    <>
                      <button
                        onClick={() => setShowDropdown(!showDropdown)}
                        className="flex items-center space-x-2 focus:outline-none"
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-white font-bold">
                          {user.username?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {showDropdown && (
                        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-lg py-2 z-50 border dark:border-gray-700">
                          <div className="px-4 py-3 border-b dark:border-gray-700">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Вы вошли как</p>
                            <p className="font-semibold text-gray-800 dark:text-white">{user.username}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">{user.email}</p>
                          </div>
                          <Link
                            to="/profile"
                            onClick={() => setShowDropdown(false)}
                            className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                          >
                            Личный кабинет
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="block w-full text-left px-4 py-2 text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                          >
                            Выйти
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      to="/login"
                      className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-secondary transition"
                    >
                      Войти
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </nav>

        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/listing/:id" element={<ListingPage user={user} showToast={showToast} />} />
            <Route path="/create" element={<CreateListingPage user={user} showToast={showToast} />} />
            <Route path="/edit/:id" element={<EditListingPage user={user} showToast={showToast} />} />
            <Route path="/orders" element={<OrdersPage user={user} showToast={showToast} />} />
            <Route path="/reports" element={<ReportsPage user={user} showToast={showToast} />} />
            <Route path="/profile" element={<ProfilePage user={user} setUser={setUser} showToast={showToast} />} />
            <Route path="/my-listings" element={<MyListingsPage user={user} showToast={showToast} />} />
            <Route path="/login" element={<LoginPage setUser={setUser} showToast={showToast} />} />
            <Route path="/profile" element={<ProfilePage user={user} setUser={setUser} showToast={showToast} />} />
          </Routes>
        </main>

        <footer className="bg-dark dark:bg-gray-900 text-white py-6 mt-12 transition-colors duration-200">
          <div className="container mx-auto px-4 text-center">
            <p>MarketPlace — онлайн-площадка для поиска и заказа товаров</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;