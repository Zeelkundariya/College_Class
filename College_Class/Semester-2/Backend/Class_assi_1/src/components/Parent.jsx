import { useGetPostsQuery } from "../features/api";
import Children from "./Children";

function Parent() {

  const { data, error, isLoading } = useGetPostsQuery();

  if (isLoading) return <h3>Loading...</h3>;

  if (error) return <h3>Error</h3>;

  return (
    <div>

      <h3>Parent Component</h3>

      <Children posts={data.slice(0, 10)} />

    </div>
  );
}

export default Parent;