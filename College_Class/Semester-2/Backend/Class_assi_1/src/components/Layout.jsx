import { Outlet, Link } from "react-router-dom";

function Layout() {
  return (
    <div>

      <h2>My App</h2>

      <nav>
        <Link to="/">Home</Link>
      </nav>

      <hr />

      <Outlet />

    </div>
  );
}

export default Layout