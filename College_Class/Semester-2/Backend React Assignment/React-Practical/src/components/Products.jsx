import { useState, useEffect } from 'react';

function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('https://fakestoreapi.com/products')
            .then(res => res.json())
            .then(data => {
                setProducts(data || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="loading">Loading Amazing Products...</div>;

    return (
        <div>
            <h2 className="section-title">Product Catalog</h2>
            <div className="card-grid">
                {products.map(product => (
                    <div key={product.id} className="card">
                        <div style={{ background: '#fff', padding: '1rem', display: 'flex', justifyContent: 'center' }}>
                            <img src={product.image} alt={product.title} className="card-img" style={{ objectFit: 'contain', height: '200px' }} />
                        </div>
                        <div className="card-body">
                            <h3 className="card-title" style={{ height: '3rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.title}</h3>
                            <p className="card-text">${product.price}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.8rem', color: '#ffcc00' }}>⭐ {product.rating.rate}</span>
                                <button className="btn-primary">Add to Cart</button>
                            </div>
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

export default Products;
