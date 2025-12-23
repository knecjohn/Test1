import { auth, db } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { collection, getDocs, doc, addDoc, onSnapshot, query, orderBy, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export const initChat = (groupSelect, chatContainer, msgInput, sendBtn, adminInputDiv) => {
  let currentGroupId = null;

  onAuthStateChanged(auth, async user => {
    if(!user) return window.location="index.html";

    const userDocSnap = await getDoc(doc(db,"users",user.uid));
    const userData = userDocSnap.data();
    const isAdmin = userData.role === "admin";
    const isVerified = userData.verified;

    if(!isAdmin) adminInputDiv.classList.add("disabled");

    const groupsSnap = await getDocs(collection(db,"groups"));
    groupsSnap.forEach(docSnap=>{
      const data = docSnap.data();
      if(data.type==="vip" && !isVerified) return;
      const option = document.createElement("option");
      option.value = docSnap.id;
      option.textContent = data.name + " [" + data.type.toUpperCase() + "]";
      groupSelect.appendChild(option);
    });

    if(groupSelect.options.length>0){
      currentGroupId = groupSelect.value;
      loadMessages(currentGroupId, chatContainer);
    }
  });

  groupSelect.addEventListener("change",()=>{
    currentGroupId = groupSelect.value;
    loadMessages(currentGroupId, chatContainer);
  });

  sendBtn.addEventListener("click", async()=>{
    const user = auth.currentUser;
    const userDocSnap = await getDoc(doc(db,"users",user.uid));
    if(userDocSnap.data().role!=="admin") return alert("Only admin can send messages");
    const msg = msgInput.value.trim();
    if(!msg) return;
    await addDoc(collection(db,"groups",currentGroupId,"messages"),{
      sender:"admin", text:msg, timestamp:Date.now()
    });
    msgInput.value="";
  });
};

async function loadMessages(groupId, chatContainer){
  chatContainer.innerHTML="";
  const messagesRef = collection(db,"groups",groupId,"messages");
  const q = query(messagesRef, orderBy("timestamp","asc"));

  onSnapshot(q,snapshot=>{
    chatContainer.innerHTML="";
    snapshot.forEach(async docSnap=>{
      const msg = docSnap.data();
      const div = document.createElement("div");
      div.classList.add("message");
      div.classList.add(msg.sender==="admin"?"admin-msg":"user-msg");

      if(msg.sender==="admin"){
        div.textContent = msg.text + " ";
        const tick = document.createElement('span');
        tick.classList.add('blue-tick');
        div.appendChild(tick);
      }else{
        const senderDoc = await getDoc(doc(db,"users",msg.sender));
        const senderData = senderDoc.data();
        const img = document.createElement('img');
        img.src = senderData.photoURL || 'default-avatar.png';
        img.style.width="25px"; img.style.height="25px"; img.style.borderRadius="50%"; img.style.objectFit="cover"; img.style.marginRight="5px";
        div.prepend(img);

        div.textContent += msg.text;
        if(senderData.verified){
          const tick = document.createElement('span');
          tick.classList.add('blue-tick');
          div.appendChild(tick);
        }
      }

      chatContainer.appendChild(div);
      chatContainer.scrollTop = chatContainer.scrollHeight;
    });
  });
}