import React, { useState, useEffect } from 'react';
import logo from './logo.svg';
import './App.css';
import { BrowserRouter as Router, Routes, Route, Link, useParams } from 'react-router-dom';

function App() {
  return (
    <Router>
      <div className="App">
        <header className="App-header">
          <img src={logo} className="App-logo" alt="logo" />
          <h1><Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Movies</Link></h1>
          <Routes>
            <Route path="/" element={<MoviesList />} />
            <Route path="/movies/:id" element={<MovieDetails />} />
          </Routes>
        </header>
      </div>
    </Router>
  );
}

export default App;

function MoviesList() {
  const [movies, setMovies] = useState([]);
  useEffect(() => {
    async function getData() {
      const response = await fetch('/api/movies');
      const payload = await response.json();
      setMovies(payload.data || []);
    }
    getData();
  }, []);

  return (
    <div className="movies-grid">
      {movies.map((m) => (
        <Link to={`/movies/${m.id}`} key={m.id} className="movie-card-link">
          <div className="movie-card">
            <h3>{m.title}</h3>
            <p className="tagline">{m.tagline || '—'}</p>
            <p className="rating">Rating: {Number(m.vote_average)}/10</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function MovieDetails() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  useEffect(() => {
    let cancelled = false;
    async function getOne() {
      const res = await fetch(`/api/movies/${id}`);
      if (!res.ok) return;
      const payload = await res.json();
      if (!cancelled) setMovie(payload.data);
    }
    getOne();
    return () => (cancelled = true);
  }, [id]);
  if (!movie) return <p>Loading…</p>;

  function parseDate(s) {
    if (!s) return null;
    const parts = s.split('/');
    if (parts.length !== 3) return new Date(s);
    let [d, m, y] = parts.map((p) => parseInt(p, 10));
    if (y < 100) y += y >= 50 ? 1900 : 2000;
    return new Date(y, m - 1, d);
  }

  const dt = parseDate(movie.release_date);
  const localized = dt ? new Intl.DateTimeFormat(navigator.language).format(dt) : movie.release_date;

  return (
    <div style={{ textAlign: 'left', maxWidth: 800 }}>
      <Link to="/">← Back to list</Link>
      <h2>{movie.title}</h2>
      <p><strong>Tagline:</strong> {movie.tagline || '—'}</p>
      <p><strong>Overview:</strong> {movie.overview}</p>
      <p><strong>Release Date:</strong> {localized}</p>
      <p><strong>Runtime:</strong> {movie.runtime ? `${movie.runtime} minutes` : 'N/A'}</p>
      <p><strong>Rating:</strong> {movie.vote_average}/10 ({movie.vote_count} votes)</p>
      <p><strong>Status:</strong> {movie.status}</p>
      <p><strong>Original Title:</strong> {movie.original_title}</p>
    </div>
  );
}
