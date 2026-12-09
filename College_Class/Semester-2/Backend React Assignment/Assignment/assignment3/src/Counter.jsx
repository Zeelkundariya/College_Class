import { useState } from "react";

function Counter({ initialValue }) {
  const [count, setCount] = useState(initialValue);

  function increase() {
    setCount(count + 1);
  }

  function decrease() {
    if (count > 0) {
      setCount(count - 1);
    }
  }

  function reset() {
    setCount(initialValue);
  }

  return (
    <div style={styles.card}>
      <h2>Count: {count}</h2>

      <div style={styles.btnBox}>
        <button onClick={increase}>+</button>
        <button onClick={decrease}>-</button>
        <button onClick={reset}>Reset</button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    padding: "20px",
    margin: "15px",
    borderRadius: "10px",
    background: "#12bbb3ff",
    width: "200px",
    textAlign: "center",
  },
  btnBox: {
    display: "flex",
    justifyContent: "space-around",
  },
};

export default Counter;
