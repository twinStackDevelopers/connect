// Shared utilities and auth logic
const initialServices = [
  { id: "s1", name: "John's Plumbing", type: "Plumbing", description: "Expert in fixing pipes and leaks.", phone: "0977-123456", ratings: [4, 5], reviews: ["Great service!", "Fast response."], location: "Lusaka Central", cost: "K200/hour", providerEmail: "john@example.com" },
  { id: "s2", name: "QuickClean Services", type: "Cleaning", description: "Fast, reliable cleaning for homes and offices.", phone: "0977-123457", ratings: [5, 4.5], reviews: ["Very thorough.", "On time."], location: "Kabulonga", cost: "K150/hour", providerEmail: "quickclean@example.com" },
  { id: "s3", name: "Green Gardens", type: "Gardening", description: "Beautiful landscaping and garden care.", phone: "0977-123458", ratings: [4.8, 5], reviews: ["Beautiful work.", "Professional."], location: "Woodlands", cost: "K180/hour", providerEmail: "green@example.com" },
  { id: "s4", name: "FastFlow Plumbing", type: "Plumbing", description: "Emergency plumbing services 24/7.", phone: "0977-123459", ratings: [3.5, 4], reviews: ["Quick fix.", "Reasonable price."], location: "Rhodes Park", cost: "K250/hour", providerEmail: "fastflow@example.com" }
];

// Load data from localStorage or use initial
let services = JSON.parse(localStorage.getItem("services")) || initialServices;
let users = JSON.parse(localStorage.getItem("users")) || [];
let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

function saveServices() {
  localStorage.setItem("services", JSON.stringify(services));
  console.log("Services saved:", services);
}

function saveUsers() {
  localStorage.setItem("users", JSON.stringify(users));
  console.log("Users saved:", users);
}

function saveBookings() {
  localStorage.setItem("bookings", JSON.stringify(bookings));
  console.log("Bookings saved:", bookings);
}

// Get average rating
function getAverage(ratings) {
  return ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 'N/A';
}

// Authentication
function register() {
  const name = document.getElementById("registerName")?.value.trim();
  const email = document.getElementById("registerEmail")?.value.trim();
  const password = document.getElementById("registerPassword")?.value;
  const role = document.getElementById("registerRole")?.value;
  const status = document.getElementById("registerStatus");

  if (!name || !email || !password || !role) {
    status.textContent = "Please fill all fields.";
    return;
  }

  if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    status.textContent = "Please enter a valid email.";
    return;
  }

  if (password.length < 6) {
    status.textContent = "Password must be at least 6 characters.";
    return;
  }

  if (role !== "client" && role !== "provider") {
    status.textContent = "Invalid role selected.";
    console.error("Invalid role:", role);
    return;
  }

  if (users.find(u => u.email === email)) {
    status.textContent = "Email already registered.";
    return;
  }

  const user = { name, email, password, role };
  users.push(user);
  saveUsers();
  console.log("User registered:", user);
  status.textContent = "Registration successful!";
  setTimeout(() => {
    window.location.href = "index.html";
    status.textContent = "";
  }, 1500);
}

function login() {
  const email = document.getElementById("loginEmail")?.value.trim();
  const password = document.getElementById("loginPassword")?.value;
  const status = document.getElementById("loginStatus");
  const user = users.find(u => u.email === email && u.password === password);

  if (!email || !password) {
    status.textContent = "Please fill all fields.";
    return;
  }

  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    console.log("User logged in:", user);
    status.textContent = "Login successful!";
    setTimeout(() => {
      const redirectUrl = user.role === "client" ? "home.html" : user.role === "provider" ? "provider.html" : "index.html";
      console.log("Redirecting to:", redirectUrl);
      window.location.href = redirectUrl;
      status.textContent = "";
    }, 1500);
  } else {
    status.textContent = "Invalid credentials.";
    console.error("Login failed for email:", email);
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// Client-side logic for home.html
function performSearch() {
  const query = document.getElementById("searchInput")?.value.toLowerCase().trim();
  const typeFilter = document.getElementById("filterType")?.value;
  const resultsContainer = document.getElementById("resultsContainer");

  if (!resultsContainer) {
    console.error("Results container not found.");
    return;
  }

  let filtered = services.filter(service =>
    (service.name.toLowerCase().includes(query) || service.description.toLowerCase().includes(query)) &&
    (typeFilter === "" || service.type === typeFilter)
  );

  resultsContainer.innerHTML = "";

  if (filtered.length === 0) {
    resultsContainer.innerHTML = "<p>No services found.</p>";
  } else {
    filtered.forEach(service => {
      const div = document.createElement("div");
      div.className = "result-card";
      div.innerHTML = `
        <h3>${service.name}</h3>
        <p>Type: ${service.type}</p>
        <p>${service.description}</p>
        <p>Phone: ${service.phone}</p>
        <p class="rating">Rating: ${getAverage(service.ratings)} ★</p>
        <p>Cost: ${service.cost}</p>
        <p>Location: ${service.location}</p>
        <div class="card-actions">
          <button onclick="bookService('${service.id}')">Book Now</button>
        </div>
      `;
      resultsContainer.appendChild(div);
    });
  }

  document.getElementById("beforeSearch").style.display = "none";
  document.getElementById("afterSearch").style.display = "block";
}

function prefillSearch(serviceType) {
  const searchInput = document.getElementById("searchInput");
  const filterType = document.getElementById("filterType");
  if (searchInput && filterType) {
    searchInput.value = serviceType;
    filterType.value = serviceType;
    performSearch();
  }
}

function bookService(serviceId) {
  console.log(`Attempting to book service with ID: ${serviceId}`);
  const modal = document.getElementById("bookingModal");
  const serviceNameSpan = document.getElementById("serviceName");
  const form = document.getElementById("bookingForm");
  const status = document.getElementById("bookingStatus");

  if (!modal || !serviceNameSpan || !form || !status) {
    console.error("Booking modal elements not found.");
    return;
  }

  const service = services.find(s => s.id === serviceId);
  if (!service) {
    console.error(`Service with ID ${serviceId} not found.`);
    alert("Error: Service not found. Please try again.");
    return;
  }

  console.log(`Found service:`, service);
  serviceNameSpan.textContent = `${service.name} (${service.cost})`;

  modal.classList.remove("hidden");
  document.getElementById("modalClose").focus();

  form.reset();
  status.textContent = "";

  form.onsubmit = (e) => {
    e.preventDefault();
    const date = form.date.value;
    const time = form.time.value;
    const payment = form.payment.value;
    const notes = form.notes.value.trim();
    const client = JSON.parse(localStorage.getItem("currentUser"));

    if (!date || !time || !payment) {
      status.textContent = "Please fill required fields.";
      return;
    }

    const booking = {
      id: crypto?.randomUUID() || `b${Date.now()}`,
      serviceId,
      serviceName: service.name,
      date,
      time,
      payment,
      notes,
      bookedAt: new Date().toISOString(),
      clientEmail: client.email,
      providerEmail: service.providerEmail
    };
    bookings.push(booking);
    saveBookings();

    status.textContent = "Booking successful!";
    setTimeout(() => {
      modal.classList.add("hidden");
      form.reset();
      status.textContent = "";
      alert(`Booking Confirmation:\nService: ${service.name}\nDate: ${date}\nTime: ${time}\nPayment: ${payment}\nNotes: ${notes}\nCost: ${service.cost}\nLocation: ${service.location}\nContact: ${service.phone}`);
    }, 1500);
  };
}

function showBookings() {
  const section = document.getElementById("bookingsSection");
  const container = document.getElementById("bookingsContainer");
  const client = JSON.parse(localStorage.getItem("currentUser"));
  const clientBookings = bookings.filter(b => b.clientEmail === client.email);

  if (!section || !container) {
    console.error("Bookings section or container not found.");
    return;
  }

  container.innerHTML = "";

  if (clientBookings.length === 0) {
    container.innerHTML = "<p>No bookings yet.</p>";
  } else {
    clientBookings.forEach((booking) => {
      const div = document.createElement("div");
      div.className = "result-card";
      div.innerHTML = `
        <h3>${booking.serviceName}</h3>
        <p>Date: ${booking.date} Time: ${booking.time}</p>
        <p>Payment: ${booking.payment}</p>
        <p>Notes: ${booking.notes}</p>
        <div class="card-actions">
          <button onclick="cancelBooking('${booking.id}')">Cancel</button>
          <button onclick="reviewService('${booking.serviceId}')">Review</button>
        </div>
      `;
      container.appendChild(div);
    });
  }

  section.style.display = "block";
}

function hideBookings() {
  const section = document.getElementById("bookingsSection");
  if (section) section.style.display = "none";
}

function cancelBooking(bookingId) {
  console.log(`Attempting to cancel booking with ID: ${bookingId}`);
  const index = bookings.findIndex(b => b.id === bookingId);
  if (index === -1) {
    console.error(`Booking with ID ${bookingId} not found.`);
    alert("Error: Booking not found.");
    return;
  }
  bookings.splice(index, 1);
  saveBookings();
  showBookings();
}

function reviewService(serviceId) {
  console.log(`Attempting to review service with ID: ${serviceId}`);
  const modal = document.getElementById("reviewModal");
  const serviceNameSpan = document.getElementById("reviewServiceName");
  const form = document.getElementById("reviewForm");
  const status = document.getElementById("reviewStatus");

  if (!modal || !serviceNameSpan || !form || !status) {
    console.error("Review modal elements not found.");
    return;
  }

  const service = services.find(s => s.id === serviceId);
  if (!service) {
    console.error(`Service with ID ${serviceId} not found.`);
    alert("Error: Service not found. Please try again.");
    return;
  }

  serviceNameSpan.textContent = service.name;

  modal.classList.remove("hidden");
  document.getElementById("reviewModalClose").focus();

  form.reset();
  status.textContent = "";

  form.onsubmit = (e) => {
    e.preventDefault();
    const rating = parseInt(form.rating.value);
    const comment = form.comment.value.trim();

    if (!rating || !comment) {
      status.textContent = "Please provide rating and comment.";
      return;
    }

    if (!service.ratings) service.ratings = [];
    service.ratings.push(rating);
    if (!service.reviews) service.reviews = [];
    service.reviews.push(comment);
    saveServices();

    status.textContent = "Review submitted!";
    setTimeout(() => {
      modal.classList.add("hidden");
      form.reset();
      status.textContent = "";
    }, 1500);
  };
}

// Initialize modal close listeners
function initializeModalListeners() {
  const bookingModal = document.getElementById("bookingModal");
  const reviewModal = document.getElementById("reviewModal");
  const bookingClose = document.getElementById("modalClose");
  const reviewClose = document.getElementById("reviewModalClose");

  if (bookingClose) {
    bookingClose.onclick = () => {
      bookingModal.classList.add("hidden");
      document.getElementById("bookingForm")?.reset();
      document.getElementById("bookingStatus").textContent = "";
    };
  }

  if (reviewClose) {
    reviewClose.onclick = () => {
      reviewModal.classList.add("hidden");
      document.getElementById("reviewForm")?.reset();
      document.getElementById("reviewStatus").textContent = "";
    };
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (bookingModal && !bookingModal.classList.contains("hidden")) {
        bookingModal.classList.add("hidden");
        document.getElementById("bookingForm")?.reset();
        document.getElementById("bookingStatus").textContent = "";
      }
      if (reviewModal && !reviewModal.classList.contains("hidden")) {
        reviewModal.classList.add("hidden");
        document.getElementById("reviewForm")?.reset();
        document.getElementById("reviewStatus").textContent = "";
      }
    }
  });
}

// Initialize forms
document.getElementById("registerForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  register();
});

document.getElementById("loginForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  login();
});

if (document.getElementById("bookingModal")) {
  initializeModalListeners();
}