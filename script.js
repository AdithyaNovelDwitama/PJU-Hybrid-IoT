
/*
=====================================
 KONFIGURASI ESP32
=====================================
*/

// GANTI DENGAN IP ESP32 DARI SERIAL MONITOR

const ESP32_IP = "192.168.1.105";


// ===================================
// UPDATE STATUS KONEKSI
// ===================================

function setConnection(connected) {

    const connection =
        document.getElementById("connection");

    if (connected) {

        connection.textContent = "● SYSTEM ONLINE";
        connection.className = "status online";

    } else {

        connection.textContent = "● DISCONNECTED";
        connection.className = "status offline";

    }

}


// ===================================
// UPDATE TAMPILAN LED
// ===================================

function updateLED(state) {

    const status =
        document.getElementById("led-status");

    const icon =
        document.getElementById("led-icon");

    if (state === "ON") {

        status.textContent = "MENYALA";
        status.className = "lamp-on";

        icon.classList.add("active");

    } else {

        status.textContent = "MATI";
        status.className = "lamp-off";

        icon.classList.remove("active");

    }

}


// ===================================
// KONTROL LED ESP32
// ===================================

async function ledControl(command) {

    const message =
        document.getElementById("control-message");

    const btnOn =
        document.getElementById("btn-on");

    const btnOff =
        document.getElementById("btn-off");

    // Mencegah klik berulang
    btnOn.disabled = true;
    btnOff.disabled = true;

    message.textContent =
        "Mengirim perintah ke ESP32...";

    try {

        const response = await fetch(
            `http://${ESP32_IP}/${command}`,
            {
                method: "GET",
                cache: "no-store"
            }
        );

        if (!response.ok) {

            throw new Error("ESP32 tidak merespons");

        }

        const data = await response.json();

        updateLED(data.led);

        setConnection(true);

        message.textContent =
            data.led === "ON"
            ? "LED ESP32 berhasil dinyalakan!"
            : "LED ESP32 berhasil dimatikan!";

        document.getElementById("update").textContent =
            "Update terakhir: " +
            new Date().toLocaleTimeString();

    }

    catch (error) {

        setConnection(false);

        message.textContent =
            "Gagal terhubung ke ESP32!";

        console.error(error);

    }

    finally {

        btnOn.disabled = false;
        btnOff.disabled = false;

    }

}


// ===================================
// CEK STATUS LED
// ===================================

async function checkLED() {

    try {

        const response = await fetch(
            `http://${ESP32_IP}/status`,
            {
                method: "GET",
                cache: "no-store"
            }
        );

        if (!response.ok) {

            throw new Error("Koneksi gagal");

        }

        const data = await response.json();

        updateLED(data.led);

        setConnection(true);

        document.getElementById("update").textContent =
            "Update terakhir: " +
            new Date().toLocaleTimeString();

    }

    catch (error) {

        setConnection(false);

    }

}


// ===================================
// MONITORING OTOMATIS
// ===================================

// Cek status setiap 2 detik

checkLED();

setInterval(checkLED, 2000);
