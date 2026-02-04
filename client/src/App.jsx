import UploadSection from './components/UploadSection';

function App() {
  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center', marginBottom: '4rem', marginTop: '2rem' }}>
        <h1 style={{
          fontSize: '3rem',
          background: 'linear-gradient(to right, #38bdf8, #8b5cf6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '1rem'
        }}>
          S3 Media Uploader
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
          Securely upload your assets to the cloud
        </p>
      </header>

      <main style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '2rem'
      }}>
        <UploadSection type="image" />
        <UploadSection type="video" />
      </main>

      <footer style={{
        textAlign: 'center',
        marginTop: '4rem',
        color: 'var(--text-secondary)',
        fontSize: '0.9rem'
      }}>
        <p>Tutorial Demo App • Node.js & React</p>
      </footer>
    </div>
  );
}

export default App;
