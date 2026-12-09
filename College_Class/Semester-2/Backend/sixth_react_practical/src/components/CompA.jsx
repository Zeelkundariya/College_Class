
import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUsers } from '../features/apiThunk/userSlice';

function CompA() {
  const { data, loading, error } = useSelector((state) => state.users);
  const dispatch = useDispatch();

  useEffect(() => {
    console.log('CompA mounting...');
    dispatch(fetchUsers());
  }, [dispatch]);

  if (loading) return <p>CompA: Loading...</p>;
  if (error) return <p>CompA: Error - {error}</p>;

  return (
    <div style={{ border: '1px solid blue', padding: '10px', margin: '10px' }}>
      <h2>CompA (Fetches First)</h2>
      <ul>{data.map(user => <li key={user.id}>{user.name}</li>)}</ul>
      <p>Total users: {data.length}</p>
    </div>
  );
}

export default CompA;