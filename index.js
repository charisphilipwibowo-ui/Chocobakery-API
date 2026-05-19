const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'chocobakery'
});

db.connect((err) => {
    if (err) {
        console.error('Koneksi database GAGAL:', err);
        return;
    }
    console.log('Sukses terhubung ke database MySQL (chocobakery)!');
});

// ==========================================
// FITUR PELANGGAN (KATALOG, DETAIL, CHECKOUT)
// ==========================================

// Ambil Semua Produk (Katalog)
app.get('/pelanggan/katalog', (req, res) => {
    db.query("SELECT * FROM products WHERE stok > 0", (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json(result);
    });
});

// Proses Checkout (Simpan ke tabel orders)
app.post('/pelanggan/checkout', (req, res) => {
    const { user_id, total_harga, metode_pembayaran, items } = req.body;
    
    // 1. Masukkan data ke tabel orders
    const sqlOrder = "INSERT INTO orders (user_id, total_harga, metode_pembayaran) VALUES (?, ?, ?)";
    db.query(sqlOrder, [user_id, total_harga, metode_pembayaran], (err, result) => {
        if (err) return res.status(500).json(err);
        
        // 2. Potong stok untuk setiap item yang dibeli
        items.forEach(item => {
            db.query("UPDATE products SET stok = stok - ? WHERE id = ?", [item.jumlah, item.id]);
        });

        return res.json({ message: "Checkout Berhasil!", orderId: result.insertId });
    });
});

// ==========================================
// FITUR OWNER (CRUD PRODUK & LAPORAN)
// ==========================================

// READ: Ambil semua produk (termasuk yang stoknya 0)
app.get('/owner/products', (req, res) => {
    db.query("SELECT * FROM products ORDER BY id DESC", (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json(result);
    });
});

// CREATE: Tambah Produk Baru
app.post('/owner/products', (req, res) => {
    const { nama_produk, deskripsi, harga, stok, diskon } = req.body;
    const sql = "INSERT INTO products (nama_produk, deskripsi, harga, stok, diskon) VALUES (?, ?, ?, ?, ?)";
    db.query(sql, [nama_produk, deskripsi, harga, stok, diskon], (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json({ message: "Produk berhasil ditambahkan!" });
    });
});

// UPDATE: Edit Data Produk
app.put('/owner/products/:id', (req, res) => {
    const { id } = req.params;
    const { nama_produk, deskripsi, harga, stok, diskon } = req.body;
    const sql = "UPDATE products SET nama_produk=?, deskripsi=?, harga=?, stok=?, diskon=? WHERE id=?";
    db.query(sql, [nama_produk, deskripsi, harga, stok, diskon, id], (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json({ message: "Produk berhasil diperbarui!" });
    });
});

// DELETE: Hapus Produk
app.delete('/owner/products/:id', (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM products WHERE id = ?", [id], (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json({ message: "Produk berhasil dihapus!" });
    });
});

app.listen(5000, () => console.log("Server ChocoBakery aktif di port 5000"));