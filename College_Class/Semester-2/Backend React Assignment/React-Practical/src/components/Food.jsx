import { useState, useEffect } from 'react';

function Food() {
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('https://www.themealdb.com/api/json/v1/1/search.php?s=chicken')
            .then(res => res.json())
            .then(data => {
                setFoods(data.meals || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="loading">Loading Delicious Food...</div>;

    return (
        <div>
            <h2 className="section-title">Food Categories</h2>
            <div className="card-grid">
                {foods.map(meal => (
                    <div key={meal.idMeal} className="card">
                        <img src={meal.strMealThumb} alt={meal.strMeal} className="card-img" />
                        <div className="card-body">
                            <h3 className="card-title">{meal.strMeal}</h3>
                            <p className="card-text">{meal.strCategory} | {meal.strArea}</p>
                            <a href={meal.strYoutube} target="_blank" rel="noopener noreferrer" className="btn-primary">Watch Recipe</a>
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

export default Food;
