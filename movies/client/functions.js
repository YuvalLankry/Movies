

const API_BASE = 'http://localhost:5209';


async function apiGetAllMovies() {
  try {
    const res = await fetch(`${API_BASE}/api/Movies`);
    if (!res.ok) throw new Error();

    const data = await res.json();

    // ⬅ אם השרת ריק – משתמשים בקובץ movies.js
    if (!data || data.length === 0)
        return movies;

    return data;
  } catch {
    return movies;
  }
}


async function apiGetByRating(rating) {
  try {
    const res = await fetch(`${API_BASE}/api/Movies/rating/${encodeURIComponent(rating)}`);
    if (!res.ok) throw new Error('Server responded ' + res.status);
    return await res.json();
  } catch (err) {
    console.warn('apiGetByRating fallback to client-side filter', err);
    const all = (typeof movies !== 'undefined') ? movies : [];
    return all.filter(m => Number(m.rating) >= Number(rating));
  }
}



async function apiGetByDuration(maxDuration) {
  try {
    const res = await fetch(`${API_BASE}/api/Movies/duration?max=${encodeURIComponent(maxDuration)}`);
    if (!res.ok) throw new Error('Server responded ' + res.status);
    return await res.json();
  } catch (err) {
    console.warn('apiGetByDuration fallback to client-side filter', err);
    const all = (typeof movies !== 'undefined') ? movies : [];
    return all.filter(m => Number(m.duration) <= Number(maxDuration));
  }
}


async function apiAddToWishList(movieObj) {
  // ניסיון לשלוח לשרת; אם לא קיים endpoint - נחזור false
  try {
    const res = await fetch(`${API_BASE}/api/WishList`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(movieObj)
    });
    if (res.ok) return true;
    console.warn('apiAddToWishList server returned', res.status);
    return false;
  } catch (err) {
    console.warn('apiAddToWishList failed', err);
    return false;
  }
}

async function apiGetCast() {
  try {
    const res = await fetch(`${API_BASE}/api/Cast`);
    if (!res.ok) throw new Error('Server responded ' + res.status);
    return await res.json();
  } catch (err) {
    console.warn('apiGetCast failed', err);
    return [];
  }
}

async function apiPostCast(castObj) {
  try {
    const res = await fetch(`${API_BASE}/api/Cast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(castObj)
    });
    return res;
  } catch (err) {
    console.warn('apiPostCast failed', err);
    throw err;
  }
}

// --- Wish List local storage helpers (fallback) ---

function loadWishListLocal() {
  try {
    const raw = localStorage.getItem('wishList');
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.warn('loadWishListLocal parse error', err);
    return [];
  }
}

function saveWishListLocal(list) {
  localStorage.setItem('wishList', JSON.stringify(list));
}

// --- rendering functions ---

function renderMoviesGrid(moviesArray, container) {
  container.innerHTML = '';
  if (!moviesArray || moviesArray.length === 0) {
    container.innerHTML = '<p>לא נמצאו סרטים להצגה.</p>';
    return;
  }

  moviesArray.forEach(m => {
    const card = document.createElement('div');
    card.className = 'card';

    const img = document.createElement('img');
    img.src = m.photoUrl || '';
    img.alt = m.title;
    card.appendChild(img);

    const h = document.createElement('h4');
    h.textContent = m.title + ' (' + m.releaseYear + ')';
    card.appendChild(h);

    const p1 = document.createElement('p');
    p1.textContent = `ז'אנר: ${m.genre} - שפה: ${m.language}`;
    card.appendChild(p1);

    const p2 = document.createElement('p');
    p2.textContent = `דירוג: ${m.rating} | משך: ${m.duration} ד' | הכנסות: ${m.income}`;
    card.appendChild(p2);

    const desc = document.createElement('p');
    desc.textContent = m.description.length > 140 ? m.description.slice(0,140) + '...' : m.description;
    card.appendChild(desc);

    const controls = document.createElement('div');
    controls.className = 'controls';

    const btn = document.createElement('button');
    btn.textContent = 'Add to Wish List';
    btn.onclick = () => handleAddToWishList(m.id);

    const detailsBtn = document.createElement('button');
    detailsBtn.textContent = 'פרטים';
    detailsBtn.onclick = () => alert(JSON.stringify(m, null, 2));

    controls.appendChild(btn);
    controls.appendChild(detailsBtn);

    card.appendChild(controls);
    container.appendChild(card);
  });
}

function renderWishList(container) {
  const list = loadWishListLocal();
  container.innerHTML = '';
  if (!list.length) {
    container.innerHTML = '<p>Wish List ריקה.</p>';
    return;
  }
  list.forEach(m => {
    const div = document.createElement('div');
    div.className = 'wish-list-item';
    div.innerHTML = `<img src="${m.photoUrl}" alt="${m.title}" style="width:60px;height:60px;object-fit:cover;border-radius:6px">
                     <div style="flex:1">
                       <div><strong>${m.title}</strong> (${m.releaseYear})</div>
                       <div>דירוג: ${m.rating} | משך: ${m.duration} ד'</div>
                     </div>
                     <button onclick="removeFromWishList(${m.id})">הסר</button>`;
    container.appendChild(div);
  });
}

// --- utility functions ---

function showMessage(element, text, isError = false) {
  element.textContent = text;
  element.className = isError ? 'error' : 'success';
  setTimeout(() => {
    element.textContent = '';
  }, 4000);
}

// public functions used from index.js
async function handleAddToWishList(movieId) {
  // אם יש movies (מ-הקובץ movies.js) נחפש אותו
  const all = (typeof movies !== 'undefined') ? movies : [];
  const movie = all.find(x => x.id === movieId);
  if (!movie) {
    alert('Movie not found');
    return;
  }

  // ניסיונת POST לשרת אם יש endpoint, אחרת שמירה ל-localStorage
  const ok = await apiAddToWishList(movie);
  if (ok) {
    alert('נוסף לשרת ב־Wish List');
  } else {
    // שמור מקומי
    const list = loadWishListLocal();
    // בדיקה אם כבר קיים
    if (!list.some(x => x.id === movie.id)) {
      list.push(movie);
      saveWishListLocal(list);
      alert('נוסף ל־Wish List מקומי');
      // עדכון התצוגה כשמופיע ה־Wish List
      const wlContainer = document.getElementById('wishListContainer');
      if (wlContainer) renderWishList(wlContainer);
    } else {
      alert('כבר נמצא ב־Wish List');
    }
  }
}

function removeFromWishList(id) {
  const list = loadWishListLocal();
  const newList = list.filter(x => x.id !== id);
  saveWishListLocal(newList);
  renderWishList(document.getElementById('wishListContainer'));
}

// Cast form validation
function validateCastForm(castObj) {
  const errors = [];
  if (!castObj.id || Number(castObj.id) <= 0) errors.push('Id חייב להיות מספר חיובי');
  if (!castObj.name || !castObj.name.trim()) errors.push('שם שחקן חובה');
  if (!castObj.role || !castObj.role.trim()) errors.push('תפקיד חובה');
  if (!castObj.country || !castObj.country.trim()) errors.push('מדינה חובה');

  // תאריך לידה צריך להיות תאריך תקין בעבר
  const dob = new Date(castObj.dateOfBirth);
  if (isNaN(dob.getTime())) errors.push('תאריך לידה לא תקין');
  else {
    const now = new Date();
    if (dob >= now) errors.push('תאריך לידה צריך להיות בעבר');
  }
  return errors;
}

// פונקציה לשליחת סרט חדש לשרת
async function apiPostMovie(movieObj) {
  try {
    const res = await fetch(`${API_BASE}/api/Movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(movieObj)
    });
    return res;
  } catch (err) {
    console.warn('apiPostMovie failed', err);
    throw err;
  }
}

// פונקציה להצגת כל הסרטים שקיימים בשרת (לרשימה בטאב)
async function loadMoviesListToScreen() {
  const container = document.getElementById('moviesList');
  try {
    const moviesData = await apiGetAllMovies();
    container.innerHTML = '';

    moviesData.forEach(m => {
      const div = document.createElement('div');
      div.className = 'movie-item';
      div.innerHTML = `
        <strong>${m.title}</strong> ⭐ ${m.rating} | ⏱ ${m.duration} דקות | 🎬 ${m.releaseDate} | 🎭 ${m.genre}
      `;
      container.appendChild(div);
    });

  } catch (e) {
    container.innerHTML = '<p>❌ שגיאה בטעינת סרטים.</p>';
  }
}

// חיווט submit של טופס הוספת סרט
document.getElementById('movieForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const msgError = document.getElementById('movieError');
  const msgSuccess = document.getElementById('movieSuccess');

  const movieObj = {
    title: document.getElementById('movieTitle').value,
    rating: parseFloat(document.getElementById('movieRating').value),
    duration: parseInt(document.getElementById('movieDuration').value),
    releaseDate: document.getElementById('movieReleaseDate').value,
    genre: document.getElementById('movieGenre').value
  };

  try {
    const res = await apiPostMovie(movieObj);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Server error');
    }

    showMessage(msgSuccess, '✅ הסרט נוסף בהצלחה!', false);
    await loadMoviesListToScreen();

  } catch (err) {
    showMessage(msgError, '❌ שגיאה בהוספה: ' + err.message, true);
  }
});

// טעינת הרשימה כשפותחים את הטאב של הוספת סרט
document.getElementById('btnAddMovie').addEventListener('click', async () => {
  hideAllTabs();
  document.getElementById('addMovieTab').classList.remove('hidden');
  await loadMoviesListToScreen();
});

// Fallback movies (if server is empty)
const movies = [
  { id:1, title:'Inception', rating:8.8, duration:148, genre:'Sci-Fi', releaseDate:'2010-07-16' }
];
window.movies = movies;
