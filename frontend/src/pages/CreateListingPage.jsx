import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function CreateListingPage({ user, showToast }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(false);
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
    fetchCategories();
  }, [user, navigate]);

  useEffect(() => {
    if (formData.category_id) {
      fetchTagsByCategory(formData.category_id);
      setSelectedTags([]);
    } else {
      setTags([]);
      setSelectedTags([]);
    }
  }, [formData.category_id]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTagsByCategory = async (categoryId) => {
    try {
      const response = await axios.get(`${API_URL}/tags?categoryId=${categoryId}`);
      setTags(response.data);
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

  const handleTagToggle = (tagId) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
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
        setFormData(prev => ({
          ...prev,
          image_url: response.data.imageUrl
        }));
        showToast('Изображение загружено!', 'success');
      }
    } catch (err) {
      showToast('Ошибка загрузки: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      showToast('Введите название товара', 'error');
      return;
    }
    if (!formData.description.trim()) {
      showToast('Введите описание товара', 'error');
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      showToast('Введите корректную цену (больше 0)', 'error');
      return;
    }
    if (!formData.quantity || parseInt(formData.quantity) < 1) {
      showToast('Введите количество (минимум 1)', 'error');
      return;
    }
    if (!formData.category_id) {
      showToast('Выберите категорию', 'error');
      return;
    }
    if (!formData.image_url) {
      showToast('Загрузите фотографию товара', 'error');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/listings`, {
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        seller_id: user.id,
        category_id: formData.category_id
      });
      
      if (selectedTags.length > 0) {
        await axios.post(`${API_URL}/tags/${response.data.id}/tags`, {
          tagIds: selectedTags
        });
      }
      
      showToast('Объявление успешно создано!', 'success');
      setTimeout(() => {
        navigate(`/listing/${response.data.id}`);
      }, 1000);
    } catch (err) {
      showToast('Ошибка: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 dark:text-white">
          Новое объявление
      </h1>
      
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">Название *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Например: iPhone 14 Pro"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-white">Описание *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Опишите состояние, комплектацию, условия продажи..."
          />
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1 dark:text-white">Цена *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="1"
              step="1"
              className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="1000"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-1 dark:text-white">Количество *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              className="w-full border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-1 dark:text-white">Категория *</label>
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
        </div>
        
        {formData.category_id && tags.length > 0 && (
          <div>
            <label className="block text-sm font-semibold mb-2 dark:text-white">
              <div className="flex items-center gap-2">
                <Icon name="tag" className="w-5 h-5 text-gray-400"></Icon>
                Тэги (опционально)
              </div>
            </label>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => handleTagToggle(tag.id)}
                  className={`px-3 py-1 rounded-full text-sm transition ${
                    selectedTags.includes(tag.id)
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {formData.category_id && tags.length === 0 && (
          <div className="text-sm text-gray-500 dark:text-gray-400 italic">
            Для выбранной категории пока нет тэгов
          </div>
        )}
        
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
          <label className="block text-sm font-semibold mb-2 dark:text-white">
            <div className="flex items-center gap-2">
              <Icon name="photo" className="w-4 h-4 text-gray-400"></Icon>
              Фотография товара *
            </div>
          </label>
          
          {formData.image_url && (
            <div className="mb-3">
              <img 
                src={formData.image_url} 
                alt="Preview" 
                className="w-32 h-32 object-cover rounded-lg border dark:border-gray-600"
              />
              <button
                type="button"
                onClick={() => setFormData({...formData, image_url: ''})}
                className="text-red-500 dark:text-red-400 text-sm mt-1 hover:underline"
              >
                Удалить фото
              </button>
            </div>
          )}
          
        <div className="flex items-center gap-3">
          <label className={`cursor-pointer bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition flex items-center gap-2 ${uploadingImage ? 'opacity-50' : ''}`}>
            {uploadingImage ? (
              <>
                Загрузка...
              </>
            ) : (
              <>
                <Icon name="file" className="w-4 h-4 text-gray-400"/>
                Выбрать файл
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploadingImage}
              className="hidden"
            />
          </label>
          <span className="text-sm text-gray-500 dark:text-gray-400">JPG, PNG, GIF до 5MB</span>
        </div>
          
          {!formData.image_url && (
            <p className="text-xs text-red-500 dark:text-red-400 mt-2">
              <div className="flex items-center gap-2">
                <Icon name="exclamation" className="w-4 h-4 text-red-400"></Icon>
                Обязательное поле. Загрузите фотографию товара.
              </div>
            </p>
          )}
        </div>
        
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-primary to-secondary text-white py-3 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? 'Публикация...' : 'Опубликовать объявление'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-3 border dark:border-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
          >
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateListingPage;