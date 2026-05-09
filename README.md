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
- Visual parking lot simulation using CSS perspective effects
- Color-coded parking spots:
  - 🟢 Green = Available
  - 🔴 Red = Occupied
- Dynamic updates triggered by sensor activity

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
