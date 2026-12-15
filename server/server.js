import { createApp } from "./app.js";
import { createDatabase } from "./db.js";
import { config } from "./config.js";

const db = createDatabase();
const app = createApp(db);

app.listen(config.port, config.host, () => {
    console.log("==============================");
    console.log("StarLog Server");
    console.log(
        `http://${config.host}:${config.port}`
    );
    console.log("SQLite database connected.");
    console.log("==============================");
});