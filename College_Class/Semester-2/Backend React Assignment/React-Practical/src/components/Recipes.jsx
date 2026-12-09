import { useState, useEffect } from 'react';

function Recipes() {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('https://www.themealdb.com/api/json/v1/1/filter.php?c=Dessert')
            .then(res => res.json())
            .then(data => {
                setRecipes(data.meals || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="loading">Fetching Sweet Recipes...</div>;

    return (
        <div>
            <h2 className="section-title">Sweet Recipes</h2>
            <div className="card-grid">
                {recipes.map(recipe => (
                    <div key={recipe.idMeal} className="card">
                        <img src={recipe.strMealThumb} alt={recipe.strMeal} className="card-img" />
                        <div className="card-body">
                            <h3 className="card-title">{recipe.strMeal}</h3>
                            <p className="card-text">Dessert Specialist</p>
                            <a href={`https://www.themealdb.com/meal/${recipe.idMeal}`} target="_blank" rel="noopener noreferrer" className="btn-primary">View Full Recipe</a>
                        </div>
                    </div>
                ))}
            </div>

            <style>{`
        .section-title {
          font-size: 2rem;
          margin-bottom: 2rem;
          border-left: 4px solid #4facfe;
          padding-left: 1rem;
        }
      `}</style>
        </div>
    );
}

export default Recipes;
