import { useNavigate } from "react-router-dom";

function Card({ post }) {

  const navigate = useNavigate();

  const handleClick = () => {

    navigate(`/details/${post.id}`);

  };

  return (
    <div
      onClick={handleClick}
      style={{
        border: "1px solid black",
        padding: "10px",
        width: "200px",
        cursor: "pointer",
      }}
    >

      <h4>{post.title}</h4>

    </div>
  );
}

export default Card;