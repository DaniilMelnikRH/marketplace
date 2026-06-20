import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function ProfilePage({ user, setUser, showToast }) {
  const [activeTab, setActiveTab] = useState('my-listings');
  const [myListings, setMyListings] = useState([]);
  const [myOrdersAsBuyer, setMyOrdersAsBuyer] = useState([]);
  const [myOrdersAsSeller, setMyOrdersAsSeller] = useState([]);
  const [stats, setStats] = useState({ totalViews: 0, totalSales: 0, activeListings: 0 });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');
  
  const [profileForm, setProfileForm] = useState({
    username: user?.username || '',
    phone: user?.phone || '',
    email: user?.email || ''
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    showToast(darkMode ? 'Светлая тема активирована' : 'Темная тема активирована', 'success');
  };

  useEffect(() => {
    if (!user) return;
    fetchMyListings();
    fetchMyOrders();
    fetchStats();
  }, [user]);

  const fetchMyListings = async () => {
    try {
        const response = await axios.get(`${API_URL}/listings?sellerId=${user.id}`);
        setMyListings(response.data);
    } catch (err) {
        console.error(err);
    }
  };

  const fetchMyOrders = async () => {
    try {
      const [buyerRes, sellerRes] = await Promise.all([
        axios.get(`${API_URL}/orders?userId=${user.id}&role=buyer`),
        axios.get(`${API_URL}/orders?userId=${user.id}&role=seller`)
      ]);
      setMyOrdersAsBuyer(buyerRes.data);
      setMyOrdersAsSeller(sellerRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const listingsRes = await axios.get(`${API_URL}/listings?sellerId=${user.id}`);
      const totalViews = listingsRes.data.reduce((sum, l) => sum + (l.views || 0), 0);
      const activeListings = listingsRes.data.filter(l => l.status === 'active').length;
      
      const ordersRes = await axios.get(`${API_URL}/orders?userId=${user.id}&role=seller`);
      const completedOrders = ordersRes.data.filter(o => o.status === 'completed');
      const totalSales = completedOrders.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0);
      
      setStats({ totalViews, totalSales, activeListings });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const response = await axios.put(`${API_URL}/users/${user.id}`, profileForm);
      const updatedUser = { ...user, ...response.data };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showToast('Профиль обновлен', 'success');
    } catch (err) {
      showToast('Ошибка: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteListing = async (id) => {
      try {
        await axios.delete(`${API_URL}/listings/${id}`);
        await Promise.all([
          fetchMyListings(),
          fetchStats()
        ]);
        showToast('Объявление успешно удалено!', 'success');
      } catch (err) {
        showToast('Ошибка при удалении', 'error');
      }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, { status: newStatus });
      fetchMyOrders();
      showToast('Статус заказа обновлен', 'success');
    } catch (err) {
      showToast('Ошибка: ' + (err.response?.data?.error || err.message), 'error');
    }
  };

  if (!user) {
    return <div className="text-center py-12 dark:text-white">Пожалуйста, войдите в систему</div>;
  }

  if (loading) return <div className="text-center py-12 text-gray-500 dark:text-gray-400">Загрузка...</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 dark:text-white">
        <div className="flex items-center gap-2">
          <Icon name="user" className="w-5 h-5" /> Личный кабинет
        </div>
        </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 text-center">
          <div className="text-2xl font-bold text-primary">{stats.activeListings}</div>
          <div className="text-gray-500 dark:text-gray-400">Активных объявлений</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 text-center">
          <div className="text-2xl font-bold text-primary">{stats.totalViews}</div>
          <div className="text-gray-500 dark:text-gray-400">Всего просмотров</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.totalSales.toLocaleString()} ₽</div>
          <div className="text-gray-500 dark:text-gray-400">Выручка с продаж</div>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        <div className="flex border-b dark:border-gray-700 flex-wrap">
          <button
            onClick={() => setActiveTab('my-listings')}
            className={`px-6 py-3 font-medium transition ${activeTab === 'my-listings' ? 'border-b-2 text-primary border-primary' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            <div className="flex items-center gap-2">
              <Icon name="box" className="w-4 h-4" /> Мои объявления
            </div>
          </button>
          <button
            onClick={() => setActiveTab('orders-buyer')}
            className={`px-6 py-3 font-medium transition ${activeTab === 'orders-buyer' ? 'border-b-2 text-primary border-primary' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            <div className="flex items-center gap-2">
              <Icon name="cart" className="w-4 h-4" /> Заказы (покупатель)
            </div>
          </button>
          <button
            onClick={() => setActiveTab('orders-seller')}
            className={`px-6 py-3 font-medium transition ${activeTab === 'orders-seller' ? 'border-b-2 text-primary border-primary' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            <div className="flex items-center gap-2">
              <Icon name="letterbox" className="w-4 h-4" /> Заказы (продавец)
            </div>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-3 font-medium transition ${activeTab === 'settings' ? 'border-b-2 text-primary border-primary' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            <div className="flex items-center gap-2">
              <Icon name="gear" className="w-4 h-4" /> Настройки
            </div>
          </button>
        </div>
        
        <div className="p-6">
          {activeTab === 'my-listings' && (
            <div>
              <Link to="/create" className="inline-block bg-primary text-white px-4 py-2 rounded-lg mb-4 hover:bg-primary-dark transition">
                + Новое объявление
              </Link>
              {myListings.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">У вас пока нет объявлений</p>
              ) : (
                <div className="space-y-3">
                  {myListings.map(listing => (
                    <div key={listing.id} className="border dark:border-gray-700 rounded-lg p-4 flex justify-between items-center">
                      <div>
                        <Link to={`/listing/${listing.id}`} className="font-semibold text-primary hover:underline">
                          {listing.title}
                        </Link>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {Number(listing.price).toLocaleString()} ₽ • 
                          <div className="flex items-center gap-2">
                            <Icon name="eye" className="w-4 h-4" /> {listing.views || 0} просмотров • 
                          </div>
                          <div className="flex items-center gap-2">
                            <Icon name="box" className="w-4 h-4" /> {listing.quantity || 1} шт.
                          </div>
                        </p>
                        <span className={`text-xs px-2 py-1 rounded ${listing.status === 'active' ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>
                          {listing.status === 'active' ? 'Активно' : 'Продано'}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          to={`/edit/${listing.id}`}
                          className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition"
                          title="Редактировать"
                        >
                          <Icon name="pen" className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDeleteListing(listing.id)}
                          className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition"
                          title="Удалить"
                        >
                          <Icon name="trashBin" className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'orders-buyer' && (
            <div>
              {myOrdersAsBuyer.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">У вас нет заказов как у покупателя</p>
              ) : (
                <div className="space-y-3">
                  {myOrdersAsBuyer.map(order => (
                    <div key={order.id} className="border dark:border-gray-700 rounded-lg p-4">
                      <p className="font-semibold dark:text-white">{order.listing_title}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Продавец: {order.seller_name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Количество: {order.quantity}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Сумма: {Number(order.total_price).toLocaleString()} ₽</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        order.status === 'completed' ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' :
                        order.status === 'cancelled' ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300' :
                        'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
                      }`}>
                        {order.status === 'pending' ? 'Ожидает' : order.status === 'confirmed' ? 'Подтвержден' : order.status === 'completed' ? 'Завершен' : 'Отменен'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'orders-seller' && (
            <div>
              {myOrdersAsSeller.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">У вас нет заказов как у продавца</p>
              ) : (
                <div className="space-y-3">
                  {myOrdersAsSeller.map(order => (
                    <div key={order.id} className="border dark:border-gray-700 rounded-lg p-4">
                      <p className="font-semibold dark:text-white">{order.listing_title}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Покупатель: {order.buyer_name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Количество: {order.quantity}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Сумма: {Number(order.total_price).toLocaleString()} ₽</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Статус: 
                        <span className={`ml-1 px-2 py-0.5 rounded text-xs ${
                          order.status === 'completed' ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' :
                          order.status === 'cancelled' ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300' :
                          'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
                        }`}>
                          {order.status === 'pending' ? 'Ожидает' : order.status === 'confirmed' ? 'Подтвержден' : order.status === 'completed' ? 'Завершен' : 'Отменен'}
                        </span>
                      </p>
                        {order.status === 'pending' && (
                          <div className="mt-2 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                            <Icon name="phone" className="w-3 h-3" />
                            Контакт покупателя: {order.buyer_phone || 'не указан'}
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'settings' && (
            <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-semibold mb-1 dark:text-white">Имя пользователя</label>
                <input
                  type="text"
                  value={profileForm.username}
                  onChange={(e) => setProfileForm({...profileForm, username: e.target.value})}
                  className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Иван Иванов"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 dark:text-white">Email</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                  className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="example@mail.ru"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 dark:text-white">Телефон</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                  className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="+7 (999) 123-45-67"
                />
              </div>
              
              <div className="pt-4 border-t dark:border-gray-700">
                <label className="block text-sm font-semibold mb-3 dark:text-white">
                  <div className="flex items-center gap-2">
                    <Icon name="palette" className="w-4 h-4" /> Переключатель темы
                  </div>
                  </label>
                
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Текущая тема:</span>
                  <div 
                    onClick={toggleDarkMode}
                    className="relative w-48 cursor-pointer overflow-hidden rounded-lg shadow-md transition-all duration-300 hover:scale-105"
                  >
                    <div 
                      className={`flex transition-transform duration-500 ease-in-out ${
                        darkMode ? '-translate-x-full' : 'translate-x-0'
                      }`}
                    >
                      <div className="min-w-48 w-48 bg-white text-gray-800 px-4 py-2 text-center font-medium flex items-center justify-center gap-2">
                        <span><Icon name="sun" className="w-4 h-4" /></span> Светлая
                      </div>
                      <div className="min-w-48 w-48 bg-gray-800 text-white px-4 py-2 text-center font-medium flex items-center justify-center gap-2">
                        <span><Icon name="moon" className="w-4 h-4" /></span> Темная
                      </div>
                    </div>
                  </div>
                </div>
                
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
                  {darkMode ? 'Темная тема активна. Нажмите для переключения на светлую.' : 'Светлая тема активна. Нажмите для переключения на темную.'}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-3 pt-4">
                <button
                  type="submit"
                  disabled={updating}
                  className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition disabled:opacity-50 text-center"
                >
                  {updating ? 'Сохранение...' : 'Сохранить'}
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    showToast('Вы вышли из аккаунта', 'info');
                    setTimeout(() => {
                      window.location.href = '/';
                    }, 500);
                  }}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-center"
                >
                  Выйти
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;