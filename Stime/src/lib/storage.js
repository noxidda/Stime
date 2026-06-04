import { useState, useEffect, useCallback } from 'react';
import { db } from './db';

export const useLocalStorage = (key, initialValue) => {
  const [savedValue, setStoredValue] = useState(() => {
    try {
      const item = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });

  const updateValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(savedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.log(error);
    }
  }, [key, savedValue]);

  return [savedValue, updateValue];
};

export const useIndexedDB = (tableName, query = null) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const table = db.table(tableName);
      let result;
      
      if (query && typeof query === 'function') {
        result = await query(table);
      } else {
        result = await table.toArray();
      }
      
      setData(result);
      setError(null);
    } catch (err) {
      setError(err.message);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [tableName, query]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const add = useCallback(async (item) => {
    try {
      const table = db.table(tableName);
      const id = await table.add(item);
      const newItem = await table.get(id);
      setData(prev => [...prev, newItem]);
      // Update localStorage for dashboard counts
      const allItems = await table.toArray();
      localStorage.setItem(tableName, JSON.stringify(allItems));
      return newItem;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [tableName]);

  const update = useCallback(async (id, changes) => {
    try {
      const table = db.table(tableName);
      await table.update(id, changes);
      const updated = await table.get(id);
      setData(prev => prev.map(item => item.id === id ? updated : item));
      const allItems = await table.toArray();
      localStorage.setItem(tableName, JSON.stringify(allItems));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [tableName]);

  const remove = useCallback(async (id) => {
    try {
      const table = db.table(tableName);
      await table.delete(id);
      setData(prev => prev.filter(item => item.id !== id));
      const allItems = await table.toArray();
      localStorage.setItem(tableName, JSON.stringify(allItems));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [tableName]);

  return { data, loading, error, add, update, remove };
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const getTimeRemaining = (targetDate) => {
  const now = new Date();
  const target = new Date(targetDate);
  const diff = target - now;

  if (diff <= 0) return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { expired: false, days, hours, minutes, seconds };
};