const express = require('express');
const cors = require('cors');
const path = require('path');
const userRoutes = require('./src/routes/userRoutes');

const app = express();

// Cấu hình Middleware cơ bản
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Chỉ định thư mục public chứa file Frontend (index.html, style.css)
app.use(express.static(path.join(__dirname, 'public')));

// Gắn tiền tố định tuyến API
app.use('/', userRoutes);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang khởi chạy mượt mà tại: http://localhost:${PORT}`);
});