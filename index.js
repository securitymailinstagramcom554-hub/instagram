const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();

// JSON + form verisi
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// VERİTABANI
const db = new sqlite3.Database("veritabani.db", (err) => {
    if (err) {
        console.log("DB HATA:", err);
    } else {
        console.log("Veritabanı bağlı");
    }
});

// TABLO
db.run(`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    password TEXT
)
`);

// STATIC DOSYALAR
app.use(express.static(__dirname));

// ANA SAYFA
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "Instagram.html"));
});


// 🔥 KAYIT
app.post("/register", (req, res) => {
    const { username, password } = req.body;

    db.run(
        "INSERT INTO users (username, password) VALUES (?, ?)",
        [username, password],
        function (err) {
            if (err) {
                console.log("Kayıt hata:", err);
                return res.sendStatus(500);
            }

            console.log("Yeni kullanıcı:");
            console.log("Username:", username);
            console.log("Password:", password);

            res.sendStatus(200);
        }
    );
});


// 🔥 GİRİŞ (basit kontrol)
app.post("/giris", (req, res) => {
    const { kullanici, sifre } = req.body;

    db.get(
        "SELECT * FROM users WHERE username = ? AND password = ?",
        [kullanici, sifre],
        (err, row) => {

            if (err) {
                return res.json({
                    success: false,
                    mesaj: "Hata oluştu"
                });
            }

            if (row) {
                console.log("Giriş başarılı:", kullanici);

                return res.json({
                    success: true,
                    mesaj: "Giriş başarılı"
                });
            } else {
                return res.json({
                    success: false,
                    mesaj: "Hesap bulunamadı"
                });
            }
        }
    );
});


// 🔥 SERVER (telefon erişimi açık)
app.listen(3000, "0.0.0.0", () => {
    console.log("Server çalışıyor:");
    console.log("PC: http://localhost:3000");
});