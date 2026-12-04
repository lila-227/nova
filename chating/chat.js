const express = require('express');
const path = require('path');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

// يقدّم فولدر web كله (مش chating بس) عشان ../css/style.css تشتغل
app.use(express.static(path.join(__dirname, '..')));

let users = {};

io.on("connection", socket => {

    // join
    socket.on('join', username => {
        users[socket.id] = username;
        socket.broadcast.emit("message", {
            user: "system",
            text: `${username} انضم إلى الشات`
        });
    });

    socket.on('chatMessage', msg => {
        const user = users[socket.id];

        io.emit('message', {
            user: user,
            text: msg
        });
    });

    socket.on('disconnect', () => {
        const user = users[socket.id];

        if (user) {
            socket.broadcast.emit('message', {
                user: "system",
                text: `${user} خرج من الشات`
            });
            delete users[socket.id];
        }
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));