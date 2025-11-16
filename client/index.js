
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

  // טעינת כל הסרטים תחילה
  const initialMovies = await apiGetAllMovies();
  renderMoviesGrid(initialMovies, moviesGrid);

  // פילטר לפי דירוג (מנסה לקרוא מהשרת resource route)
  btnFilterRating.onclick = async () => {
    const rating = ratingInput.value;
    if (!rating) {
      alert('הכנס ערך דירוג.');
      return;
    }
    const list = await apiGetByRating(rating);
    renderMoviesGrid(list, moviesGrid);
    showTab(moviesTab);
  };

  // פילטר לפי משך (Query string)
  btnFilterDuration.onclick = async () => {
    const maxDuration = durationInput.value;
    if (!maxDuration) {
      alert('הכנס משך מקסימלי בדקות.');
      return;
    }
    const list = await apiGetByDuration(maxDuration);
    renderMoviesGrid(list, moviesGrid);
    showTab(moviesTab);
  };

  btnResetFilters.onclick = async () => {
    ratingInput.value = '';
    durationInput.value = '';
    const all = await apiGetAllMovies();
    renderMoviesGrid(all, moviesGrid);
  };

  btnClearWishList.onclick = () => {
    localStorage.removeItem('wishList');
    renderWishList(wishListContainer);
  };

  // Cast form submit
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

    const errors = validateCastForm(castObj);
    const errEl = document.getElementById('castError');
    const successEl = document.getElementById('castSuccess');
    if (errors.length) {
      showMessage(errEl, errors.join(' | '), true);
      return;
    }

    try {
      const res = await apiPostCast(castObj);
      if (res.ok) {
        showMessage(successEl, 'נוסף בהצלחה', false);
        castForm.reset();
        loadCasts(); // רענון הרשימה
      } else {
        const msg = await res.text().catch(() => res.statusText);
        showMessage(errEl, 'שגיאה בשרת: ' + msg, true);
      }
    } catch (err) {
      showMessage(errEl, 'שגיאה בקריאה לשרת', true);
    }
  });

  // helper to load casts from server and render
  async function loadCasts() {
    const list = await apiGetCasts();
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
