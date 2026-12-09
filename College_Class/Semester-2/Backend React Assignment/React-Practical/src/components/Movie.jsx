import { useState, useEffect } from 'react';

function Movie() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Using a mock search for "Marvel" movies to ensure results
        fetch('https://www.omdbapi.com/?s=marvel&apikey=5862214e')
            .then(res => res.json())
            .then(data => {
                setMovies(data.Search || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="loading">Loading Epic Movies...</div>;

    return (
        <div>
            <h2 className="section-title">Trending Movies</h2>
            <div className="card-grid">
                {movies.map(movie => (
                    <div key={movie.imdbID} className="card">
                        <img src={movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'} alt={movie.Title} className="card-img" style={{ height: '350px' }} />
                        <div className="card-body">
                            <h3 className="card-title">{movie.Title}</h3>
                            <p className="card-text">{movie.Year} | {movie.Type}</p>
                            <a href={`https://www.imdb.com/title/${movie.imdbID}`} target="_blank" rel="noopener noreferrer" className="btn-primary">More Info</a>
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

export default Movie;
