function Home() {
    return (
        <div className="home-content">
            <div className="hero">
                <h1>Welcome to the React Practical Examination</h1>
                <p>This application demonstrates advanced React concepts including Routing, API Integration, and Component Styling.</p>
                <div className="feature-grid">
                    <div className="feature-item">
                        <h3>Routing</h3>
                        <p>Seamless navigation between different categories using React Router.</p>
                    </div>
                    <div className="feature-item">
                        <h3>API Integration</h3>
                        <p>Dynamic data fetching from multiple public APIs (Food, Movies, Products).</p>
                    </div>
                    <div className="feature-item">
                        <h3>Premium UI</h3>
                        <p>Modern, responsive design with glassmorphism and subtle animations.</p>
                    </div>
                </div>
            </div>

            <style>{`
        .home-content {
          text-align: center;
          padding-top: 3rem;
        }
        .hero h1 {
          font-size: 3.5rem;
          margin-bottom: 1rem;
          background: linear-gradient(to right, #4facfe 0%, #00f2fe 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .hero p {
          font-size: 1.2rem;
          color: #a2a8d3;
          max-width: 800px;
          margin: 0 auto 3rem;
        }
        .feature-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
          margin-top: 4rem;
        }
        .feature-item {
          background: rgba(255, 255, 255, 0.05);
          padding: 2rem;
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: transform 0.3s ease;
        }
        .feature-item:hover {
          transform: translateY(-5px);
          background: rgba(255, 255, 255, 0.08);
        }
        .feature-item h3 {
          color: #4facfe;
          margin-bottom: 1rem;
        }
      `}</style>
        </div>
    );
}

export default Home;
