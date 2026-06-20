import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function ListingPage({ user, showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const isOwner = user && listing && user.id === listing.seller_id;

  useEffect(() => {
    fetchListing();
    fetchTags();
  }, [id]);

  const fetchListing = async () => {
    try {
      const response = await axios.get(`${API_URL}/listings/${id}`);
      setListing(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTags = async () => {
    try {
      const response = await axios.get(`${API_URL}/tags/listing/${id}`);
      setTags(response.data);
    } catch (err) {
      console.error('Error fetching tags:', err);
    }
  };

  const handleOrder = async () => {
    if (!user) {
      localStorage.setItem('redirectAfterLogin', `/listing/${id}`);
      navigate('/login');
      return;
    }
    
    if (isOwner) {
      showToast('Вы не можете купить свой собственный товар', 'error');
      return;
    }
    
    if (orderQuantity > listing.quantity) {
      showToast(`Доступно только ${listing.quantity} единиц товара`, 'error');
      return;
    }
    
    setOrdering(true);
    try {
      await axios.post(`${API_URL}/orders`, {
        listing_id: listing.id,
        buyer_id: user.id,
        seller_id: listing.seller_id,
        quantity: orderQuantity
      });
      showToast('Заказ оформлен! Продавец свяжется с вами.', 'success');
      navigate('/profile');
    } catch (err) {
      showToast('Ошибка: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-500 dark:text-gray-400">Загрузка...</div>;
  if (!listing) return <div className="text-center py-12 text-gray-500 dark:text-gray-400">Объявление не найдено</div>;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="h-96 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
          {listing.image_url ? (
            <img src={listing.image_url} alt={listing.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-gray-400 dark:text-gray-500 text-6xl"><Icon name="photo" className="w-5 h-5 text-gray-400"></Icon></span>
          )}
        </div>
        
        <div className="p-6">
          <h1 className="text-3xl font-bold mb-2 dark:text-white">{listing.title}</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {listing.category_name} • {listing.seller_name}
          </p>
          
          {tags.length > 0 && (
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <span 
                    key={tag.id} 
                    className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs px-3 py-1.5 rounded-full flex items-center gap-1"
                  >
                    <span><Icon name="tag" className="w-4 h-4" /></span> {tag.name}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {tags.length === 0 && (
            <div className="mb-4">
              <span className="text-xs text-gray-400 dark:text-gray-500">Без тэгов</span>
            </div>
          )}
          
          <div className="text-4xl font-bold text-primary mb-4">
            {Number(listing.price).toLocaleString()} ₽
          </div>
          
          {listing.quantity <= 10 && listing.quantity > 0 && (
            <div className="mb-4 text-sm text-red-600 dark:text-red-400 font-semibold">
              Осталось всего {listing.quantity} единиц!
            </div>
          )}
          {listing.quantity === 0 && (
            <div className="mb-4 text-sm text-red-600 dark:text-red-400 font-semibold">
              <Icon name="x" className="w-4 h-4" /> Товар закончился
            </div>
          )}
          
          <div className="border-t dark:border-gray-700 border-b py-4 my-4">
            <h3 className="font-semibold mb-2 dark:text-white">Описание</h3>
            <p className="text-gray-700 dark:text-gray-300">{listing.description || 'Описание отсутствует'}</p>
          </div>
          
          <div className="mb-6">
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2"><Icon name="phone" className="w-3 h-3" /> Контакты продавца: {listing.seller_phone || 'Не указан'}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2"><Icon name="box" className="w-3 h-3" /> Доступно: {listing.quantity} шт.</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2"><Icon name="eye" className="w-3 h-3" /> Просмотров: {listing.views}</div>
          </div>
          
          {isOwner ? (
            <div className="bg-gray-100 dark:bg-gray-700 text-center py-3 rounded-lg text-gray-500 dark:text-gray-400">
                Это ваше объявление
            </div>
          ) : listing.quantity === 0 ? (
            <div className="bg-gray-100 dark:bg-gray-700 text-center py-3 rounded-lg text-gray-500 dark:text-gray-400">
              <Icon name="gear" className="w-4 h-4" /> Товар закончился
            </div>
          ) : (
            <>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2 dark:text-white">Количество:</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setOrderQuantity(Math.max(1, orderQuantity - 1))}
                    className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition text-xl font-bold"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={orderQuantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setOrderQuantity(Math.min(listing.quantity, Math.max(1, isNaN(val) ? 1 : val)));
                    }}
                    min="1"
                    max={listing.quantity}
                    className="w-20 text-center border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-2 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => setOrderQuantity(Math.min(listing.quantity, orderQuantity + 1))}
                    className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition text-xl font-bold"
                  >
                    +
                  </button>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    доступно: {listing.quantity}
                  </span>
                </div>
              </div>
              <button
                onClick={handleOrder}
                disabled={ordering}
                className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {ordering ? 'Оформление...' : ` Заказать ${orderQuantity} шт. на ${(listing.price * orderQuantity).toLocaleString()} ₽`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ListingPage;