
// =====================================
// KONFIGURASI MQTT
// =====================================

const MQTT_URL = "wss://broker.emqx.io:8084/mqtt";

const TOPIC_COMMAND = "pju/test-7f3a91/led/cmd";
const TOPIC_STATUS = "pju/test-7f3a91/led/status";

let mqttClient = null;


// =====================================
// TAMPILAN KONEKSI
// =====================================

function setConnection(connected) {

    const connection =
        document.getElementById("connection");

    if (connected) {

        connection.textContent = "● MQTT ONLINE";
        connection.className = "status online";

    } else {

        connection.textContent = "● DISCONNECTED";
        connection.className = "status offline";

    }

}


// =====================================
// UPDATE STATUS LED
// =====================================

function updateLED(state) {

    const status =
        document.getElementById("led-status");

    const icon =
        document.getElementById("led-icon");

    if (state === "ON") {

        status.textContent = "MENYALA";
        status.className = "lamp-on";

        icon.classList.add("active");

    } else if (state === "OFF") {

        status.textContent = "MATI";
        status.className = "lamp-off";

        icon.classList.remove("active");

    }

}


// =====================================
// KONEKSI MQTT
// =====================================

function connectMQTT() {

    if (typeof mqtt === "undefined") {

        document.getElementById("control-message")
            .textContent = "Library MQTT belum dimuat.";

        return;

    }

    const clientId =
        "PJU-WEB-" +
        Math.random().toString(16).slice(2, 10);

    mqttClient = mqtt.connect(MQTT_URL, {

        clientId: clientId,

        clean: true,

        connectTimeout: 10000,

        reconnectPeriod: 3000,

        keepalive: 60

    });


    // KETIKA BERHASIL TERHUBUNG

    mqttClient.on("connect", function () {

        console.log("MQTT Terhubung!");

        setConnection(true);

        document.getElementById("control-message")
            .textContent = "Terhubung ke MQTT Broker.";

        mqttClient.subscribe(TOPIC_STATUS);

    });


    // MENERIMA STATUS LED DARI ESP32

    mqttClient.on("message", function (topic, message) {

        if (topic === TOPIC_STATUS) {

            const state = message.toString();

            updateLED(state);

            document.getElementById("update")
                .textContent =
                "Status terakhir: " +
                new Date().toLocaleTimeString();

        }

    });


    // KETIKA TERPUTUS

    mqttClient.on("offline", function () {

        setConnection(false);

        document.getElementById("control-message")
            .textContent = "MQTT terputus.";

    });


    mqttClient.on("error", function (error) {

        console.error("MQTT Error:", error);

    });

}


// =====================================
// TOMBOL ON / OFF
// =====================================

function ledControl(command) {

    if (!mqttClient || !mqttClient.connected) {

        document.getElementById("control-message")
            .textContent = "MQTT belum terhubung!";

        return;

    }

    const message = command.toUpperCase();

    mqttClient.publish(
        TOPIC_COMMAND,
        message,
        { qos: 0, retain: false }
    );

    document.getElementById("control-message")
        .textContent =
        "Mengirim perintah " + message + " ke ESP32...";

}


// =====================================
// JALANKAN SISTEM
// =====================================

connectMQTT();
