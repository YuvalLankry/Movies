// שמירת משתמשים
const USERS_KEY = "registeredUsers";
const SESSION_KEY = "currentUser";

// קבלת משתמשים מ-localStorage
function getUsers(){
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

// שמירת משתמשים ל-localStorage
function saveUsers(users){
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Register
document.getElementById("registerForm").addEventListener("submit", e=>{
  e.preventDefault();
  const email = regEmail.value.trim();
  const username = regUsername.value.trim();
  const password = regPassword.value;

  let users = getUsers();
  if(users.find(u=>u.email===email && u.username===username)){
    registerMsg.textContent = "❌ משתמש כבר רשום!";
    return;
  }

  users.push({email, username, password});
  saveUsers(users);
  registerMsg.textContent = "✅ נרשמת בהצלחה!";
  registerForm.reset();
});

// Login
document.getElementById("loginForm").addEventListener("submit", e=>{
  e.preventDefault();
  const email = logEmail.value.trim();
  const username = logUsername.value.trim();
  const password = logPassword.value;

  const users = getUsers();
  const user = users.find(u=>u.email===email && u.username===username && u.password===password);

  if(!user){
    loginMsg.textContent = "❌ פרטי התחברות שגויים!";
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  loginMsg.textContent = "✅ התחברת בהצלחה! מועבר לעמוד...";
  setTimeout(()=> location.href="index.html", 800);
});

// Logout (לתמיכה אם הכפתור ילחץ בתוך אותו עמוד)
function logout(){
  localStorage.removeItem(SESSION_KEY);
  location.href="auth.html";
}
