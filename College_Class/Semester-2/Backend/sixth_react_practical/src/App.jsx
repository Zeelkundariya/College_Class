import { useState } from 'react'

function App() {

  const [fruits, setFruits] = useState([
    { name: "Apple", isHighlighted: false },
    { name: "Mango", isHighlighted: false },
    { name: "Guava", isHighlighted: false }
  ]);
  const [showList, setShowList] = useState(true);

  const handleButton = (index) => {
    const updated = fruits.map((fruit, i) => {
      if (i === index) {
        return { ...fruit, isHighlighted: !fruit.isHighlighted };
      }
      return fruit;
    });
    setFruits(updated);
  };

  return (
    <div>
      <button onClick={() => setShowList(!showList)}>
        {showList ? "Hide List" : "Show List"}
      </button>
      <br /><br />
      {showList &&
        fruits.map((it, index) => (
          <div key={index}>
            <p className={it.isHighlighted ? "highlighted" : ""}>
              {it.name}
            </p>
            <button onClick={() => handleButton(index)}>
              Click
            </button>
          </div>
        ))
      }
    </div>
  );
}

export default App;