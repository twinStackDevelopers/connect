function toggleCustomTypeInput() {
  const serviceType = document.getElementById("serviceType");
  const customTypeLabel = document.getElementById("customTypeLabel");
  if (serviceType && customTypeLabel) {
    customTypeLabel.style.display = serviceType.value === "Custom" ? "block" : "none";
  }
}

function addService() {
  const form = document.getElementById("serviceForm");
  const status = document.getElementById("serviceStatus");
  const provider = JSON.parse(localStorage.getItem("currentUser"));

  if (!form || !status || !provider) {
    console.error("Service form, status, or provider not found.");
    alert("Error: Unable to add service.");
    return;
  }

  const name = form.name.value.trim();
  let type = form.type.value;
  const customType = form.customType.value.trim();
  const description = form.description.value.trim();
  const cost = form.cost.value.trim();
  const location = form.location.value.trim();
  const phone = form.phone.value.trim();

  if (!name || !type || !description || !cost || !location || !phone) {
    status.textContent = "Please fill all fields.";
    return;
  }

  if (type === "Custom" && !customType) {
    status.textContent = "Please specify a custom service type.";
    return;
  }

  if (!/^\+?[0-9]{9,12}$/.test(phone)) {
    status.textContent = "Please enter a valid phone number (9-12 digits, optional + prefix).";
    return;
  }

  if (services.find(s => s.name === name && s.providerEmail === provider.email)) {
    status.textContent = "Service name already exists for this provider.";
    return;
  }

  const serviceId = crypto?.randomUUID() || `s${Date.now()}`;
  if (services.find(s => s.id === serviceId)) {
    status.textContent = "Service ID conflict. Please try again.";
    return;
  }

  const service = {
    id: serviceId,
    name,
    type: type === "Custom" ? customType : type,
    description,
    phone,
    ratings: [],
    reviews: [],
    location,
    cost,
    providerEmail: provider.email
  };

  services.push(service);
  saveServices();
  console.log("Service added:", service);
  status.textContent = "Service added!";
  form.reset();
  document.getElementById("customTypeLabel").style.display = "none";
  setTimeout(() => {
    status.textContent = "";
  }, 1500);
}

function showServices() {
  const section = document.getElementById("servicesSection");
  const container = document.getElementById("servicesContainer");
  const provider = JSON.parse(localStorage.getItem("currentUser"));

  if (!section || !container || !provider) {
    console.error("Services section, container, or provider not found.");
    return;
  }

  const providerServices = services.filter(s => s.providerEmail === provider.email);

  container.innerHTML = "";

  if (providerServices.length === 0) {
    container.innerHTML = "<p>No services added yet.</p>";
  } else {
    providerServices.forEach((service) => {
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
          <button onclick="editService('${service.id}')">Edit</button>
          <button class="delete" onclick="deleteService('${service.id}')">Delete</button>
        </div>
      `;
      container.appendChild(div);
    });
  }

  section.style.display = "block";
}

function hideServices() {
  const section = document.getElementById("servicesSection");
  if (section) section.style.display = "none";
}

function editService(serviceId) {
  console.log(`Attempting to edit service with ID: ${serviceId}`);
  const service = services.find(s => s.id === serviceId);
  const form = document.getElementById("serviceForm");
  const status = document.getElementById("serviceStatus");
  const serviceType = document.getElementById("serviceType");
  const customTypeLabel = document.getElementById("customTypeLabel");

  if (!service || !form || !status || !serviceType || !customTypeLabel) {
    console.error(`Service with ID ${serviceId} or form elements not found.`);
    alert("Error: Service not found.");
    return;
  }

  const predefinedTypes = ["Plumbing", "Cleaning", "Gardening"];
  form.name.value = service.name;
  if (predefinedTypes.includes(service.type)) {
    form.type.value = service.type;
    customTypeLabel.style.display = "none";
  } else {
    form.type.value = "Custom";
    form.customType.value = service.type;
    customTypeLabel.style.display = "block";
  }
  form.description.value = service.description;
  form.cost.value = service.cost;
  form.location.value = service.location;
  form.phone.value = service.phone;

  const originalSubmit = form.onsubmit;
  form.onsubmit = (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    let type = form.type.value;
    const customType = form.customType.value.trim();
    const description = form.description.value.trim();
    const cost = form.cost.value.trim();
    const location = form.location.value.trim();
    const phone = form.phone.value.trim();

    if (!name || !type || !description || !cost || !location || !phone) {
      status.textContent = "Please fill all fields.";
      return;
    }

    if (type === "Custom" && !customType) {
      status.textContent = "Please specify a custom service type.";
      return;
    }

    if (!/^\+?[0-9]{9,12}$/.test(phone)) {
      status.textContent = "Please enter a valid phone number (9-12 digits, optional + prefix).";
      return;
    }

    if (services.find(s => s.name === name && s.providerEmail === service.providerEmail && s.id !== serviceId)) {
      status.textContent = "Service name already exists for this provider.";
      return;
    }

    service.name = name;
    service.type = type === "Custom" ? customType : type;
    service.description = description;
    service.cost = cost;
    service.location = location;
    service.phone = phone;

    saveServices();
    console.log("Service updated:", service);
    status.textContent = "Service updated!";
    form.reset();
    customTypeLabel.style.display = "none";
    form.onsubmit = originalSubmit; // Restore original submit handler
    setTimeout(() => {
      status.textContent = "";
      showServices();
    }, 1500);
  };
}

function deleteService(serviceId) {
  console.log(`Attempting to delete service with ID: ${serviceId}`);
  const index = services.findIndex(s => s.id === serviceId);
  if (index === -1) {
    console.error(`Service with ID ${serviceId} not found.`);
    alert("Error: Service not found.");
    return;
  }
  services.splice(index, 1);
  saveServices();
  showServices();
}

function showProviderBookings() {
  const section = document.getElementById("providerBookingsSection");
  const container = document.getElementById("providerBookingsContainer");
  const provider = JSON.parse(localStorage.getItem("currentUser"));

  if (!section || !container || !provider) {
    console.error("Provider bookings section, container, or provider not found.");
    return;
  }

  const providerBookings = bookings.filter(b => b.providerEmail === provider.email);

  container.innerHTML = "";

  if (providerBookings.length === 0) {
    container.innerHTML = "<p>No bookings yet.</p>";
  } else {
    providerBookings.forEach((booking) => {
      const div = document.createElement("div");
      div.className = "result-card";
      div.innerHTML = `
        <h3>${booking.serviceName}</h3>
        <p>Client: ${booking.clientEmail}</p>
        <p>Date: ${booking.date} Time: ${booking.time}</p>
        <p>Payment: ${booking.payment}</p>
        <p>Notes: ${booking.notes}</p>
      `;
      container.appendChild(div);
    });
  }

  section.style.display = "block";
}

function hideProviderBookings() {
  const section = document.getElementById("providerBookingsSection");
  if (section) section.style.display = "none";
}

document.getElementById("serviceForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  addService();
});

document.getElementById("serviceType")?.addEventListener("change", toggleCustomTypeInput);