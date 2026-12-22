# Smart Parking Sensor System

## Overview

This project is a smart parking detection system built using the **HC-SR04 ultrasonic sensor**, a **Raspberry Pi Pico**, and a **Raspberry Pi 3**. The goal of the system is to help students and visitors around Davidson’s campus quickly identify available parking spaces in real time.

The system detects whether a parking space is occupied or empty using ultrasonic distance measurements. Sensor data is transmitted wirelessly to a Raspberry Pi 3, where it is processed, stored in a database, and displayed on a web-based front-end interface.

---

# Features

- Real-time parking space detection
- Wireless communication between Pico and Raspberry Pi 3
- Database integration using Supabase
- Live parking status updates on a web dashboard
- Interactive 3D map with 12 spaces, a top-down view and a list
- Available spaces appear in green. Cars mark occupied spaces. Missing readings appear as unknown.

## Frontend

Open `index.html` in a WebGL 2 browser. The file includes all frontend dependencies. For static hosting, publish this file at the site root. Flask handles sensor updates separately.

Edit `src/main.js` for map behavior, `src/template.html` for layout and styles, and `src/config.js` for the Supabase URL and public publishable key. Never use a service role key in the frontend. With Node 22 or newer, run `npm ci` once and `npm run build` after edits. Commit the rebuilt `index.html` alongside source changes.

The map reads `parking_spots` IDs 1–12 with status `empty` or `occupied`. Enable public read access to the intended data and Realtime changes on the table. The page also checks every 15 seconds. An initial read failure shows labeled demo data. After a successful read, connection failures show unknown spaces. Live means the database responded and does not guarantee recent sensor activity.

---

# Hardware Components

| Component                 | Purpose                                               |
| ------------------------- | ----------------------------------------------------- |
| HC-SR04 Ultrasonic Sensor | Detects distance to determine if a vehicle is present |
| Raspberry Pi Pico         | Reads sensor data and sends updates                   |
| Raspberry Pi 3            | Receives data, handles networking/API communication   |
| WiFi Connection           | Transfers parking data wirelessly                     |

---

# System Architecture

```text
HC-SR04 Sensor
       ↓
Raspberry Pi Pico
       ↓ (WiFi)
Raspberry Pi 3
       ↓
Supabase Database
       ↓
Frontend Dashboard
```
