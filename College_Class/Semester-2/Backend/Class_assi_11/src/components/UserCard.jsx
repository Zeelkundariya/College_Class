// components/UserCard.jsx
import { Link } from "react-router-dom";

function UserCard({ user }) {
  return (
    <div style={{ border: "1px solid gray", margin: 10, padding: 10 }}>
      <h3>{user.name}</h3>
      <p>{user.email}</p>

      {/* ROUTING */}
      <Link to={`/user/${user.id}`}>View Details</Link>
    </div>
  );
}

export default UserCard;