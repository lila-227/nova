const socket = io();
const chatBox = document.querySelector('.chat-messages');
const input = document.querySelector(".chat-input input");
const sendButton = document.querySelector(".send-btn");
const logoutBtn = document.querySelector(".logout-btn");


const username = sessionStorage.getItem("username") || "مجهول"
socket.emit('join',username);


function appendMessage(data){
    const msg = document.createElement("div");
    msg.classList.add("message");

    if (data.user === "system") {
        msg.classList.add("system");
        msg.innerText = data.text;
    } else if (data.user === username) {
        msg.classList.add('me');
        msg.innerText = data.text;
    } else {
        msg.classList.add('other');
        msg.innerText = data.text;
    }

    chatBox.appendChild(msg);
}


socket.on('message', (data) =>{
    appendMessage(data);
});


sendButton.addEventListener('click', () => {
    const message = input.value;
    if (message.trim()){
    socket.emit('chatMessage', message);
    input.value = "";
   }
})

logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('username');
    window.location.href = "/";
});