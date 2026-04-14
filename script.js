const storageKeys = {
  user: "fitfuel_user",
  session: "fitfuel_session",
  goal: "fitfuel_goal",
  bmi: "fitfuel_bmi",
  theme: "fitfuel_theme",
  plan: "fitfuel_plan"
};

const goalLabels = {
  lose: "Lose Weight",
  maintain: "Maintain Fitness",
  gain: "Gain Muscle"
};

function getStoredJson(key) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}

function setMessage(id, message, isError = false) {
  const element = document.getElementById(id);
  if (!element) {
    return;
  }

  element.textContent = message;
  element.style.background = isError ? "rgba(179, 62, 35, 0.16)" : "";
}

function signup(event) {
  event.preventDefault();

  const user = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim().toLowerCase(),
    password: document.getElementById("password").value
  };

  localStorage.setItem(storageKeys.user, JSON.stringify(user));
  localStorage.setItem(storageKeys.session, JSON.stringify({ name: user.name, email: user.email }));
  window.location.href = "dashboard.html";
}

function login(event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const user = getStoredJson(storageKeys.user);

  if (!user) {
    setMessage("authMessage", "Create an account first. No saved user was found in this browser.", true);
    return;
  }

  if (user.email === email && user.password === password) {
    localStorage.setItem(storageKeys.session, JSON.stringify({ name: user.name, email: user.email }));
    window.location.href = "dashboard.html";
    return;
  }

  setMessage("authMessage", "That email and password combination does not match the saved account.", true);
}

function logout() {
  localStorage.removeItem(storageKeys.session);
  window.location.href = "login.html";
}

function calculateBMI() {
  const heightCm = Number(document.getElementById("height").value);
  const weightKg = Number(document.getElementById("weight").value);

  if (!heightCm || !weightKg) {
    setMessage("result", "Please enter both height and weight.", true);
    return;
  }

  const bmi = (weightKg / ((heightCm / 100) ** 2)).toFixed(1);
  const category =
    bmi < 18.5 ? "Underweight" :
    bmi < 25 ? "Healthy range" :
    bmi < 30 ? "Overweight" :
    "Obese range";

  localStorage.setItem(storageKeys.bmi, bmi);
  setMessage("result", `BMI: ${bmi} (${category})`);
  hydrateDashboard();
}

function saveGoal() {
  const goal = document.getElementById("goal").value;
  localStorage.setItem(storageKeys.goal, goal);
  setMessage("goalMessage", `Saved goal: ${goalLabels[goal]}.`);
  hydrateDashboard();
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");
  const currentTheme = document.body.classList.contains("dark") ? "dark" : "light";
  localStorage.setItem(storageKeys.theme, currentTheme);
}

function subscribeToPlan(planName) {
  localStorage.setItem(storageKeys.plan, planName);

  const message = `Selected plan: ${planName}.`;
  setMessage("subscribeMessage", message);

  const session = getStoredJson(storageKeys.session);
  window.location.href = session ? "dashboard.html" : "signup.html";
}

function enforceRouteProtection(page) {
  const session = getStoredJson(storageKeys.session);
  const protectedPages = ["dashboard"];

  if (protectedPages.includes(page) && !session) {
    window.location.href = "login.html";
    return;
  }

  if ((page === "login" || page === "signup") && session) {
    window.location.href = "dashboard.html";
  }
}

function hydrateTheme() {
  if (localStorage.getItem(storageKeys.theme) === "dark") {
    document.body.classList.add("dark");
  }
}

function hydrateDashboard() {
  const session = getStoredJson(storageKeys.session);
  const goal = localStorage.getItem(storageKeys.goal);
  const bmi = localStorage.getItem(storageKeys.bmi);

  const heading = document.getElementById("welcomeHeading");
  if (heading && session?.name) {
    heading.textContent = `Welcome back, ${session.name}`;
  }

  const goalSummary = document.getElementById("goalSummary");
  if (goalSummary) {
    goalSummary.textContent = goal ? goalLabels[goal] : "Not set yet";
  }

  const goalSelect = document.getElementById("goal");
  if (goalSelect && goal) {
    goalSelect.value = goal;
  }

  const goalMessage = document.getElementById("goalMessage");
  if (goalMessage && goal) {
    goalMessage.textContent = `Current goal: ${goalLabels[goal]}.`;
  }

  const bmiSummary = document.getElementById("bmiSummary");
  if (bmiSummary) {
    bmiSummary.textContent = bmi ? bmi : "-";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;

  hydrateTheme();
  enforceRouteProtection(page);
  hydrateDashboard();

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleDarkMode);
  }
});
