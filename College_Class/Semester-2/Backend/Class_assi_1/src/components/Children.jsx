import Card from "./Card";

function Children({ posts }) {

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>

      {posts.map((post) => (
        <Card key={post.id} post={post} />
      ))}

    </div>
  );
}

export default Children;