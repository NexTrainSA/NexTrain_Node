import mqtt from "mqtt";
import { WebSocketServer } from "ws";
import 'dotenv/config'

const wss = new WebSocketServer({ port: 6777 });

wss.on("connection", (ws) => {
  console.log("New WebSocket connection");
  ws.send("Welcome to the WebSocket server!");

  ws.onmessage = (event) => {
    const parsedMessage = JSON.parse(event.data);
    mqttClient.publish("input/" + parsedMessage.STATION, parsedMessage.DATA);
  };
});

const mqttOptions = {
    host: process.env.MQTT_HOST,
    port: parseInt(process.env.MQTT_PORT),
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD
};

const mqttClient = mqtt.connect(mqttOptions);

mqttClient.subscribe("out/#");

mqttClient.on("message", (topic, message) => {
  const station = topic.split("/")[1];
  console.log(`Received message from station ${station}: ${message.toString()}`);
  wss.clients.forEach((client) => {
    if (client.readyState === client.OPEN) {
      client.send(JSON.stringify({ STATION: station, data: message.toString() }));
    }
  });
});

mqttClient.on("connect", () => {
  console.log("Connected to MQTT broker");
});