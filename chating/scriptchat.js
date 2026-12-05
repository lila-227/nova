import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
    getDatabase, ref, push, onChildAdded, query, limitToLast, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyAJntCb0CFVgC3DT8pEs-wAbMbzayKVJl8",
    authDomain: "nova-chat-c06a1.firebaseapp.com",
    databaseURL: "https://nova-chat-c06a1-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "nova-chat-c06a1",
    storageBucket: "nova-chat-c06a1.firebasestorage.app",
    messagingSenderId: "1075339072731",
    appId: "1:1075339072731:web:a7600907c7a25c6f7068fe"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const messagesRef = ref(db, "messages");

const chatBox = document.querySelector(".chat-messages");
const input = document.querySelector(".chat-input input");
const sendButton = document.querySelector(".send-btn");
const logoutBtn = document.querySelector(".logout-btn");


const username = sessionStorage.getItem("username") || "مجهول";

function sendToDb(user, text) {
    return push(messagesRef, { user, text, time: serverTimestamp() });
}

//رسالة انضم
if (!sessionStorage.getItem("joined")) {
    sendToDb("system", `${username} انضم إلى الشات`);
    sessionStorage.setItem("joined", "1");
}

function appendMessage(data) {
    const msg = document.createElement("div");
    msg.classList.add("message");

    if (data.user === "system") {
        msg.classList.add("system");
    } else if (data.user === username) {
        msg.classList.add("me");
    } else {
        msg.classList.add("other");
    }
    msg.innerText = data.text;

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// استقبال الرسايل
onChildAdded(
    query(messagesRef, limitToLast(50)),
    (snapshot) => {
        console.log("2) وصلت رسالة:", snapshot.val());
        appendMessage(snapshot.val());
    },
    (error) => {
        console.error("خطأ في الاستقبال:", error);
    }
);

function send() {
    const message = input.value;
    if (message.trim()) {
        sendToDb(username, message.trim())
            .then(() => console.log("3) الرسالة اتبعتت"))
            .catch((err) => console.error("فشل الإرسال:", err));
        input.value = "";
    }
}

sendButton.addEventListener("click", send);
input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") send();
});

logoutBtn.addEventListener("click", async () => {
    try {
        await sendToDb("system", `${username} خرج من الشات`);
    } catch (e) {
        console.error(e);
    }
    sessionStorage.removeItem("username");
    sessionStorage.removeItem("joined");
    window.location.href = "chating.html";
});