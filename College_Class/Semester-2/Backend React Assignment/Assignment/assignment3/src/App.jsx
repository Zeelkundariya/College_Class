import Counter from "./Counter";

function App() {
  return (
    <div style={{ textAlign: "center" }}>
      <h1>Counter Dashboard</h1>

      <div style={{ display: "flex", justifyContent: "center" }}>
        <Counter initialValue={0} />
        <Counter initialValue={5} />
        <Counter initialValue={10} />
      </div>
    </div>
  );
}

export default App;
