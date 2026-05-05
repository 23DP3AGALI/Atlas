function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const btn = document.querySelector('.dark-toggle');
  btn.textContent = document.body.classList.contains('dark-mode') ? '☀️ Light Mode' : '🌙 Dark Mode';
}

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());
}

function setMessage(element, text, type) {
  if (!element) return;
  element.textContent = text;
  element.className = 'form-message';
  if (type) element.classList.add(type);
}

function showError(input, msg, messageElement) {
  input.classList.add('input-error');
  setMessage(messageElement, msg, 'error');
}

// HAMBURGER
const hamburger = document.getElementById('hamburger');
const navContainer = document.querySelector('.nav-container');
if (hamburger && navContainer) {
  hamburger.addEventListener('click', () => {
    navContainer.classList.toggle('active');
    hamburger.classList.toggle('open');
  });
}

// LIETOTĀJI / LOMAS
const USERS_KEY = 'atlasUsers';
const CURRENT_USER_KEY = 'atlasCurrentUser';

const defaultAdmin = {
  id: 1,
  name: 'Administrators',
  email: 'admin@atlas.lv',
  password: 'admin123',
  role: 'admin'
};

function getUsers() {
  const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  const hasAdmin = users.some(user => user.email === defaultAdmin.email);
  if (!hasAdmin) {
    users.unshift(defaultAdmin);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  return users;
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) || null;
}

function setCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  }));
}


function cabinetRedirect(event) {
  const user = getCurrentUser();
  if (event) event.preventDefault();
  window.location.href = user ? 'account.html' : 'login.html';
}
window.cabinetRedirect = cabinetRedirect;

function forgotPassword() {
  alert('Demo projektā paroles atjaunošana vēl nav pieslēgta. Izveido jaunu kontu vai izmanto admin testu.');
}
window.forgotPassword = forgotPassword;

function logoutUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
  window.location.href = 'login.html';
}

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authForms = document.getElementById('auth-forms');
const accountBox = document.getElementById('account-box');
const profileEmail = document.getElementById('profile-email');
const profileRole = document.getElementById('profile-role');
const logoutBtn = document.getElementById('logout-btn');
const adminSection = document.getElementById('Admin');
const adminNavLink = document.getElementById('admin-nav-link');

if (document.body && window.location.pathname.endsWith('account.html') && !getCurrentUser()) {
  window.location.href = 'login.html';
}

if (document.body && window.location.pathname.endsWith('login.html') && getCurrentUser()) {
  window.location.href = 'account.html';
}

if (document.body && window.location.pathname.endsWith('login.html') && new URLSearchParams(window.location.search).get('registered') === '1') {
  setTimeout(() => {
    const message = document.getElementById('login-message');
    setMessage(message, '✅ Konts izveidots. Tagad pieslēdzies ar e-pastu un paroli.', 'success');
  }, 50);
}

function updateAuthUI() {
  const user = getCurrentUser();

  if (user) {
    authForms?.classList.add('hidden');
    accountBox?.classList.remove('hidden');
    const profileName = document.getElementById('profile-name');
    if (profileName) profileName.textContent = user.name || 'Lietotājs';
    if (profileEmail) profileEmail.textContent = user.email;
    if (profileRole) profileRole.textContent = user.role === 'admin' ? 'Administrators' : 'Lietotājs';
  } else {
    authForms?.classList.remove('hidden');
    accountBox?.classList.add('hidden');
  }

  const isAdmin = user?.role === 'admin';
  adminSection?.classList.toggle('hidden', !isAdmin);
  adminNavLink?.classList.toggle('hidden', !isAdmin);

  renderAdminBookings();
  renderAdminDishes();
}

if (registerForm) {
  registerForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('register-name');
    const email = document.getElementById('register-email');
    const password = document.getElementById('register-password');
    const repeat = document.getElementById('register-password-repeat');
    const message = document.getElementById('register-message');
    [name, email, password, repeat].forEach(field => field.classList.remove('input-error'));
    setMessage(message, '', '');

    const users = getUsers();
    const emailValue = email.value.trim().toLowerCase();

    if (name.value.trim().length < 2) return showError(name, 'Vārdam jābūt vismaz 2 simbolus garam.', message);
    if (!validateEmail(emailValue)) return showError(email, 'Ievadiet pareizu e-pasta adresi.', message);
    if (users.some(user => user.email === emailValue)) return showError(email, 'Šāds e-pasts jau ir reģistrēts.', message);
    if (password.value.length < 6) return showError(password, 'Parolei jābūt vismaz 6 simbolus garai.', message);
    if (password.value !== repeat.value) return showError(repeat, 'Paroles nesakrīt.', message);

    const newUser = {
      id: Date.now(),
      name: name.value.trim(),
      email: emailValue,
      password: password.value,
      role: 'user'
    };

    users.push(newUser);
    saveUsers(users);
    registerForm.reset();
    setMessage(message, '✅ Konts veiksmīgi izveidots! Tagad vari pieslēgties.', 'success');
    setTimeout(() => { window.location.href = 'login.html?registered=1'; }, 700);
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('login-email');
    const password = document.getElementById('login-password');
    const message = document.getElementById('login-message');
    [email, password].forEach(field => field.classList.remove('input-error'));
    setMessage(message, '', '');

    const emailValue = email.value.trim().toLowerCase();
    const users = getUsers();
    const user = users.find(item => item.email === emailValue && item.password === password.value);

    if (!validateEmail(emailValue)) return showError(email, 'Ievadiet pareizu e-pastu.', message);
    if (!user) return showError(password, 'Nepareizs e-pasts vai parole.', message);

    setCurrentUser(user);
    loginForm.reset();
    window.location.href = 'account.html';
  });
}

logoutBtn?.addEventListener('click', logoutUser);
getUsers();

// ĒDIENU KARTĪTES + ADMIN CRUD
const defaultDishes = [
  {id: 1, title: 'Lietuva', description: 'Cepelīni – īsts Lietuvas kulinārijas lepnums...', image: 'https://wp.expatexplore.com/wp-content/uploads/2024/01/Ceppelinai.jpg'},
  {id: 2, title: 'Latvija', description: 'Latvijas aukstā zupa – atsvaidzinošs vasaras ēdiens...', image: 'https://www.willflyforfood.net/wp-content/uploads/2021/07/lithuanian-food-saltibarsciai.jpg.webp'},
  {id: 3, title: 'Igaunija', description: 'Mulgipuder – īsts igauņu klasikas ēdiens...', image: 'https://www.toptravelsights.com/wp-content/uploads/2020/08/Estonian-Mulgipuder-with-Barley-Sausages-1024x576.jpg'},
  ...Array.from({ length: 12 }, (_, i) => ({
    id: i + 4,
    title: `Ēdiens ${i + 4}`,
    description: `Šeit būs īss apraksts par ēdienu ${i + 4}.`,
    image: `https://placehold.co/600x400?text=Ediens+${i + 4}`
  }))
];

function getDishes() {
  let dishes = JSON.parse(localStorage.getItem('atlasDishes'));
  if (!dishes || dishes.length === 0) {
    dishes = defaultDishes;
    saveDishes(dishes);
  }
  return dishes;
}

function saveDishes(dishes) {
  localStorage.setItem('atlasDishes', JSON.stringify(dishes));
}

const dishList = document.getElementById('dish-list');
const searchInput = document.getElementById('search-input');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');

function renderDishes() {
  if (!dishList) return;
  const query = (searchInput?.value || '').toLowerCase();
  const dishes = getDishes().filter(dish =>
    dish.title.toLowerCase().includes(query) || dish.description.toLowerCase().includes(query)
  );

  if (dishes.length === 0) {
    dishList.innerHTML = '<p class="empty-state">Nekas netika atrasts.</p>';
    return;
  }

  dishList.innerHTML = dishes.map(dish => `
    <div class="cards" data-id="${dish.id}">
      <img src="${escapeHtml(dish.image)}" alt="${escapeHtml(dish.title)}">
      <h2>${escapeHtml(dish.title)}</h2>
      <p>${escapeHtml(dish.description)}</p>
      <button type="button" class="more-btn">Vairāk</button>
    </div>
  `).join('');

  document.querySelectorAll('.more-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.cards');
      modalTitle.textContent = card.querySelector('h2').textContent;
      modalText.textContent = card.querySelector('p').textContent;
      modal.style.display = 'block';
    });
  });
}

function closeModal() {
  modal.style.display = 'none';
}
window.closeModal = closeModal;
window.addEventListener('click', function(event) {
  if (event.target === modal) modal.style.display = 'none';
});
searchInput?.addEventListener('input', renderDishes);

const dishForm = document.getElementById('dish-form');
const adminDishList = document.getElementById('admin-dish-list');

if (dishForm) {
  dishForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const title = document.getElementById('dish-title');
    const image = document.getElementById('dish-image');
    const description = document.getElementById('dish-description');
    const message = document.getElementById('dish-message');
    [title, image, description].forEach(field => field.classList.remove('input-error'));
    setMessage(message, '', '');

    if (getCurrentUser()?.role !== 'admin') return setMessage(message, 'Šī darbība ir pieejama tikai administratoram.', 'error');
    if (title.value.trim().length < 2) return showError(title, 'Nosaukums ir pārāk īss.', message);
    if (!image.value.trim().startsWith('http')) return showError(image, 'Ievadiet pilnu attēla URL.', message);
    if (description.value.trim().length < 10) return showError(description, 'Aprakstam jābūt vismaz 10 simbolus garam.', message);

    const dishes = getDishes();
    dishes.push({
      id: Date.now(),
      title: title.value.trim(),
      image: image.value.trim(),
      description: description.value.trim()
    });
    saveDishes(dishes);
    dishForm.reset();
    setMessage(message, '✅ Kartīte pievienota!', 'success');
    renderDishes();
    renderAdminDishes();
  });
}

function renderAdminDishes() {
  if (!adminDishList) return;
  const user = getCurrentUser();
  if (user?.role !== 'admin') return;

  adminDishList.innerHTML = getDishes().map((dish, index) => `
    <div class="admin-dish-item">
      <img src="${escapeHtml(dish.image)}" alt="${escapeHtml(dish.title)}">
      <div>
        <strong>${escapeHtml(dish.title)}</strong>
        <p>${escapeHtml(dish.description)}</p>
      </div>
      <button type="button" class="admin-action-btn delete" onclick="deleteDish(${index})">Dzēst</button>
    </div>
  `).join('');
}

function deleteDish(index) {
  if (getCurrentUser()?.role !== 'admin') return alert('Nav tiesību dzēst kartītes.');
  const dishes = getDishes();
  if (!dishes[index]) return;
  if (!confirm('Vai tiešām dzēst šo ēdiena kartīti?')) return;
  dishes.splice(index, 1);
  saveDishes(dishes);
  renderDishes();
  renderAdminDishes();
}
window.deleteDish = deleteDish;

// CONTACT FORM
const contactForm = document.getElementById('contact-form');
const formMessage = document.getElementById('form-message');
if (contactForm) {
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const message = document.getElementById('message');
    [name, email, message].forEach(field => field.classList.remove('input-error'));
    setMessage(formMessage, '', '');

    if (!name.value.trim()) return showError(name, 'Lūdzu, ievadiet vārdu.', formMessage);
    if (!validateEmail(email.value)) return showError(email, 'Lūdzu, ievadiet derīgu e-pasta adresi.', formMessage);
    if (!message.value.trim()) return showError(message, 'Lūdzu, ievadiet ziņojumu.', formMessage);

    setMessage(formMessage, '✅ Forma veiksmīgi iesniegta!', 'success');
    contactForm.reset();
  });
}

// BOOKING FORM VALIDATION + LOCALSTORAGE
const bookingForm = document.getElementById('booking-form');
const bookingMessage = document.getElementById('booking-message');
const bookingList = document.getElementById('booking-list');

function getBookings() {
  return JSON.parse(localStorage.getItem('atlasBookings')) || [];
}

function saveBookings(bookings) {
  localStorage.setItem('atlasBookings', JSON.stringify(bookings));
}

function renderBookings() {
  if (!bookingList) return;
  const bookings = getBookings().slice(-3).reverse();
  if (bookings.length === 0) {
    bookingList.innerHTML = '<p>Rezervāciju vēl nav.</p>';
    return;
  }
  bookingList.innerHTML = bookings.map(booking => `
    <div class="booking-item">
      <strong>${escapeHtml(booking.name)}</strong><br>
      ${escapeHtml(booking.date)} plkst. ${escapeHtml(booking.time)}<br>
      Viesi: ${escapeHtml(booking.guests)}<br>
      Zāle: ${escapeHtml(booking.hall)}<br>
      Statuss: ${escapeHtml(booking.status || 'Jauna')}<br>
      ${booking.comment ? 'Komentārs: ' + escapeHtml(booking.comment) : ''}
    </div>
  `).join('');
}

if (bookingForm) {
  bookingForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('booking-name');
    const phone = document.getElementById('booking-phone');
    const date = document.getElementById('booking-date');
    const time = document.getElementById('booking-time');
    const guests = document.getElementById('booking-guests');
    const hall = document.getElementById('booking-hall');
    const comment = document.getElementById('booking-comment');
    [name, phone, date, time, guests, hall].forEach(field => field.classList.remove('input-error'));
    setMessage(bookingMessage, '', '');

    if (name.value.trim().length < 2) return showError(name, 'Lūdzu, ievadiet vārdu.', bookingMessage);
    if (!/^\+?[0-9\s]{8,15}$/.test(phone.value.trim())) return showError(phone, 'Telefona numurs nav pareizā formātā.', bookingMessage);
    if (!date.value) return showError(date, 'Lūdzu, izvēlieties datumu.', bookingMessage);

    const selectedDate = new Date(date.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) return showError(date, 'Rezervācijas datumam jābūt šodien vai nākotnē.', bookingMessage);
    if (!time.value) return showError(time, 'Lūdzu, izvēlieties laiku.', bookingMessage);

    const guestCount = Number(guests.value);
    if (!guestCount || guestCount < 1 || guestCount > 20) return showError(guests, 'Viesu skaitam jābūt no 1 līdz 20.', bookingMessage);
    if (!hall.value) return showError(hall, 'Lūdzu, izvēlieties zāli.', bookingMessage);

    const currentUser = getCurrentUser();
    const newBooking = {
      id: Date.now(),
      userEmail: currentUser?.email || 'viesis',
      name: name.value.trim(),
      phone: phone.value.trim(),
      date: date.value,
      time: time.value,
      guests: guestCount,
      hall: hall.value,
      comment: comment.value.trim(),
      status: 'Jauna'
    };
    const bookings = getBookings();
    bookings.push(newBooking);
    saveBookings(bookings);
    setMessage(bookingMessage, '✅ Rezervācija veiksmīgi saglabāta!', 'success');
    bookingForm.reset();
    renderBookings();
    renderAdminBookings();
  });
}

// ADMIN BOOKINGS
const adminRefreshBtn = document.getElementById('admin-refresh-btn');
const adminBookingTable = document.getElementById('admin-booking-table');
const adminBookingCount = document.getElementById('admin-booking-count');

function renderAdminBookings() {
  if (!adminBookingTable || !adminBookingCount) return;
  if (getCurrentUser()?.role !== 'admin') return;

  const bookings = getBookings();
  adminBookingCount.textContent = bookings.length;

  if (bookings.length === 0) {
    adminBookingTable.innerHTML = '<tr><td colspan="8" class="admin-empty">Rezervāciju vēl nav.</td></tr>';
    return;
  }

  adminBookingTable.innerHTML = bookings.map((booking, index) => {
    const safeStatus = booking.status || 'Jauna';
    return `
      <tr>
        <td>${escapeHtml(booking.name)}<br><small>${escapeHtml(booking.userEmail || '')}</small></td>
        <td>${escapeHtml(booking.phone)}</td>
        <td>${escapeHtml(booking.date)}</td>
        <td>${escapeHtml(booking.time)}</td>
        <td>${escapeHtml(booking.guests)}</td>
        <td>${escapeHtml(booking.hall)}</td>
        <td>
          <select class="status-select" onchange="updateBookingStatus(${index}, this.value)">
            <option value="Jauna" ${safeStatus === 'Jauna' ? 'selected' : ''}>Jauna</option>
            <option value="Apstiprināta" ${safeStatus === 'Apstiprināta' ? 'selected' : ''}>Apstiprināta</option>
            <option value="Atcelta" ${safeStatus === 'Atcelta' ? 'selected' : ''}>Atcelta</option>
          </select>
        </td>
        <td><button class="admin-action-btn delete" onclick="deleteBooking(${index})">Dzēst</button></td>
      </tr>
    `;
  }).join('');
}

function updateBookingStatus(index, status) {
  if (getCurrentUser()?.role !== 'admin') return alert('Nav administratora tiesību.');
  const bookings = getBookings();
  if (!bookings[index]) return;
  bookings[index].status = status;
  saveBookings(bookings);
  renderBookings();
  renderAdminBookings();
}

function deleteBooking(index) {
  if (getCurrentUser()?.role !== 'admin') return alert('Nav administratora tiesību.');
  const bookings = getBookings();
  if (!bookings[index]) return;
  if (!confirm('Vai tiešām dzēst šo rezervāciju?')) return;
  bookings.splice(index, 1);
  saveBookings(bookings);
  renderBookings();
  renderAdminBookings();
}

window.updateBookingStatus = updateBookingStatus;
window.deleteBooking = deleteBooking;
adminRefreshBtn?.addEventListener('click', () => {
  renderAdminBookings();
  renderAdminDishes();
});

// WEATHER
const API_URLw = 'https://api.open-meteo.com/v1/forecast?current_weather=true&timezone=auto&latitude={lat}&longitude={lon}';
const weatherMapw = {
  0: { descw: 'Saulains', iconw: '☀️' },
  1: { descw: 'Daļēji mākoņains', iconw: '🌤️' },
  2: { descw: 'Daļēji mākoņains', iconw: '🌤️' },
  3: { descw: 'Mākoņains', iconw: '☁️' },
  45: { descw: 'Migla', iconw: '🌫️' },
  48: { descw: 'Migla', iconw: '🌫️' },
  51: { descw: 'Smalks lietus', iconw: '🌦️' },
  61: { descw: 'Lietus', iconw: '🌧️' },
  71: { descw: 'Sniegs', iconw: '❄️' },
  95: { descw: 'Pērkona negaiss', iconw: '⛈️' }
};

async function searchWeatherw() {
  const cityInput = document.getElementById('cityw');
  const cityw = cityInput?.value.trim();
  if (!cityw) return;
  const geow = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityw)}`);
  if (!geow.ok) return showErrorw();
  const geoDataw = await geow.json();
  if (!geoDataw.results || geoDataw.results.length === 0) return showErrorw();
  const { latitude: latw, longitude: lonw, name: namew } = geoDataw.results[0];
  const resw = await fetch(API_URLw.replace('{lat}', latw).replace('{lon}', lonw));
  if (!resw.ok) return showErrorw();
  const dataw = await resw.json();
  showWeatherw(namew, dataw.current_weather.temperature, dataw.current_weather.windspeed, dataw.current_weather.weathercode);
  saveHistoryw(namew);
  loadHistoryw();
}
window.searchWeatherw = searchWeatherw;

function showWeatherw(cityw, tempw, windw, codew) {
  const infow = weatherMapw[codew] || { descw: 'Nezināms', iconw: '❓' };
  const result = document.getElementById('resultw');
  if (!result) return;
  result.innerHTML = `
    <div class="cardw">
      <h3>${escapeHtml(cityw)}</h3>
      <p style="font-size:36px;">${infow.iconw}</p>
      <p>Temperatūra: <strong>${escapeHtml(tempw)}°C</strong></p>
      <p>Apraksts: ${escapeHtml(infow.descw)}</p>
      <p>Vēja ātrums: ${escapeHtml(windw)} m/s</p>
    </div>`;
}

function showErrorw() {
  const result = document.getElementById('resultw');
  if (result) result.innerHTML = '<div class="cardw">Dati nav pieejami</div>';
}

function saveHistoryw(cityw) {
  let historyw = JSON.parse(localStorage.getItem('weatherHistoryw')) || [];
  historyw.unshift(cityw);
  historyw = [...new Set(historyw)].slice(0, 5);
  localStorage.setItem('weatherHistoryw', JSON.stringify(historyw));
}

function loadHistoryw() {
  let historyw = JSON.parse(localStorage.getItem('weatherHistoryw')) || [];
  const boxw = document.getElementById('historyListw');
  if (!boxw) return;
  boxw.innerHTML = '';
  historyw.forEach(c => {
    const btnw = document.createElement('button');
    btnw.textContent = c;
    btnw.onclick = () => {
      document.getElementById('cityw').value = c;
      searchWeatherw();
    };
    boxw.appendChild(btnw);
  });
}

// INIT
renderDishes();
renderBookings();
loadHistoryw();
updateAuthUI();
