import { auth, db, storage } from './firebase.js';
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { setDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

async function setupAdmin() {
  try {
    const adminEmail = "bossrono1508@gmail.com";   // <-- Replace with your admin email
    const adminPassword = "1508rono01"; // <-- Replace with strong password
    const adminName = "JOHN CHUMO";
    const adminReferral = "ADMIN01";
    const adminPhotoFile = null; // Optional: replace with a File object if you want to upload

    // 1️⃣ Create Admin in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
    const adminUID = userCredential.user.uid;

    // 2️⃣ Upload profile photo if provided
    let photoURL = "profile.jpeg"; // Default avatar
    if(adminPhotoFile){
      const storageRef = ref(storage, `profilePhotos/${adminUID}`);
      await uploadBytes(storageRef, adminPhotoFile);
      photoURL = await getDownloadURL(storageRef);
    }

    // 3️⃣ Add Admin in Firestore users collection
    await setDoc(doc(db,"users",adminUID), {
      name: adminName,
      email: adminEmail,
      role: "admin",
      verified: true,        // ✅ Meta-style blue tick
      referralCode: adminReferral,
      balance: 0,
      photoURL,
      createdAt: Date.now()
    });

    // 4️⃣ Optional: mark admin as online
    await setDoc(doc(db,"onlineUsers",adminUID), {
      name: adminName,
      verified: true,
      online: true,
      photoURL,
      lastActive: Date.now()
    });

    alert("Admin setup complete! UID: " + adminUID);
  } catch(err) {
    console.error("Error setting up admin:", err);
    alert("Error: " + err.message);
  }
}

// Run the setup
setupAdmin();