import { auth, db } from "../firebase.js";

import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Button click
document.getElementById("loginBtn").addEventListener("click", loginAdmin);

async function loginAdmin() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (!email || !password) {
        alert("Enter email and password");
        return;
    }

    try {
        // Login
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const user = cred.user;

        // Check admin role
        const adminRef = doc(db, "admins", user.uid);
        const adminSnap = await getDoc(adminRef);

        if (!adminSnap.exists()) {
            alert("Access denied: Not an admin");
            return;
        }

        // Save admin session
        localStorage.setItem("adminEmail", email);
        localStorage.setItem("adminPassword", password);

        // Redirect
        window.location.href = "dashboard.html";

    } catch (err) {
        alert(err.message);
    }
}

////password eye
const password = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", () => {
    if (password.type === "password") {
        password.type = "text";
        togglePassword.textContent = "🔐";
    } else {
        password.type = "password";
        togglePassword.textContent = "👀";
    }
});

const backBtn = document.getElementById("backBtn");

backBtn.addEventListener("click", () => {
    window.location.href = "../index.html";
});



