const baseURL = "http://localhost:5209";

document.addEventListener('DOMContentLoaded', async () => {
  // אלמנטים
  const moviesBtn = document.getElementById('btnMovies');
  const wishBtn = document.getElementById('btnWishList');
  const addCastBtn = document.getElementById('btnAddCast');

  const moviesTab = document.getElementById('moviesTab');
  const wishTab = document.getElementById('wishListTab');
  const addCastTab = document.getElementById('addCastTab');

  const moviesGrid = document.getElementById('moviesGrid');
  const wishListContainer = document.getElementById('wishListContainer');

  const ratingInput = document.getElementById('ratingInput');
  const durationInput = document.getElementById('durationInput');
  const btnFilterRating = document.getElementById('btnFilterRating');
  const btnFilterDuration = document.getElementById('btnFilterDuration');
  const btnResetFilters = document.getElementById('btnResetFilters');
  const btnClearWishList = document.getElementById('btnClearWishList');

  // --- פונקציות Fetch חדשות ---
  async function getAllMovies() {
    const res = await fetch(`${baseURL}/api/Movies`);
    if (!res.ok) throw new Error('שגיאה בטעינת סרטים');
    return res.json();
  }

  async function getMoviesByRating(rating) {
    const res = await fetch(`${baseURL}/api/Movies/rating/${rating}`);
    if (!res.ok) throw new Error('שגיאה בטעינת סרטים לפי דירוג');
    return res.json();
  }

  async function getMoviesByDuration(maxDuration) {
    const res = await fetch(`${baseURL}/api/Movies?maxDuration=${maxDuration}`);
    if (!res.ok) throw new Error('שגיאה בטעינת סרטים לפי משך');
    return res.json();
  }

  async function getCast() {
    const res = await fetch(`${baseURL}/api/Cast`);
    if (!res.ok) throw new Error('שגיאה בטעינת קאסט');
    return res.json();
  }

  async function postCast(castObj) {
    return fetch(`${baseURL}/api/Casts`, {
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(castObj)
    });
  }

  async function postMovie(movieObj) {
    return fetch(`${baseURL}/api/Movies`, {
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(movieObj)
    });
  }

  // טאב ניהול
  function showTab(tab) {
    moviesTab.classList.add('hidden');
    wishTab.classList.add('hidden');
    addCastTab.classList.add('hidden');
    tab.classList.remove('hidden');
  }

  moviesBtn.onclick = () => showTab(moviesTab);
  wishBtn.onclick = () => {
    showTab(wishTab);
    renderWishList(wishListContainer);
  };
  addCastBtn.onclick = () => {
    showTab(addCastTab);
    loadCasts();
  };

  // טעינת כל הסרטים
  const initialMovies = await getAllMovies();
  renderMoviesGrid(initialMovies, moviesGrid);

  // פילטר לפי דירוג
  btnFilterRating.onclick = async () => {
    const rating = ratingInput.value;
    if (!rating) {
      alert('הכנס ערך דירוג.');
      return;
    }
    const list = await getMoviesByRating(rating);
    renderMoviesGrid(list, moviesGrid);
    showTab(moviesTab);
  };

  // פילטר לפי משך
  btnFilterDuration.onclick = async () => {
    const maxDuration = durationInput.value;
    if (!maxDuration) {
      alert('הכנס משך מקסימלי בדקות.');
      return;
    }
    const list = await getMoviesByDuration(maxDuration);
    renderMoviesGrid(list, moviesGrid);
    showTab(moviesTab);
  };

  btnResetFilters.onclick = async () => {
    ratingInput.value = '';
    durationInput.value = '';
    const all = await getAllMovies();
    renderMoviesGrid(all, moviesGrid);
  };

  btnClearWishList.onclick = () => {
    localStorage.removeItem('wishList');
    renderWishList(wishListContainer);
  };

  // --- הוספת קאסט ---
  const castForm = document.getElementById('castForm');
  castForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const castObj = {
      id: Number(document.getElementById('castId').value),
      name: document.getElementById('castName').value.trim(),
      role: document.getElementById('castRole').value,
      dateOfBirth: document.getElementById('castDob').value,
      country: document.getElementById('castCountry').value.trim()
    };

    const errEl = document.getElementById('castError');
    const successEl = document.getElementById('castSuccess');
    try {
      const res = await postCast(castObj);
      if (res.ok) {
        showMessage(successEl, 'נוסף בהצלחה', false);
        castForm.reset();
        loadCasts();
      } else {
        const msg = await res.text().catch(() => res.statusText);
        showMessage(errEl, 'שגיאה בשרת: ' + msg, true);
      }
    } catch {
      showMessage(errEl, 'שגיאה בקריאה לשרת', true);
    }
  });

  // --- טען קאסטים ---
  async function loadCasts() {
    const list = await getCasts();
    const container = document.getElementById('castsList');
    container.innerHTML = '';
    if (!list || list.length === 0) {
      container.innerHTML = '<p>אין חברי צוות להציג.</p>';
      return;
    }
    list.forEach(c => {
      const d = document.createElement('div');
      d.style.borderBottom = '1px solid #eee';
      d.style.padding = '6px 0';
      d.innerHTML = `<strong>${c.name}</strong> - ${c.role} - ${new Date(c.dateOfBirth).toLocaleDateString()} (${c.country})`;
      container.appendChild(d);
    });
  }
});

// טאב הוספת סרט
const tabs = ['moviesTab', 'wishListTab', 'addCastTab', 'addMovieTab'];
function hideAllTabs() {
  tabs.forEach(id => document.getElementById(id).classList.add('hidden'));
}
window.hideAllTabs = hideAllTabs;

document.getElementById('btnAddMovie').addEventListener('click', async () => {
  hideAllTabs();
  document.getElementById('addMovieTab').classList.remove('hidden');
  await loadMoviesListToScreen();
});

document.getElementById('btnMovies').addEventListener('click', () => {
  hideAllTabs();
  document.getElementById('moviesTab').classList.remove('hidden');
});

document.getElementById('movieForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const movieObj = {
    title: movieTitle.value,
    rating: parseFloat(movieRating.value),
    duration: parseInt(movieDuration.value),
    genre: movieGenre.value,
    releaseDate: movieReleaseDate.value
  };

  try {
    const res = await postMovie(movieObj);
    if (!res.ok) throw new Error();
    showMessage(movieSuccess, 'התווסף בהצלחה', false);
    await loadMoviesListToScreen();
  } catch {
    showMessage(movieError, 'שגיאה מהשרת', true);
  }
});
