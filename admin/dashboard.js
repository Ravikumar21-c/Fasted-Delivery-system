///add deliveryboy
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
    setDoc,
    doc,
    collection,
    getDocs,
    updateDoc,
    query,
    where
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { auth, db } from "../firebase.js";


window.createDeliveryBoy = async function () {
    const name = dbName.value;
    const email = dbEmail.value;
    const password = dbPassword.value;
    const region = dbRegion.value;

    if (!name || !email || !password || !region) {
        alert("Fill all fields");
        return;
    }

    const adminEmail = localStorage.getItem("adminEmail");
    const adminPassword = localStorage.getItem("adminPassword");

    try {
        // Create delivery boy auth account
        const cred = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        // Save delivery boy profile
        await setDoc(doc(db, "deliveryBoys", cred.user.uid), {
            name,
            email,
            region,
            totalDeliveries: 0,
            createdAt: new Date()
        });

        alert("Delivery Boy Created Successfully");

        // Re-login admin
        await signInWithEmailAndPassword(
            auth,
            adminEmail,
            adminPassword
        );

        loadDeliveryBoys();
    } catch (err) {
        alert(err.message);
    }
};

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

document.getElementById("region").innerText =
    localStorage.getItem("adminRegion");

// 🔐 Protect admin page
onAuthStateChanged(auth, user => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }
    loadDeliveryBoys();
    loadDeliveries();
});



// Load deliveries
async function loadDeliveries() {
    const tbody = document.getElementById("deliveries");
    tbody.innerHTML = "";

    const snap = await getDocs(collection(db, "deliveries"));

    snap.forEach(docSnap => {
        const d = docSnap.data();
        const tr = document.createElement("tr");

        tr.innerHTML = `
      <td>${d.uid}</td>
      <td>${d.orderId}</td>
      <td>₹${d.amount}</td>
      <td>${d.paymentType}</td>
      <td>
        ${d.paymentType === "online"
                ? `<a href="${d.receiptUrl}" target="_blank">View</a>`
                : "Cash"}
      </td>
      <td>${d.status}</td>
      <td>
        ${d.status === "pending"
                ? `<button onclick="approve('${docSnap.id}')">Approve</button>`
                : "✔"}
      </td>
    `;

        tbody.appendChild(tr);
    });
}

// Approve payment
window.approve = async function (id) {
    await updateDoc(doc(db, "deliveries", id), {
        status: "approved"
    });
    loadDeliveries();
};


///downlode excel sheet
window.downloadExcel = function () {
    let csv = "DeliveryBoy,OrderID,Amount,Payment,Status\n";

    document.querySelectorAll("#deliveries tr").forEach(row => {
        const cols = row.querySelectorAll("td");
        if (cols.length) {
            csv += `${cols[0].innerText},${cols[1].innerText},${cols[2].innerText},${cols[3].innerText},${cols[5].innerText}\n`;
        }
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "delivery-report.csv";
    a.click();
};







//////////////////////////////////////deliveryboys/cards'''''''''''''

async function loadDeliveryBoys() {
    const grid = document.getElementById("deliveryBoyGrid");
    grid.innerHTML = "";

    const boysSnap = await getDocs(collection(db, "deliveryBoys"));

    for (const boyDoc of boysSnap.docs) {
        const d = boyDoc.data();
        const uid = boyDoc.id;

        // 🔢 COUNT DELIVERIES
        const deliveriesQuery = query(
            collection(db, "deliveries"),
            where("uid", "==", uid)
        );
        const deliveriesSnap = await getDocs(deliveriesQuery);

        const total = deliveriesSnap.size;

        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
      <img src="${d.profilePic || 'default-avatar.png'}" />
      <h3>${d.name || "Delivery Boy"}</h3>
      <small>${d.email}</small>
      <p>Region: ${d.region || "-"}</p>

      <div class="stats">
        <div>
          <b>${total}</b>
          <small>Total Deliveries</small>
        </div>
      </div>

      <button onclick="viewDeliveries('${uid}')">
        View Deliveries
      </button>
       `;

        grid.appendChild(card);
    }
}





////////


window.viewDeliveries = async function (uid) {
    const list = document.getElementById("deliveryList");
    list.innerHTML = "";

    document.getElementById("deliveryModal").style.display = "flex";

    const q = query(
        collection(db, "deliveries"),
        where("uid", "==", uid)
    );

    const snap = await getDocs(q);

    if (snap.empty) {
        list.innerHTML = "<li>No deliveries found</li>";
        return;
    }

    snap.forEach(docSnap => {
        const d = docSnap.data();

        const li = document.createElement("li");

        li.innerHTML = `
      <b>Order:</b> ${d.orderId}<br>
      <b>Amount:</b> ₹${d.amount}<br>
      <b>Payment:</b> ${d.paymentType}<br>
      <b>Status:</b> ${d.status}<br>

      ${d.paymentType === "online"
                ? `<img src="${d.receiptUrl}" />`
                : "<small>Cash Payment</small>"
            }
    `;

        list.appendChild(li);
    });
};

window.closeModal = function () {
    document.getElementById("deliveryModal").style.display = "none";
};






















////for staling css

window.goHome = function() {
    window.location.href = "../index.html"; // your home page
};

window.logout = function() {
    auth.signOut().then(() => {
        window.location.href = "login.html";
    });
};
////deliveryboycreate.\/inside/therrline
window.toggleMenu = function() {
    alert("Menu coming soon"); // later sidebar
};
