import React, { useState, useEffect, useCallback } from 'react';
import Icon from '../components/Icon';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

function HomePage() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    tagId: ''
  });

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.tagId) params.append('tagId', filters.tagId);
      
      const response = await axios.get(`${API_URL}/listings?${params}`);
      setListings(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  useEffect(() => {
    fetchCategories();
  }, []);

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
      setAvailableTags(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCategoryChange = (value) => {
    setFilters(prev => ({
      ...prev,
      category: value,
      tagId: ''
    }));
    
    if (value) {
      fetchTagsByCategory(value);
    } else {
      setAvailableTags([]);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      tagId: ''
    });
    setAvailableTags([]);
  };

  return (
    <div>
      <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-8 mb-8 text-white">
        <h1 className="text-4xl font-bold mb-3">Находите товары быстро</h1>
        <p className="text-lg opacity-90">Объявления от частных лиц и компаний</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Поиск товаров..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <select
            value={filters.category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
          >
            <option value="">Все категории</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select
            value={filters.tagId}
            onChange={(e) => handleFilterChange('tagId', e.target.value)}
            className="border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
            disabled={!filters.category}
          >
            <option value="">
              {filters.category ? 'Все тэги' : 'Сначала выберите категорию'}
            </option>
            {availableTags.map(tag => (
              <option key={tag.id} value={tag.id}>{tag.name}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Цена от"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            className="border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
          />
          <input
            type="number"
            placeholder="Цена до"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
            className="border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
          />
        </div>
        
        {(filters.search || filters.category || filters.minPrice || filters.maxPrice || filters.tagId) && (
          <div className="mt-3 text-right">
            <button
              onClick={clearFilters}
              className="text-sm text-primary hover:underline"
            >
              Сбросить фильтры
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">Загрузка...</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
             Объявлений не найдено
          <p className="text-sm mt-2">Попробуйте изменить параметры поиска</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {listings.map((listing) => (
            <Link key={listing.id} to={`/listing/${listing.id}`} className="group">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="h-48 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  {listing.image_url ? (
                    <img src={listing.image_url} alt={listing.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-400 dark:text-gray-500">📷 Нет фото</span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition dark:text-white">
                    {listing.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">{listing.category_name || 'Без категории'}</p>
                  <p className="text-2xl font-bold text-primary">{Number(listing.price).toLocaleString()} ₽</p>
                  
                  {listing.quantity <= 10 && listing.quantity > 0 && (
                    <div className="mt-2">
                      <span className="text-xs text-red-500 dark:text-red-400 font-medium">
                        Осталось {listing.quantity} шт.
                      </span>
                    </div>
                  )}
                  {listing.quantity === 0 && (
                    <div className="mt-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        Нет в наличии
                      </span>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center mt-3 text-sm text-gray-400 dark:text-gray-500">
                    <span>
                      <div className="flex items-center gap-2">
                        <Icon name="eye" className="w-4 h-4" />{listing.views || 0}
                      </div>
                    </span>
                    <span>
                      <div className="flex items-center gap-2">
                        <Icon name="user" className="w-4 h-4" /> {listing.seller_name}
                      </div>
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default HomePage;