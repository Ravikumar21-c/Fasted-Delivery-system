import { auth, db, storage } from "../firebase.js";

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";


import {
    collection, addDoc, query, where, getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { limit } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";



import { ref, uploadBytes, getDownloadURL } from
    "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const img = document.getElementById("profileImg");
const uploadInput = document.getElementById("profileUpload");
const emailEl = document.getElementById("email");

/* ---------- CLICK IMAGE → OPEN FILE ---------- */
img.addEventListener("click", () => {
    uploadInput.click();
});

/* ---------- FILE SELECTED ---------- */
uploadInput.addEventListener("change", async () => {

    const file = uploadInput.files[0];
    if (!file) return;

    const user = auth.currentUser;
    if (!user) return;

    try {
        // Upload to storage
        const storageRef = ref(storage, `profilePics/${user.uid}`);
        await uploadBytes(storageRef, file);

        // Get URL
        const url = await getDownloadURL(storageRef);

        // Save URL in Firestore
        await setDoc(
            doc(db, "deliveryBoys", user.uid),
            {
                email: user.email,
                photoURL: url
            },
            { merge: true }
        );

        // Update UI instantly
        img.src = url;
        alert("Profile picture updated successfully");

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});




// 🔐 Protect page
onAuthStateChanged(auth, user => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }
    loadProfile(user);
    loadDeliveries(user.uid);
});


////tourging    
document.getElementById("paymentType").addEventListener("change", e => {
    const receiptBox = document.getElementById("receiptBox");
    receiptBox.style.display =
        e.target.value === "online" ? "block" : "none";
});




// Profile info
async function loadProfile(user) {
    emailEl.innerText = user.email;
}

// Payment type toggle
// (Handled above using #receiptBox)

// Upload to Cloudinary
async function uploadImage(file) {
    const form = new FormData();
    form.append("file", file);
    form.append("upload_preset", "delivery-sys");

    const res = await fetch(
        "https://api.cloudinary.com/v1_1/dngrvfmcp/image/upload",
        { method: "POST", body: form }
    );
    const data = await res.json();
    return data.secure_url;
}

// Submit delivery
window.submitDelivery = async function () {
    const orderId = document.getElementById("orderId").value.trim();
    const amount = document.getElementById("amount").value;
    const paymentType = document.getElementById("paymentType").value;
    const receiptFile = document.getElementById("receipt").files[0];
    const msg = document.getElementById("msg");
    ////////////////////////////////////////////////////////////////////////////////////////////////////
    msg.innerText = "";

    if (!orderId || !amount || !paymentType) {
        msg.innerText = "All fields required";
        return;
    }
    //////////////////////////////////////////////////////////////////////////////////////////////////////
    const uid = auth.currentUser.uid;

    // 🔒 DUPLICATE ORDER CHECK
    const duplicateQuery = query(
        collection(db, "deliveries"),
        where("uid", "==", uid),
        where("orderId", "==", orderId),
        limit(1)
    );

    const dupSnap = await getDocs(duplicateQuery);
    if (!dupSnap.empty) {
        msg.innerText = "You already submitted this order";
        return;
    }







    let receiptUrl = "";

    if (paymentType === "online") {
        if (!receiptFile) {
            msg.innerText = "Upload payment receipt";
            return;
        }
        receiptUrl = await uploadImage(receiptFile);
    }

    await addDoc(collection(db, "deliveries"), {
        uid: auth.currentUser.uid,
        orderId,
        amount,
        paymentType,
        receiptUrl,
        status: "pending",
        createdAt: new Date()
    });

    msg.innerText = "Delivery submitted";
    loadDeliveries(auth.currentUser.uid);
};

// Load deliveries
async function loadDeliveries(uid) {
    const list = document.getElementById("deliveries");
    list.innerHTML = "";

    const q = query(
        collection(db, "deliveries"),
        where("uid", "==", uid)
    );

    const snap = await getDocs(q);

    let total = 0, pending = 0;

    snap.forEach(doc => {
        const d = doc.data();
        total++;
        if (d.status === "pending") pending++;

        const li = document.createElement("li");
        li.innerText =
            `${d.orderId} | ₹${d.amount} | ${d.paymentType} | ${d.status}`;
        
        // Highlight pending deliveries
        if (d.status === "pending") {
            li.style.backgroundColor = "#fff3cd";
            li.style.padding = "8px";
            li.style.borderLeft = "4px solid #ff9800";
            li.style.fontWeight = "bold";
        } else if (d.status === "approved") {
            li.style.backgroundColor = "#d4edda";
            li.style.padding = "8px";
            li.style.borderLeft = "4px solid #28a745";
        } else if (d.status === "rejected") {
            li.style.backgroundColor = "#f8d7da";
            li.style.padding = "8px";
            li.style.borderLeft = "4px solid #dc3545";
        }
        
        list.appendChild(li);
    });

    document.getElementById("total").innerText = total;
    document.getElementById("pending").innerText = pending;
}





///////////////////////////////////////////////////////
/// LOGOUT
import { signOut } from
    "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

document.getElementById("logoutBtn").onclick = async () => {
    await signOut(auth);
    location.href = "login.html";
};



////pup-up
const popup = document.getElementById("popup");

function showPopup() {
    popup.style.display = "flex";
}

function closePopup() {
    popup.style.display = "none";
}

