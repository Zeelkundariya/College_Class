// pages/UserDetailsPage.jsx
import { useParams } from "react-router-dom";
import { useGetUserByIdQuery } from "../features/api/apiSlice";
import UserProfile from "../components/UserProfile";

function UserDetailsPage() {
  const { id } = useParams();

  const { data, isLoading } = useGetUserByIdQuery(id);

  if (isLoading) return <h2>Loading...</h2>;

  return <UserProfile user={data} />;
}

export default UserDetailsPage;