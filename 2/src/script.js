
    function toggleDarkMode() {
      document.body.classList.toggle('dark-mode');
      const btn = document.querySelector('.dark-toggle');
      btn.textContent = document.body.classList.contains('dark-mode') ? '☀️ Light Mode' : '🌙 Dark Mode';
    }

          // MODAL LOGIC
      const modal = document.getElementById("modal");
      const modalTitle = document.getElementById("modal-title");
      const modalText = document.getElementById("modal-text");
        
      document.querySelectorAll(".cards button").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const card = btn.closest(".cards");
          const title = card.querySelector("h2").textContent;
          const text = card.querySelector("p").textContent;
          modalTitle.textContent = title;
          modalText.textContent = text;
          modal.style.display = "block";
        });
      });
      
      function closeModal() {
        modal.style.display = "none";
      }
      
      window.onclick = function(event) {
        if (event.target == modal) {
          modal.style.display = "none";
        }
      };


    const hamburger = document.getElementById('hamburger');
    const navContainer = document.querySelector('.nav-container');

    hamburger.addEventListener('click', () => {
      navContainer.classList.toggle('active');
      hamburger.classList.toggle('open');
    });
      
  // FORM VALIDATION
const contactForm = document.getElementById('contact-form');
const formMessage = document.getElementById('form-message');

contactForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const message = document.getElementById('message');

  let valid = true;
  formMessage.textContent = "";
  formMessage.className = "form-message"; // reset klase

  // Notīra iepriekšējos kļūdu efektus
  [name, email, message].forEach(field => field.classList.remove('input-error'));

  // Pārbauda, vai visi lauki ir aizpildīti
  if (!name.value.trim()) {
    showError(name, "Lūdzu, ievadiet vārdu.");
    valid = false;
  }

  if (!email.value.trim()) {
    showError(email, "Lūdzu, ievadiet e-pastu.");
    valid = false;
  } else if (!validateEmail(email.value)) {
    showError(email, "Lūdzu, ievadiet derīgu e-pasta adresi.");
    valid = false;
  }

  if (!message.value.trim()) {
    showError(message, "Lūdzu, ievadiet ziņojumu.");
    valid = false;
  }

  // Ja viss derīgs – parāda paziņojumu un notīra formu
  if (valid) {
    formMessage.textContent = "✅ Forma veiksmīgi iesniegta!";
    formMessage.classList.add("success");
    contactForm.reset();
  }
});

function showError(input, msg) {
  input.classList.add("input-error");
  formMessage.textContent = msg;
  formMessage.classList.add("error");
}

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.toLowerCase());
}


// SEARCH / FILTER FUNCTION
const searchInput = document.getElementById('search-input');
const cards = document.querySelectorAll('.cards');

searchInput.addEventListener('input', function() {
  const query = searchInput.value.toLowerCase();

  cards.forEach(card => {
    const title = card.querySelector('h2').textContent.toLowerCase();
    const text = card.querySelector('p').textContent.toLowerCase();

    if (title.includes(query) || text.includes(query)) {
      card.style.display = 'block';
      card.style.animation = 'fadeIn 0.3s ease';
    } else {
      card.style.display = 'none';
    }
  });
});

// Neliela animācija, kad kartīte tiek parādīta
const style = document.createElement('style');
style.textContent = `
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}`;
document.head.appendChild(style);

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

  bookingList.innerHTML = bookings.map((booking) => `
    <div class="booking-item">
      <strong>${booking.name}</strong><br>
      ${booking.date} plkst. ${booking.time}<br>
      Viesi: ${booking.guests}<br>
      Zāle: ${booking.hall}<br>
      ${booking.comment ? 'Komentārs: ' + booking.comment : ''}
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

    let valid = true;
    bookingMessage.textContent = '';
    bookingMessage.className = 'form-message';

    [name, phone, date, time, guests, hall].forEach(field => field.classList.remove('input-error'));

    if (!name.value.trim()) {
      showBookingError(name, 'Lūdzu, ievadiet vārdu.');
      valid = false;
    } else if (name.value.trim().length < 2) {
      showBookingError(name, 'Vārdam jābūt vismaz 2 simbolus garam.');
      valid = false;
    }

    if (!phone.value.trim()) {
      showBookingError(phone, 'Lūdzu, ievadiet telefona numuru.');
      valid = false;
    } else if (!/^\+?[0-9\s]{8,15}$/.test(phone.value.trim())) {
      showBookingError(phone, 'Telefona numurs nav pareizā formātā.');
      valid = false;
    }

    if (!date.value) {
      showBookingError(date, 'Lūdzu, izvēlieties datumu.');
      valid = false;
    } else {
      const selectedDate = new Date(date.value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        showBookingError(date, 'Rezervācijas datumam jābūt šodien vai nākotnē.');
        valid = false;
      }
    }

    if (!time.value) {
      showBookingError(time, 'Lūdzu, izvēlieties laiku.');
      valid = false;
    }

    const guestCount = Number(guests.value);
    if (!guestCount || guestCount < 1 || guestCount > 20) {
      showBookingError(guests, 'Viesu skaitam jābūt no 1 līdz 20.');
      valid = false;
    }

    if (!hall.value) {
      showBookingError(hall, 'Lūdzu, izvēlieties zāli.');
      valid = false;
    }

    if (valid) {
      const newBooking = {
        id: Date.now(),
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

      bookingMessage.textContent = '✅ Rezervācija veiksmīgi saglabāta!';
      bookingMessage.classList.add('success');
      bookingForm.reset();
      renderBookings();
      renderAdminBookings();
    }
  });
}

function showBookingError(input, msg) {
  input.classList.add('input-error');
  bookingMessage.textContent = msg;
  bookingMessage.classList.add('error');
}

renderBookings();


// ADMIN PANELIS REZERVĀCIJĀM
const adminLogin = document.getElementById('admin-login');
const adminPanel = document.getElementById('admin-panel');
const adminPassword = document.getElementById('admin-password');
const adminLoginBtn = document.getElementById('admin-login-btn');
const adminLogoutBtn = document.getElementById('admin-logout-btn');
const adminRefreshBtn = document.getElementById('admin-refresh-btn');
const adminMessage = document.getElementById('admin-message');
const adminBookingTable = document.getElementById('admin-booking-table');
const adminBookingCount = document.getElementById('admin-booking-count');

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function isAdminLoggedIn() {
  return localStorage.getItem('atlasAdminLoggedIn') === 'true';
}

function showAdminPanel() {
  if (!adminLogin || !adminPanel) return;
  adminLogin.classList.add('hidden');
  adminPanel.classList.remove('hidden');
  renderAdminBookings();
}

function hideAdminPanel() {
  if (!adminLogin || !adminPanel) return;
  adminLogin.classList.remove('hidden');
  adminPanel.classList.add('hidden');
}

function renderAdminBookings() {
  if (!adminBookingTable || !adminBookingCount) return;

  const bookings = getBookings();
  adminBookingCount.textContent = bookings.length;

  if (bookings.length === 0) {
    adminBookingTable.innerHTML = `
      <tr>
        <td colspan="8" class="admin-empty">Rezervāciju vēl nav.</td>
      </tr>
    `;
    return;
  }

  adminBookingTable.innerHTML = bookings.map((booking, index) => {
    const safeStatus = booking.status || 'Jauna';

    return `
      <tr>
        <td>${escapeHtml(booking.name)}</td>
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
        <td>
          <button class="admin-action-btn delete" onclick="deleteBooking(${index})">Dzēst</button>
        </td>
      </tr>
    `;
  }).join('');
}

function updateBookingStatus(index, status) {
  const bookings = getBookings();
  if (!bookings[index]) return;
  bookings[index].status = status;
  saveBookings(bookings);
  renderBookings();
  renderAdminBookings();
}

function deleteBooking(index) {
  const bookings = getBookings();
  if (!bookings[index]) return;

  const confirmDelete = confirm('Vai tiešām dzēst šo rezervāciju?');
  if (!confirmDelete) return;

  bookings.splice(index, 1);
  saveBookings(bookings);
  renderBookings();
  renderAdminBookings();
}

if (adminLoginBtn) {
  adminLoginBtn.addEventListener('click', function() {
    adminMessage.textContent = '';
    adminMessage.className = 'form-message';

    if (adminPassword.value === 'admin123') {
      localStorage.setItem('atlasAdminLoggedIn', 'true');
      adminPassword.value = '';
      showAdminPanel();
    } else {
      adminMessage.textContent = 'Nepareiza parole. Mēģiniet: admin123';
      adminMessage.classList.add('error');
    }
  });
}

if (adminPassword) {
  adminPassword.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      adminLoginBtn.click();
    }
  });
}

if (adminLogoutBtn) {
  adminLogoutBtn.addEventListener('click', function() {
    localStorage.removeItem('atlasAdminLoggedIn');
    hideAdminPanel();
  });
}

if (adminRefreshBtn) {
  adminRefreshBtn.addEventListener('click', renderAdminBookings);
}

if (isAdminLoggedIn()) {
  showAdminPanel();
} else {
  hideAdminPanel();
}


// weather

const API_URLw =
  "https://api.open-meteo.com/v1/forecast?current_weather=true&timezone=auto&latitude={lat}&longitude={lon}";

const weatherMapw = {
  0: { descw: "Saulains", iconw: "☀️" },
  1: { descw: "Daļēji mākoņains", iconw: "🌤️" },
  2: { descw: "Daļēji mākoņains", iconw: "🌤️" },
  3: { descw: "Mākoņains", iconw: "☁️" },
  45: { descw: "Migla", iconw: "🌫️" },
  48: { descw: "Migla", iconw: "🌫️" },
  51: { descw: "Smalks lietus", iconw: "🌦️" },
  61: { descw: "Lietus", iconw: "🌧️" },
  71: { descw: "Sniegs", iconw: "❄️" },
  95: { descw: "Pērkona negaiss", iconw: "⛈️" }
};

async function searchWeatherw() {
  const cityw = document.getElementById("cityw").value.trim();
  if (!cityw) return;

  const geow = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityw}`);
  if (!geow.ok) return showErrorw();

  const geoDataw = await geow.json();
  if (!geoDataw.results || geoDataw.results.length === 0) return showErrorw();

  const { latitude: latw, longitude: lonw, name: namew } = geoDataw.results[0];

  const urlw = API_URLw.replace("{lat}", latw).replace("{lon}", lonw);
  const resw = await fetch(urlw);
  if (!resw.ok) return showErrorw();

  const dataw = await resw.json();

  showWeatherw(
    namew,
    dataw.current_weather.temperature,
    dataw.current_weather.windspeed,
    dataw.current_weather.weathercode
  );

  saveHistoryw(namew);
  loadHistoryw();
}

function showWeatherw(cityw, tempw, windw, codew) {
  const infow = weatherMapw[codew] || { descw: "Nezināms", iconw: "❓" };
  document.getElementById("resultw").innerHTML = `
    <div class="cardw">
      <h3>${cityw}</h3>
      <p style="font-size:36px;">${infow.iconw}</p>
      <p>Temperatūra: <strong>${tempw}°C</strong></p>
      <p>Apraksts: ${infow.descw}</p>
      <p>Vēja ātrums: ${windw} m/s</p>
    </div>
  `;
}

function showErrorw() {
  document.getElementById("resultw").innerHTML = `<div class="cardw">Dati nav pieejami</div>`;
}

function saveHistoryw(cityw) {
  let historyw = JSON.parse(localStorage.getItem("weatherHistoryw")) || [];
  historyw.unshift(cityw);
  historyw = historyw.slice(0, 5);
  localStorage.setItem("weatherHistoryw", JSON.stringify(historyw));
}

function loadHistoryw() {
  let historyw = JSON.parse(localStorage.getItem("weatherHistoryw")) || [];
  const boxw = document.getElementById("historyListw");
  boxw.innerHTML = "";

  historyw.forEach((c) => {
    const btnw = document.createElement("button");
    btnw.textContent = c;
    btnw.onclick = () => {
      document.getElementById("cityw").value = c;
      searchWeatherw();
    };
    boxw.appendChild(btnw);
  });
}

loadHistoryw();