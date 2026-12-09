import { useParams } from "react-router-dom";
import { useGetPostByIdQuery } from "../features/api";

function Details() {

  const { id } = useParams();

  const { data, isLoading } = useGetPostByIdQuery(id);

  if (isLoading) return <h3>Loading...</h3>;

  return (
    <div>

      <h2>Details Page</h2>

      <h3>{data.title}</h3>

      <p>{data.body}</p>

    </div>
  );
}

export default Details;