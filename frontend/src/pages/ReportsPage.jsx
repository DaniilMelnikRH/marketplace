import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function ReportsPage({ user }) {
  const [topListings, setTopListings] = useState([]);
  const [salesStats, setSalesStats] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exportType, setExportType] = useState('listings');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [topRes, salesRes, categoryRes] = await Promise.all([
        axios.get(`${API_URL}/reports/top-listings?limit=10`),
        axios.get(`${API_URL}/reports/sales-stats`),
        axios.get(`${API_URL}/reports/category-stats`)
      ]);
      setTopListings(topRes.data);
      setSalesStats(salesRes.data);
      setCategoryStats(categoryRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get(`${API_URL}/reports/export/csv?type=${exportType}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${exportType}_export.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Ошибка экспорта');
    }
  };

  if (loading) return <div className="text-center py-12">Загрузка отчетов...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold"><Icon name="stats" className="w-4 h-4" /> Аналитика и отчеты</h1>
      
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="font-semibold text-lg mb-3"> Экспорт данных</h3>
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-sm text-gray-600 mb-1">Тип данных</label>
            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value)}
              className="w-full border rounded-lg px-4 py-2"
            >
              <option value="listings">Объявления</option>
              <option value="orders">Заказы</option>
            </select>
          </div>
          <button
            onClick={handleExport}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-secondary transition"
          >
            Скачать CSV
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="font-semibold text-lg mb-4">🏆 Топ-10 популярных объявлений</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Название</th>
                <th className="px-4 py-2 text-left">Категория</th>
                <th className="px-4 py-2 text-right">Цена</th>
                <th className="px-4 py-2 text-right">Просмотры</th>
              </tr>
            </thead>
            <tbody>
              {topListings.map(item => (
                <tr key={item.id} className="border-t">
                  <td className="px-4 py-2">{item.title}</td>
                  <td className="px-4 py-2 text-gray-500">{item.category_name || '-'}</td>
                  <td className="px-4 py-2 text-right">{Number(item.price).toLocaleString()} ₽</td>
                  <td className="px-4 py-2 text-right">👁️ {item.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="font-semibold text-lg mb-4">💰 Статистика продаж</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Период</th>
                <th className="px-4 py-2 text-right">Кол-во заказов</th>
                <th className="px-4 py-2 text-right">Выручка</th>
                <th className="px-4 py-2 text-right">Средний чек</th>
              </tr>
            </thead>
            <tbody>
              {salesStats.map((stat, idx) => (
                <tr key={idx} className="border-t">
                  <td className="px-4 py-2">{new Date(stat.period).toLocaleDateString()}</td>
                  <td className="px-4 py-2 text-right">{stat.orders_count}</td>
                  <td className="px-4 py-2 text-right text-green-600">{Number(stat.total_revenue).toLocaleString()} ₽</td>
                  <td className="px-4 py-2 text-right">{Number(stat.avg_order_value).toLocaleString()} ₽</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="font-semibold text-lg mb-4">📁 Статистика по категориям</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Категория</th>
                <th className="px-4 py-2 text-right">Объявлений</th>
                <th className="px-4 py-2 text-right">Средняя цена</th>
                <th className="px-4 py-2 text-right">Продажи</th>
              </tr>
            </thead>
            <tbody>
              {categoryStats.map((cat, idx) => (
                <tr key={idx} className="border-t">
                  <td className="px-4 py-2">{cat.category}</td>
                  <td className="px-4 py-2 text-right">{cat.listings_count}</td>
                  <td className="px-4 py-2 text-right">{Number(cat.avg_price).toLocaleString()} ₽</td>
                  <td className="px-4 py-2 text-right text-green-600">{Number(cat.total_sales).toLocaleString()} ₽</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ReportsPage;