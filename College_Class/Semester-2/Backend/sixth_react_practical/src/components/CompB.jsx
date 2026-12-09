import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUsers } from '../features/apiThunk/userSlice';

function CompB() {
  const { data, loading, error } = useSelector((state) => state.users);
  const dispatch = useDispatch();

  useEffect(() => {
    console.log('CompB mounting...');
    dispatch(fetchUsers());  // Same thunk—skips if data exists
  }, [dispatch]);

  if (loading) return <p>CompB: Loading...</p>;
  if (error) return <p>CompB: Error - {error}</p>;

  return (
    <div style={{ border: '1px solid green', padding: '10px', margin: '10px' }}>
      <h2>CompB (Uses Shared Data)</h2>
      <ul>{data.map(user => <li key={user.id}>{user.name}</li>)}</ul>
      <p>Total users: {data.length}</p>
    </div>
  );
}

export default CompB;