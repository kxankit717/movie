const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

/* 1. RENDER MOVIES */
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';

    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
        return;
    }

    moviesToDisplay.forEach(movie => {
        const safeTitle = encodeURIComponent(movie.title);
        const safeGenre = encodeURIComponent(movie.genre);

        const movieElement = document.createElement('div');
        movieElement.classList.add('movie-item');

        movieElement.innerHTML = `
            <p><strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
            <button onclick="editMoviePrompt('${movie.id}', '${safeTitle}', ${movie.year}, '${safeGenre}')">Edit</button>
            <button onclick="deleteMovie('${movie.id}')">Delete</button>
        `;

        movieListDiv.appendChild(movieElement);
    });
}

/* 2. FETCH MOVIES */
function fetchMovies() {
    fetch(API_URL)
        .then(response => response.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(error => alert("Error fetching movies: " + error));
}

fetchMovies();

/* 3. SEARCH */
searchInput.addEventListener('input', () => {
    const searchTerm = searchInput.value.toLowerCase();

    const filteredMovies = allMovies.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm) ||
        movie.genre.toLowerCase().includes(searchTerm)
    );

    renderMovies(filteredMovies);
});

/* 4. ADD MOVIE */
form.addEventListener('submit', function(event) {
    event.preventDefault();

    const year = parseInt(document.getElementById('year').value);

    if (year < 1880 || year > new Date().getFullYear()) {
        alert("Enter a valid year.");
        return;
    }

    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year
    };

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie)
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to add movie');
        return response.json();
    })
    .then(() => {
        this.reset();
        fetchMovies();
    })
    .catch(error => alert("Error adding movie: " + error));
});

/* 5. UPDATE MOVIE */
function editMoviePrompt(id, encodedTitle, currentYear, encodedGenre) {
    const currentTitle = decodeURIComponent(encodedTitle);
    const currentGenre = decodeURIComponent(encodedGenre);

    const newTitle = prompt("Enter new Title:", currentTitle);
    const newYearStr = prompt("Enter new Year:", currentYear);
    const newGenre = prompt("Enter new Genre:", currentGenre);

    if (newTitle && newYearStr && newGenre) {
        updateMovie(id, {
            id,
            title: newTitle,
            year: parseInt(newYearStr),
            genre: newGenre
        });
    }
}

function updateMovie(movieId, updatedMovieData) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovieData)
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to update movie');
        return response.json();
    })
    .then(() => fetchMovies())
    .catch(error => alert("Error updating movie: " + error));
}

/* 6. DELETE MOVIE */
function deleteMovie(movieId) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to delete movie');
        fetchMovies();
    })
    .catch(error => alert("Error deleting movie: " + error));
}
