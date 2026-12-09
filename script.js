
const MQTT_URL = "wss://broker.emqx.io:8084/mqtt";

const TOPIC_COMMAND = "pju/test-7f3a91/led/cmd";
const TOPIC_STATUS = "pju/test-7f3a91/led/status";

let mqttClient;

function setConnection(connected) {
    const el = document.getElementById("connection");

    el.textContent = connected
        ? "● MQTT ONLINE"
        : "● DISCONNECTED";

    el.className = connected
        ? "status online"
        : "status offline";
}

function updateLED(state) {
    const status = document.getElementById("led-status");
    const icon = document.getElementById("led-icon");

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

function connectMQTT() {
    if (typeof mqtt === "undefined") {
        document.getElementById("control-message").textContent =
            "Library MQTT gagal dimuat.";
        return;
    }

    mqttClient = mqtt.connect(MQTT_URL, {
        clientId: "PJU-WEB-" +
            Math.random().toString(16).slice(2, 10),
        clean: true,
        connectTimeout: 10000,
        reconnectPeriod: 3000
    });

    mqttClient.on("connect", () => {
        setConnection(true);

        document.getElementById("control-message").textContent =
            "MQTT berhasil terhubung.";

        mqttClient.subscribe(TOPIC_STATUS);
    });

    mqttClient.on("message", (topic, message) => {
        if (topic === TOPIC_STATUS) {
            updateLED(message.toString());
        }
    });

    mqttClient.on("close", () => {
        setConnection(false);
    });

    mqttClient.on("error", error => {
        console.error("MQTT:", error);
    });
}

function ledControl(command) {
    if (!mqttClient || !mqttClient.connected) {
        document.getElementById("control-message").textContent =
            "MQTT belum terhubung.";
        return;
    }

    mqttClient.publish(
        TOPIC_COMMAND,
        command.toUpperCase()
    );

    document.getElementById("control-message").textContent =
        "Mengirim perintah " + command.toUpperCase();
}

connectMQTT();
