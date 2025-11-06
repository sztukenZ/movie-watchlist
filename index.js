const form = document.querySelector("form");
const button = document.getElementById("search-button");
const main = document.querySelector("main");
const apiKey = import.meta.env.VITE_OMDB_API_KEY;

button.addEventListener("click", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const title = formData.get("movie-search");
  console.log(title);

  fetch(
    `https://www.omdbapi.com/?apikey=${apiKey}&s=${encodeURIComponent(title)}`
  )
    .then((response) => response.json())
    .then((data) => {
      if (!data.Search) {
        main.textContent = "Nie znaleziono żadnych filmów.";
        throw new Error("Brak wyników");
      }
      const moviePromises = data.Search.map((m) =>
        fetch(`https://www.omdbapi.com/?apikey=${apiKey}&i=${m.imdbID}`).then(
          (r) => r.json()
        )
      );
      // ⬇️ KLUCZ: zwracamy jedną obietnicę, która spełni się po wszystkich fetchach
      return Promise.all(moviePromises);
    })
    .then((movies) => {
      const html = movies
        .map(
          (movie) => `
      <div class="movie-container">
        <div class="movie-img">
          <img src="${movie.Poster}" alt="${movie.title} Poster" />
        </div>
        <div class="movie-data">
          <div class="title-rating">
            <h2>${movie.Title}</h2>
            <p>⭐️ ${movie.imdbRating}</p>
          </div>
          <div class="movie-info">
            <p>${movie.Runtime} min</p>
            <p>${movie.Genre}</p>
            <p><i class="fas fa-plus"></i> Watchlist</p>
          </div>
          
          <p class="movie-summary">${movie.Plot}</p>
        </div>
      </div>
      `
        )
        .join("");
      main.innerHTML = html;
    })
    .catch((err) => {
      console.error(err);
      main.textContent = "Wystąpił błąd podczas pobierania danych.";
    });
});
