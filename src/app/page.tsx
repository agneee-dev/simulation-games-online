import Link from 'next/link';

export default function Home() {
  return (
    <>
      <header>
        <div className="logo">
          <div className="logo-dot"></div>
          Simulation Nexus
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <h1>Next-Gen Simulations</h1>
          <p>
            Dive into immersive, complex, and deeply interactive web-based simulation games. 
            Experience dynamic worlds crafted for strategic minds.
          </p>
        </section>

        <div className="games-grid">
          <Link href="/project_indra" className="game-card" id="card-project-indra">
            <div className="game-card-icon">
              🌌
            </div>
            <h2>Project Indra</h2>
            <p>
              Take control of atmospheric engineering and weather patterns in this planetary simulation game. Balance the elements to sustain life.
            </p>
            <div className="play-btn">
              Enter Simulation <span>→</span>
            </div>
          </Link>
          
          {/* A coming soon placeholder to make it look like a real app */}
          <div className="game-card" style={{ opacity: 0.6, cursor: 'default' }}>
            <div className="game-card-icon">
              🔬
            </div>
            <h2>Quantum Bio</h2>
            <p>
              Manage a molecular biology lab on a quantum scale. Engineer synthetic organisms and solve genetic puzzles.
            </p>
            <div className="play-btn" style={{ color: 'var(--text-secondary)' }}>
              In Development
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
