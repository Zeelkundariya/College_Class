import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './components/Home';
import Food from './components/Food';
import Movie from './components/Movie';
import Recipes from './components/Recipes';
import Products from './components/Products';
import './App.css';

function App() {
    return (
        <Router>
            <div className="app-container">
                <nav className="navbar">
                    <div className="nav-brand">SU University Exam</div>
                    <ul className="nav-links">
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/food">Food</Link></li>
                        <li><Link to="/movie">Movie</Link></li>
                        <li><Link to="/recipes">Recipes</Link></li>
                        <li><Link to="/products">Products</Link></li>
                    </ul>
                </nav>

                <main className="content">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/food" element={<Food />} />
                        <Route path="/movie" element={<Movie />} />
                        <Route path="/recipes" element={<Recipes />} />
                        <Route path="/products" element={<Products />} />
                    </Routes>
                </main>

                <footer className="footer">
                    <p>&copy; 2026 React Practical Examination - SU University</p>
                </footer>
            </div>
        </Router>
    );
}

export default App;
