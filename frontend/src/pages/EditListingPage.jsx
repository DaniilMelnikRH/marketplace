import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function EditListingPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    quantity: '1',
    category_id: '',
    image_url: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchListing();
    fetchCategories();
  }, [user, navigate, id]);

  const fetchListing = async () => {
    try {
      const response = await axios.get(`${API_URL}/listings/${id}`);
      if (response.data.seller_id !== user.id) {
        showToast('Вы не можете редактировать это объявление', 'error');
        navigate('/profile');
        return;
      }
      setFormData({
        title: response.data.title,
        description: response.data.description || '',
        price: response.data.price,
        quantity: response.data.quantity || 1,
        category_id: response.data.category_id || '',
        image_url: response.data.image_url || ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        showToast('Пожалуйста, выберите изображение', 'error');
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Файл слишком большой. Максимум 5 MB', 'error');
      return;
    }

    setUploadingImage(true);
    const formDataImg = new FormData();
    formDataImg.append('image', file);

    try {
      const response = await axios.post(`${API_URL}/upload`, formDataImg, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (response.data.success) {
        setFormData(prev => ({ ...prev, image_url: response.data.imageUrl }));
        showToast('Изображение загружено!', 'success');
      }
    } catch (err) {
      showToast('Ошибка загрузки: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`${API_URL}/listings/${id}`, {
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity) || 1,
        category_id: formData.category_id || null
      });
      showToast('Объявление обновлено!', 'success');
      navigate(`/listing/${id}`);
    } catch (err) {
      showToast('Ошибка: ' + err.response?.data?.error || err.message, 'error'); 
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-12 dark:text-white">Загрузка...</div>;

  return (
    <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 dark:text-white">
            <div className="flex items-center gap-2">
              <Icon name="pen" className="w-5 h-5 text-gray-400"></Icon>
              Редактирование объявления
          </div>
        </h1>
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">Название *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">Описание</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1 dark:text-white">Цена *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 dark:text-white">Количество</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">Категория</label>
          <select
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
            className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
          >
            <option value="">Выберите категорию</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
          <label className="block text-sm font-semibold mb-2 dark:text-white">
            <div className="flex items-center gap-2">
              <Icon name="photo" className="w-4 h-4 text-gray-400"></Icon>
              Фотография товара *
            </div>
          </label>
          {formData.image_url && (
            <div className="mb-3">
              <img src={formData.image_url} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
              <button type="button" onClick={() => setFormData({...formData, image_url: ''})} className="text-red-500 text-sm mt-1">Удалить фото</button>
            </div>
          )}
          <label className="cursor-pointer bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg">
            {uploadingImage ? 'Загрузка...' : 'Выбрать файл'}
            <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} className="hidden" />
          </label>
        </div>
        
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="flex-1 bg-primary text-white py-2 rounded-lg">
            {loading ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
          <button type="button" onClick={() => navigate('/profile')} className="px-6 py-2 border rounded-lg">
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditListingPage;