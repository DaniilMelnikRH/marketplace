import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function OrdersPage({ user }) {
  const [buyerOrders, setBuyerOrders] = useState([]);
  const [sellerOrders, setSellerOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('buying');

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      const [buyerRes, sellerRes] = await Promise.all([
        axios.get(`${API_URL}/orders?userId=${user.id}&role=buyer`),
        axios.get(`${API_URL}/orders?userId=${user.id}&role=seller`)
      ]);
      setBuyerOrders(buyerRes.data);
      setSellerOrders(sellerRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
      alert(`Статус заказа изменен на "${newStatus}"`);
    } catch (err) {
      alert('Ошибка обновления статуса');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      pending: 'Ожидает подтверждения',
      confirmed: 'Подтвержден',
      completed: 'Выполнен',
      cancelled: 'Отменен'
    };
    return texts[status] || status;
  };

  const OrderTable = ({ orders, isSeller }) => (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left">Товар</th>
            <th className="px-4 py-3 text-left">Продавец/Покупатель</th>
            <th className="px-4 py-3 text-right">Сумма</th>
            <th className="px-4 py-3 text-center">Статус</th>
            <th className="px-4 py-3 text-left">Действия</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id} className="border-t">
              <td className="px-4 py-3">
                <div>
                  <p className="font-medium">{order.listing_title}</p>
                  <p className="text-sm text-gray-500">Кол-во: {order.quantity}</p>
                </div>
              </td>
              <td className="px-4 py-3">
                {isSeller ? order.buyer_name : order.seller_name}
              </td>
              <td className="px-4 py-3 text-right font-semibold">
                {Number(order.total_price).toLocaleString()} ₽
              </td>
              <td className="px-4 py-3 text-center">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.status)}`}>
                  {getStatusText(order.status)}
                </span>
              </td>
              <td className="px-4 py-3">
                {isSeller && order.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateStatus(order.id, 'confirmed')}
                      className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                    >
                      Подтвердить
                    </button>
                    <button
                      onClick={() => updateStatus(order.id, 'cancelled')}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                    >
                      Отклонить
                    </button>
                  </div>
                )}
                {!isSeller && order.status === 'confirmed' && (
                  <button
                    onClick={() => updateStatus(order.id, 'completed')}
                    className="bg-primary text-white px-3 py-1 rounded text-sm hover:bg-secondary"
                  >
                    Подтвердить получение
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (!user) {
    return <div className="text-center py-12">Войдите, чтобы просмотреть заказы</div>;
  }

  if (loading) return <div className="text-center py-12">Загрузка...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6"><Icon name="box" className="w-4 h-4" /> Мои заказы</h1>
      
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('buying')}
            className={`px-6 py-3 font-semibold transition ${activeTab === 'buying' ? 'text-primary border-b-2 border-primary' : 'text-gray-500'}`}
          >
            Я покупаю
          </button>
          <button
            onClick={() => setActiveTab('selling')}
            className={`px-6 py-3 font-semibold transition ${activeTab === 'selling' ? 'text-primary border-b-2 border-primary' : 'text-gray-500'}`}
          >
            Я продаю
          </button>
        </div>
        
        <div className="p-4">
          {activeTab === 'buying' ? (
            buyerOrders.length === 0 ? (
              <p className="text-center text-gray-500 py-8">У вас нет заказов как у покупателя</p>
            ) : (
              <OrderTable orders={buyerOrders} isSeller={false} />
            )
          ) : (
            sellerOrders.length === 0 ? (
              <p className="text-center text-gray-500 py-8">У вас нет заказов как у продавца</p>
            ) : (
              <OrderTable orders={sellerOrders} isSeller={true} />
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default OrdersPage;