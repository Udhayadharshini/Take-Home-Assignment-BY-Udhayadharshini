const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();

// A test route to make sure the server is up.
app.get("/api/ping", (request, response) => {
  console.log("❇️ Received GET request to /api/ping");
  response.send("pong!");
});

// A mock route to return some data.
// load movies data once
let movies = [];
try {
  const raw = fs.readFileSync(path.join(__dirname, "movies_metadata.json"), "utf8");
  movies = JSON.parse(raw);
  console.log(`❇️ Loaded ${movies.length} movies from movies_metadata.json`);
} catch (err) {
  console.error("❌ Failed to load movies_metadata.json", err);
}

app.get("/api/movies", (request, response) => {
  console.log("❇️ Received GET request to /api/movies");
  response.json({ data: movies });
});

app.get("/api/movies/:id", (request, response) => {
  const id = Number(request.params.id);
  console.log("❇️ Received GET request to /api/movies/", id);
  const movie = movies.find((m) => Number(m.id) === id);
  if (!movie) {
    return response.status(404).json({ error: "Movie not found" });
  }
  return response.json({ data: movie });
});

// Express port-switching logic
let port;
console.log("❇️ NODE_ENV is", process.env.NODE_ENV);
if (process.env.NODE_ENV === "production") {
  port = process.env.PORT || 3000;
  app.use(express.static(path.join(__dirname, "../build")));
  app.get("*", (request, response) => {
    response.sendFile(path.join(__dirname, "../build", "index.html"));
  });
} else {
  port = 3001;
  console.log("⚠️ Not seeing your changes as you develop?");
  console.log(
    "⚠️ Do you need to set 'start': 'npm run development' in package.json?"
  );
}

// Start the listener!
const listener = app.listen(port, () => {
  console.log("❇️ Express server is running on port", listener.address().port);
});
