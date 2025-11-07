const form = document.querySelector("form");
const button = document.getElementById("search-button");
const main = document.querySelector("main");
const apiKey = import.meta.env.VITE_OMDB_API_KEY;
const watchlistMain = document.getElementById("watchlist-main");

if (button) {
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
          main.textContent =
            "Unable to find what you’re looking for. Please try another search.";
          throw new Error("No results found");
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
            <button 
            class="watchlist-btn"
            data-id="${movie.imdbID}"
            data-title="${movie.Title}"
            data-poster="${movie.Poster}"
            data-rating="${movie.imdbRating}"
            data-runtime="${movie.Runtime}"
            data-genre="${movie.Genre}"
            data-plot="${movie.Plot}"
            ><i class="fas fa-plus"></i> Watchlist</button>
          </div>
          
          <p class="movie-summary">${movie.Plot}</p>
        </div>
      </div>
      `
          )
          .join("");
        main.innerHTML = html;
        const watchlistButtons = document.querySelectorAll(".watchlist-btn");
        watchlistButtons.forEach((btn) => {
          btn.addEventListener("click", (event) => {
            const button = event.currentTarget;
            const movie = {
              id: button.dataset.id,
              title: button.dataset.title,
              poster: button.dataset.poster,
              rating: button.dataset.rating,
              runtime: button.dataset.runtime,
              genre: button.dataset.genre,
              plot: button.dataset.plot,
            };
            console.log("Dodano do watchlisty:", movie);
            handleWatchlistAdd(movie);
          });
        });
      })
      .catch((err) => {
        console.error(err);
        main.textContent =
          "Unable to find what you’re looking for. Please try another search.";
      });
  });
}

function handleWatchlistAdd(movie) {
  const watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];

  const alreadyAdded = watchlist.some((m) => m.id === movie.id);
  if (alreadyAdded) {
    alert("This movie is already in your watchlist.");
    return;
  }
  watchlist.push(movie);
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  alert(`${movie.title} has been added to your watchlist.`);
}

window.addEventListener("DOMContentLoaded", () => {
  const watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
  console.log(watchlist);

  if (watchlist.length > 0) {
    watchlistMain.innerHTML = watchlist
      .map(
        (movie) => `
      <div class="movie-container">
        <div class="movie-img">
          <img src="${movie.poster}" alt="${movie.title} Poster" />
        </div>
        <div class="movie-data">
          <div class="title-rating">
            <h2>${movie.title}</h2>
            <p>⭐️ ${movie.rating}</p>
          </div>
          <div class="movie-info">
            <p>${movie.runtime} min</p>
            <p>${movie.genre}</p>
            <button 
            class="remove-watchlist-btn"
            data-id="${movie.id}"
            ><i class="fas fa-minus"></i> Remove</button>
          </div>
          
          <p class="movie-summary">${movie.plot}</p>
        </div>
      </div>
    `
      )
      .join("");
    const removeButtons = document.querySelectorAll(".remove-watchlist-btn");
    removeButtons.forEach((btn) => {
      btn.addEventListener("click", (event) => {
        const button = event.currentTarget;
        const movieId = button.dataset.id;
        handleWatchlistRemove(movieId);
      });
    });
  }
});

function handleWatchlistRemove(movieId) {
  const watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
  const updatedWtachlist = watchlist.filter((movie) => movie.id !== movieId);
  localStorage.setItem("watchlist", JSON.stringify(updatedWtachlist));
  location.reload();
}
