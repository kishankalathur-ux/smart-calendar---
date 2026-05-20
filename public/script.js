let users = [];
let availability = [];
let events = [];

/* ---------------- LOAD DATA ---------------- */
async function loadUsers() {
  const res = await fetch("/users");
  users = await res.json();
  renderUsers();
}

async function loadAvailability() {
  const res = await fetch("/availability");
  availability = await res.json();
  renderAvailability();
}

async function loadEvents() {
  const res = await fetch("/events");
  events = await res.json();
  renderEvents();
}

/* ---------------- TABS ---------------- */
function showTab(i) {
  document.querySelectorAll(".tab").forEach((t, idx) =>
    t.classList.toggle("active", idx === i)
  );
  document.querySelectorAll(".panel").forEach((p, idx) =>
    p.classList.toggle("active", idx === i)
  );
}

/* ---------------- USERS ---------------- */
async function addUser() {
  const input = document.getElementById("newUser");
  const name = input.value.trim();
  if (!name) return;

  await fetch("/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name })
  });

  input.value = "";
  loadUsers();
}

document.addEventListener("keydown", e => {
  if (e.key === "Enter" && document.activeElement.id === "newUser") {
    addUser();
  }
});

function renderUsers() {
  const sel = document.getElementById("userSelect");
  const list = document.getElementById("userList");

  sel.innerHTML = "";
  list.innerHTML = "";

  users.forEach(u => {
    sel.innerHTML += `<option value="${u.id}">${u.name}</option>`;
    list.innerHTML += `<div>${u.name}</div>`;
  });
}

/* ---------------- AVAILABILITY ---------------- */
async function addAvailability() {
  const user_id = document.getElementById("userSelect").value;
  const date = document.getElementById("availDate").value;
  const start_time = document.getElementById("start").value;
  const end_time = document.getElementById("end").value;

  if (!user_id || !date || !start_time || !end_time) {
    console.log("Missing fields");
    return;
  }

  await fetch("/availability", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, date, start_time, end_time })
  });

  loadAvailability();
}

function renderAvailability() {
  const box = document.getElementById("availList");
  box.innerHTML = "";

  availability.forEach(a => {
    box.innerHTML += `<div>User ${a.user_id}: ${a.date} (${a.start_time}-${a.end_time})</div>`;
  });
}

/* ---------------- EVENTS ---------------- */
async function addEvent() {
  const title = document.getElementById("eventTitle").value;
  const date = document.getElementById("eventDate").value;
  const start_time = "00:00";
  const end_time = "23:59";

  await fetch("/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, date, start_time, end_time })
  });

  loadEvents();
}

function renderEvents() {
  const box = document.getElementById("eventList");
  box.innerHTML = "";

  events.forEach(e => {
    box.innerHTML += `<div><b>${e.title}</b> ${e.date}</div>`;
  });
}

/* ---------------- CALENDAR ---------------- */
function renderCalendar() {
  const cal = document.getElementById("calendar");
  cal.innerHTML = "";

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < first; i++) {
    cal.appendChild(document.createElement("div"));
  }

  for (let d = 1; d <= days; d++) {
    const div = document.createElement("div");
    div.className = "day";

    const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    div.innerHTML = d;
    div.onclick = () => showDay(date);

    cal.appendChild(div);
  }
}

/* ---------------- DAY INFO ---------------- */
function showDay(date) {
  const box = document.getElementById("dayInfo");
  box.innerHTML = `<h3>${date}</h3>`;

  events.filter(e => e.date === date).forEach(e => {
    box.innerHTML += `<div>📌 ${e.title}</div>`;
  });

  const avail = availability.filter(a => a.date === date);
  if (avail.length) {
    box.innerHTML += `<hr><b>Availability:</b>`;
    avail.forEach(a => {
      box.innerHTML += `<div>User ${a.user_id}: ${a.start_time}-${a.end_time}</div>`;
    });
  }
}

/* ---------------- DELETE ---------------- */
async function deleteEvent() {
  const title = document.getElementById("delEvent").value;

  await fetch("/events", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title })
  });

  loadEvents();
}

async function deleteUser() {
  const name = document.getElementById("delUser").value;

  await fetch("/users", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name })
  });

  loadUsers();
  loadAvailability();
}

async function deleteAvailability() {
  const date = document.getElementById("delDate").value;
  const user_id = document.getElementById("delUser2").value;

  await fetch("/availability", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, date })
  });

  loadAvailability();
}

/* ---------------- INIT ---------------- */
loadUsers();
loadAvailability();
loadEvents();
renderCalendar();

