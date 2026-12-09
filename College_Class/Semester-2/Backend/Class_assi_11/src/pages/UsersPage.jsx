import { useGetUsersQuery } from "../features/api/apiSlice";

function UsersPage() {
  const { data, isLoading, error } = useGetUsersQuery();

  if (isLoading) return <h2>Loading...</h2>;
  if (error) return <h2>Error</h2>;

  return (
    <div>
      <h1>Users</h1>
      {data.map((user) => (
        <p key={user.id}>{user.name}</p>
      ))}
    </div>
  );
}

export default UsersPage; 