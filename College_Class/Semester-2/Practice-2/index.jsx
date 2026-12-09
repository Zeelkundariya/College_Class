import { useState } from "react";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <h2>{count}</h2>

      <button onClick={() => setCount(count + 1)}>+</button>

      <button onClick={() => count > 0 && setCount(count - 1)}>
        -
      </button>

      <button onClick={() => setCount(0)}>Reset</button>
    </>
  );
}

export default App;



import { useState } from "react";

function App() {
  const [show, setShow] = useState(false);

  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? "Hide" : "Show"}
      </button>

      {show && <p>Hello React!</p>}
    </>
  );
}

export default App;




import { useState } from "react";

function App() {
  const [disabled, setDisabled] = useState(false);

  return (
    <button
      disabled={disabled}
      onClick={() => setDisabled(true)}
    >
      Click Me
    </button>
  );
}

export default App;




import { useState } from "react";

function App() {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);

  const handleLike = () => {
    if (liked) {
      setCount(count - 1);
    } else {
      setCount(count + 1);
    }
    setLiked(!liked);
  };

  return (
    <>
      <button onClick={handleLike}>
        {liked ? "Liked" : "Like"}
      </button>

      <h3>Likes: {count}</h3>
    </>
  );
}

export default App;





import { useState } from "react";

function App() {
  const [text, setText] = useState("");

  return (
    <>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <p>{text}</p>
    </>
  );
}

export default App;





import { useState } from "react";

function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log({
      name,
      email,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <button>Submit</button>
    </form>
  );
}

export default App;




import { useState } from "react";

function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name) {
      alert("Name Required");
      return;
    }

    if (!email.includes("@")) {
      alert("Invalid Email");
      return;
    }

    alert("Submitted");
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        placeholder="Name"
        onChange={(e) => setName(e.target.value)}
      />

      <input
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <button>Submit</button>
    </form>
  );
}

export default App;




import { useState } from "react";

function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const valid = name && email.includes("@");

  return (
    <form>
      <input
        onChange={(e) => setName(e.target.value)}
      />

      <input
        onChange={(e) => setEmail(e.target.value)}
      />

      <button disabled={!valid}>
        Submit
      </button>
    </form>
  );
}

export default App;





function App() {
  const fruits = ["Apple", "Mango", "Banana"];

  return (
    <ul>
      {fruits.map((fruit, index) => (
        <li key={index}>{fruit}</li>
      ))}
    </ul>
  );
}

export default App;




import { useState } from "react";

function App() {
  const [item, setItem] = useState("");
  const [list, setList] = useState([]);

  const addItem = () => {
    setList([...list, item]);
    setItem("");
  };

  return (
    <>
      <input
        value={item}
        onChange={(e) => setItem(e.target.value)}
      />

      <button onClick={addItem}>Add</button>

      {list.map((i, index) => (
        <p key={index}>{i}</p>
      ))}
    </>
  );
}

export default App;






import { useState } from "react";

function App() {
  const [list, setList] = useState(["Apple", "Mango"]);

  const deleteItem = (index) => {
    setList(list.filter((_, i) => i !== index));
  };

  return (
    <>
      {list.map((item, index) => (
        <div key={index}>
          {item}
          <button onClick={() => deleteItem(index)}>
            Delete
          </button>
        </div>
      ))}
    </>
  );
}

export default App;



import { useState } from "react";

function App() {
  const [tasks, setTasks] = useState([
    { text: "Study", done: false }
  ]);

  const toggle = () => {
    setTasks([
      {
        ...tasks[0],
        done: !tasks[0].done
      }
    ]);
  };

  return (
    <>
      <p
        style={{
          textDecoration:
            tasks[0].done ? "line-through" : "none"
        }}
      >
        {tasks[0].text}
      </p>

      <button onClick={toggle}>
        Complete
      </button>
    </>
  );
}

export default App;





function Child({ name }) {
  return <h2>{name}</h2>;
}

function App() {
  return <Child name="Zeel" />;
}

export default App;




function Child({ sendData }) {
  return (
    <button onClick={() => sendData("Hello Parent")}>
      Send
    </button>
  );
}

function App() {
  const receiveData = (msg) => {
    alert(msg);
  };

  return <Child sendData={receiveData} />;
}

export default App;




function Button({ label, onClick }) {
  return (
    <button onClick={onClick}>
      {label}
    </button>
  );
}

function App() {
  return (
    <Button
      label="Click Me"
      onClick={() => alert("Clicked")}
    />
  );
}

export default App;





import { useState } from "react";

function App() {
  const [login, setLogin] = useState(false);

  return (
    <>
      {login ? (
        <>
          <h2>Welcome User</h2>
          <button onClick={() => setLogin(false)}>
            Logout
          </button>
        </>
      ) : (
        <button onClick={() => setLogin(true)}>
          Login
        </button>
      )}
    </>
  );
}

export default App;




    import { useState, useEffect } from "react";

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  }, []);

  return (
    <>
      {loading ? <h2>Loading...</h2> : <h2>Data Loaded</h2>}
    </>
  );
}

export default App;




import { useState, useEffect } from "react";

function App() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  return (
    <>
      {users.map((user) => (
        <p key={user.id}>{user.name}</p>
      ))}
    </>
  );
}

export default App;




import { useState, useEffect } from "react";

function App() {
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("wrong-url")
      .catch(() => setError("API Failed"));
  }, []);

  return <h2>{error}</h2>;
}

export default App;




function App() {
  const data = [];

  return (
    <>
      {data.length === 0 ? (
        <h2>No Data Found</h2>
      ) : (
        data.map((item) => <p>{item}</p>)
      )}
    </>
  );
}

export default App;




import { useState, useEffect } from "react";

function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return <h2>{count}</h2>;
}

export default App;




import { useState } from "react";

function App() {
  const [show, setShow] = useState(false);

  return (
    <>
      <input
        type={show ? "text" : "password"}
      />

      <button
        onClick={() => setShow(!show)}
      >
        Show
      </button>
    </>
  );
}

export default App;




import { useState } from "react";

function App() {
  const [text, setText] = useState("");

  return (
    <>
      <textarea
        value={text}
        onChange={(e) =>
          setText(e.target.value)
        }
      />

      <p>Characters: {text.length}</p>
    </>
  );
}

export default App;



import { useState } from "react";

function App() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)}>
        Open
      </button>

      {open && (
        <div>
          <h2>Modal</h2>

          <button
            onClick={() => setOpen(false)}
          >
            Close
          </button>
        </div>
      )}
    </>
  );
}

export default App;




import { useState } from "react";

function App() {
  const [open, setOpen] = useState(null);

  return (
    <>
      <button onClick={() => setOpen(1)}>
        Section 1
      </button>

      {open === 1 && <p>Content 1</p>}

      <button onClick={() => setOpen(2)}>
        Section 2
      </button>

      {open === 2 && <p>Content 2</p>}
    </>
  );
}

export default App;




import React, { useState } from "react";

const Child = React.memo(() => {
  console.log("Child Render");
  return <h2>Child</h2>;
});

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Child />

      <button
        onClick={() =>
          setCount(count + 1)
        }
      >
        {count}
      </button>
    </>
  );
}

export default App;


import { useMemo, useState } from "react";

function App() {
  const [count, setCount] = useState(0);

  const square = useMemo(() => {
    console.log("Calculating");
    return count * count;
  }, [count]);

  return (
    <>
      <h2>{square}</h2>

      <button
        onClick={() =>
          setCount(count + 1)
        }
      >
        Increment
      </button>
    </>
  );
}

export default App;




import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

function Home() {
  return <h2>Home Page</h2>;
}

function About() {
  return <h2>About Page</h2>;
}

function App() {
  return (
    <BrowserRouter>
      <Link to="/">Home</Link>
      <br />
      <Link to="/about">About</Link>

      <Routes>
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<About />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;



import { useState } from "react";

function App() {
  const [name, setName] = useState("");

  const saveData = () => {
    localStorage.setItem("name", name);
  };

  return (
    <>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <button onClick={saveData}>
        Save
      </button>
    </>
  );
}

export default App;



import { useState } from "react";

function App() {
  const [count, setCount] = useState(
    Number(localStorage.getItem("count")) || 0
  );

  const increment = () => {
    const newCount = count + 1;

    setCount(newCount);

    localStorage.setItem(
      "count",
      newCount
    );
  };

  return (
    <>
      <h1>{count}</h1>

      <button onClick={increment}>
        Increment
      </button>
    </>
  );
}

export default App;




import { useState, useEffect } from "react";

function App() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch(
      "https://jsonplaceholder.typicode.com/users"
    )
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  return (
    <>
      {users.map((user) => (
        <h3 key={user.id}>
          {user.name}
        </h3>
      ))}
    </>
  );
}

export default App;




import { useReducer } from "react";

function reducer(state, action) {
  switch (action.type) {
    case "increment":
      return state + 1;

    case "decrement":
      return state - 1;

    case "reset":
      return 0;

    default:
      return state;
  }
}

function App() {
  const [count, dispatch] =
    useReducer(reducer, 0);

  return (
    <>
      <h1>{count}</h1>

      <button
        onClick={() =>
          dispatch({
            type: "increment",
          })
        }
      >
        +
      </button>

      <button
        onClick={() =>
          dispatch({
            type: "decrement",
          })
        }
      >
        -
      </button>

      <button
        onClick={() =>
          dispatch({ type: "reset" })
        }
      >
        Reset
      </button>
    </>
  );
}

export default App;