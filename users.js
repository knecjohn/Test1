import { auth, db, storage } from './firebase.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc, setDoc, updateDoc, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

export const initUserDashboard = (elements)=>{
  const { userNameEl, referralCodeEl, totalEarnedEl, bonusBalanceEl, withdrawAmountEl, withdrawPhoneEl, withdrawBtnEl, vipBtnEl, logoutBtnEl, onlineUsersDiv } = elements;

  onAuthStateChanged(auth,async user=>{
    if(!user) return window.location="index.html";
    const userRef = doc(db,"users",user.uid);
    const userSnap = await getDoc(userRef);
    if(userSnap.exists()){
      const data = userSnap.data();

      // Display Name + Blue Tick
      userNameEl.innerHTML = `${data.name}`;
      if(data.verified){
        const tick = document.createElement('span');
        tick.classList.add('blue-tick');
        userNameEl.appendChild(tick);
      }

      referralCodeEl.textContent = data.referralCode;
      totalEarnedEl.textContent = data.balance;
      bonusBalanceEl.textContent = data.balance;

      // Display Profile Photo
      if(data.photoURL){
        const img = document.createElement("img");
        img.src = data.photoURL;
        img.style.width="80px"; img.style.height="80px"; img.style.borderRadius="50%"; img.style.objectFit="cover";
        userNameEl.parentNode.insertBefore(img,userNameEl);
      }

      // Mark online
      await setDoc(doc(db,"onlineUsers",user.uid),{name:data.name, verified:data.verified, online:true, photoURL:data.photoURL||"default-avatar.png", lastActive:Date.now()});

      // Show online users
      const q = collection(db,"onlineUsers");
      onSnapshot(q,snapshot=>{
        onlineUsersDiv.innerHTML="";
        snapshot.forEach(docSnap=>{
          const d = docSnap.data();
          onlineUsersDiv.innerHTML += `
          <div style="display:flex;align-items:center;margin-bottom:5px;">
            <img src="${d.photoURL}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;margin-right:8px;">
            <span>${d.name}</span>
            ${d.verified ? '<span class="blue-tick"></span>':''}
            <span class="online-dot" style="background:${d.online?'green':'red'};"></span>
          </div>`;
        });
      });
    }
  });

  // Withdraw
  withdrawBtnEl.addEventListener('click', async()=>{
    const amt = parseInt(withdrawAmountEl.value);
    const phone = withdrawPhoneEl.value;
    const user = auth.currentUser;
    const userSnap = await getDoc(doc(db,"users",user.uid));
    const balance = userSnap.data().balance;
    if(!amt || amt<500 || amt>5000) return alert("Amount must be 500-5000");
    if(!phone) return alert("Enter phone number");
    await setDoc(doc(db,"withdrawals",user.uid+"_"+Date.now()),{
      userId:user.uid, amount:amt, phone, status:"pending", requestedAt:Date.now()
    });
    alert("Withdrawal request sent to admin");
  });

  // VIP request
  vipBtnEl.addEventListener('click', async()=>{
    const user = auth.currentUser;
    const userDoc = await getDoc(doc(db,"users",user.uid));
    if(userDoc.data().verified) return alert("Already verified");
    await setDoc(doc(db,"vipRequests",user.uid),{
      userId:user.uid, status:"pending", requestedAt:Date.now()
    });
    alert("VIP request sent. Pay Ksh 300 to admin.");
  });

  // Logout
  logoutBtnEl.addEventListener('click', async()=>{
    const user = auth.currentUser;
    await updateDoc(doc(db,"onlineUsers",user.uid),{online:false,lastActive:Date.now()});
    signOut(auth).then(()=>window.location="index.html");
  });
};