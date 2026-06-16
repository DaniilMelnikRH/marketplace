import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function MyListingsPage({ user }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchListings();
    }
  }, [user]);

  const fetchListings = async () => {
    try {
      const response = await axios.get(`${API_URL}/listings?sellerId=${user.id}`);
      setListings(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Удалить объявление?')) {
      await axios.delete(`${API_URL}/listings/${id}`);
      fetchListings();
    }
  };

  if (!user) return <div className="text-center py-12">Войдите в систему</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Мои объявления</h1>
      <Link to="/create" className="inline-block bg-primary text-white px-4 py-2 rounded-lg mb-4">
        + Новое объявление
      </Link>
      {listings.map(listing => (
        <div key={listing.id} className="border rounded-lg p-4 mb-3">
          <h3 className="font-semibold">{listing.title}</h3>
          <p>{listing.price} ₽</p>
          <button onClick={() => handleDelete(listing.id)} className="text-red-500">Удалить</button>
        </div>
      ))}
    </div>
  );
}

export default MyListingsPage;