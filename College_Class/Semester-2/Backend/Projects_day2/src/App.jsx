import React, { useState, useEffect } from "react";

function App() {
  const [count, setCount] = useState(() => {
    const savedCount = localStorage.getItem("counter");
    return savedCount ? Number(savedCount) : 0;
  });

  useEffect(() => {
    localStorage.setItem("counter", count);
  }, [count]);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>Counter</h2>
        <h1>{count}</h1>

        <div style={styles.buttons}>
          <button onClick={() => setCount(count + 1)}>Increment</button>
          <button onClick={() => setCount(count - 1)}>Decrement</button>
          <button onClick={() => setCount(0)}>Reset</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#f4f4f4",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    backgroundColor: "#fff",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
    textAlign: "center",
    width: "300px",
  },
  buttons: {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    marginTop: "20px",
  },
};

export default App;
