# Frontend — Parkview

Parkview is an interactive 3D parking visualization dashboard designed to help students, faculty, and visitors at Davidson College quickly identify available parking spaces in real time.

Inspired by the navigation interfaces of Google Maps and Apple CarPlay, the frontend transforms raw IoT sensor data into an interactive, spatial representation of a parking lot.

![Front_End_Display](IoTParkingLot.png)

## Features

- **Interactive 3D Parking Map:** A three-dimensional environment featuring parking spaces, vehicles, surrounding buildings, roads, trees, and streetlights.
- **Real-Time Sensor Updates:** Automatically updates parking availability using Supabase Realtime.
- **Dynamic Vehicle Rendering:** Vehicles appear and disappear based on physical sensor readings.
- **Interactive Camera Controls:** Scroll to zoom, drag to navigate, and select individual parking spaces.
- **2D and 3D Views:** Switch between an overhead map and an angled three-dimensional perspective.
- **Live Availability Counter:** Displays the number of available and occupied parking spaces.
- **List View:** Provides an alternative view of individual parking space statuses.
- **Responsive Design:** Supports desktop and mobile devices, including touch gestures.
- **Demo Mode:** Displays clearly labeled simulated parking data when the initial database connection fails.

## Parking Space Visualization

The current implementation supports 12 individually identifiable parking spaces arranged in two rows of six.

| Sensor Status | Visual Representation | Meaning |
|---------------|----------------------|---------|
| `empty` | 🟢 Green parking space | Available |
| `occupied` | 🚗 3D vehicle | Occupied |
| Unknown | 🟡 Amber numbered marker | No valid sensor reading |

## Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Website structure |
| CSS3 | Responsive layouts and interface styling |
| JavaScript | Application logic and user interactions |
| Three.js | 3D rendering, geometry, lighting, and camera controls |
| WebGL | Hardware-accelerated graphics |
| Supabase | Database integration and real-time subscriptions |
| esbuild | Bundling frontend dependencies into a standalone HTML file |

## System Integration

The frontend integrates with the existing IoT infrastructure through Supabase. Each physical parking sensor corresponds to a unique parking space ID in the database.

```text
HC-SR04 Ultrasonic Sensor
           ↓
    Raspberry Pi Pico
           ↓ Wi-Fi
     Raspberry Pi 3
           ↓
      Flask Backend
           ↓
    Supabase Database
           ↓ Realtime
     Parkview Frontend
           ↓
  Interactive 3D Parking Map
```

When a vehicle is detected, the Raspberry Pi Pico transmits its parking status to the Raspberry Pi 3. The Flask backend updates the corresponding database record, and the frontend receives the change through a Supabase Realtime subscription.

The visualization updates automatically without requiring a manual page refresh. The frontend also checks the database every 15 seconds as a fallback.

![Lot_Testing](testinglot.jpeg)

## Frontend File Structure

```text
IoTParkingSensors/
├── index.html          # Compiled standalone website
├── src/
│   ├── main.js         # 3D environment, camera controls and sensor integration
│   ├── template.html   # User interface and styling
│   └── config.js       # Supabase connection configuration
├── build.cjs           # Frontend build script
├── package.json        # Dependencies and build commands
└── package-lock.json   # Dependency version management
```

## Running the Frontend Locally

Clone the repository:

```bash
git clone https://github.com/mawiignenntiador/IoTParkingSensors.git
cd IoTParkingSensors
```

Start a local HTTP server:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the following address in a WebGL-compatible browser:

```text
http://localhost:8000
```

The compiled `index.html` includes all required frontend dependencies, allowing the website to run without installing Node.js.

## Frontend Development

To modify the frontend source code, install Node.js 22 or newer and run:

```bash
npm ci
```

After making changes to the files inside `src/`, rebuild the website:

```bash
npm run build
```

This generates an updated `index.html` containing the complete frontend.

## Database Configuration

The frontend connects to the Supabase `parking_spots` table using the following structure:

| Column | Data Type | Description |
|--------|-----------|-------------|
| `id` | Integer | Unique parking space identifier |
| `status` | Text | Current parking status (`empty` or `occupied`) |

The Supabase project URL and public publishable key are configured in `src/config.js`.

Supabase Realtime must be enabled for the `parking_spots` table to receive event-driven updates. Database permissions should allow the frontend to read parking availability while restricting unauthorized modifications.

## Future Improvements

- Expand visualization to multiple parking lots across Davidson's campus.
- Integrate geographically accurate campus buildings and roads.
- Provide navigation to the nearest available parking space.
- Support accessible parking spaces and electric vehicle charging stations.
- Implement historical occupancy analytics and peak-hour predictions.
- Introduce day and night visualization modes.
- Monitor individual sensor connectivity and reading freshness.
