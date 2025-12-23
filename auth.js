import { auth, db, storage } from './firebase.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// REGISTER USER
export const registerUser = async (name,email,password,referralCode,file) => {
  try{
    if(!name || !email || !password) throw new Error("Fill all fields");
    const userCredential = await createUserWithEmailAndPassword(auth,email,password);
    const user = userCredential.user;
    const userReferral = referralCode || Math.random().toString(36).substring(2,8).toUpperCase();

    // Upload profile photo
    let photoURL = "default-avatar.png";
    if(file){
      const storageRef = ref(storage, `profilePhotos/${user.uid}`);
      await uploadBytes(storageRef,file);
      photoURL = await getDownloadURL(storageRef);
    }

    await setDoc(doc(db,"users",user.uid),{
      name, email, role:"user", verified:false, referralCode:userReferral,
      balance:0, referredBy:referralCode || null, createdAt:Date.now(),
      photoURL
    });

    // Referral bonus
    if(referralCode){
      const refDoc = await getDoc(doc(db,"users",referralCode));
      if(refDoc.exists()){
        await updateDoc(doc(db,"users",referralCode), { balance: (refDoc.data().balance||0)+10 });
      }
    }

    alert("Account created successfully!");
    window.location="index.html";
  }catch(err){ alert("Error: "+err.message);}
};

// LOGIN USER
export const loginUser = async (email,password)=>{
  try{
    if(!email || !password) throw new Error("Fill all fields");
    await signInWithEmailAndPassword(auth,email,password);
    window.location="dashboard.html";
  }catch(err){ alert("Error: "+err.message);}
};

// CHECK AUTH STATE
export const checkAuthState = (onLoggedIn,onLoggedOut)=>{
  onAuthStateChanged(auth,user=>{
    if(user) onLoggedIn(user);
    else onLoggedOut();
  });
};