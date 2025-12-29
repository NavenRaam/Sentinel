# 🛡️ Sentinel: The Social Safety Navigation Network

> **"Not just the fastest route. The safest route. Together."**

[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)
[![Tech Stack](https://img.shields.io/badge/Stack-React%20Native%20%7C%20Python%20%7C%20PostgreSQL-blue?style=flat-square)](https://github.com/NavenRaam/Sentinel)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

## 📖 Overview

**Sentinel** is a navigation ecosystem built on a new metric: **Human Safety.**

While standard maps optimize for speed (Time/Distance), Sentinel optimizes for security. Designed specifically for the Indian context—addressing issues like street lighting, deserted areas, and pedestrian safety—Sentinel combines **AI-driven risk assessment** with a unique **"Buddy Matching"** protocol. It doesn't just show you the path; it helps you find a companion to walk it with.

## ✨ Key Features

### 1. 🧠 SafePath Intelligence
* **Risk-Aware Routing:** Calculates routes based on "Safety Scores" derived from crime heatmaps, lighting data, and real-time crowd density.
* **Indian Context Factors:** Prioritizes main roads, avoids known "dark spots," and accounts for local safety nuances.

### 2. 🤝 The Buddy Match Protocol (Community Guardian)
* **Active Route Merging:** If User A and User B are walking in the same direction at the same time, the system suggests a merge.
* **The "Handshake":** Verified profiles connect, meet at a **Rendezvous Point**, walk the "Community Window" together, and separate at a safe junction.
* **Safety in Numbers:** Reduces the risk of isolation-based crimes.

### 3. 👁️ Sentinel Watch (Deviation Detection)
* **Geofence Corridors:** A virtual safety tube monitors the user's path.
* **Smart Alerts:** Detects anomalies (e.g., sudden stops, route deviations, high-speed movement indicative of a vehicle abduction).
* **Auto-SOS:** Failsafe protocols alert emergency contacts if the user does not respond to safety prompts.

---

## 🛠️ Tech Stack

We are building for scale, performance, and real-time responsiveness.

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Mobile App** | **React Native** | Cross-platform (iOS/Android) for a native, responsive experience. |
| **Backend Core** | **Python** | Handling complex algorithms, business logic, and API orchestration. |
| **AI / ML Agents** | **Python** | Scikit-learn/TensorFlow for risk assessment and route scoring models. |
| **Database** | **PostgreSQL + PostGIS** | Managing geospatial data, user profiles, and complex spatial queries. |
| **Mapping** | **Google Maps Platform** | Directions API, Maps SDK, and Geocoding. |

---

## 🚀 Getting Started

### Prerequisites
* Node.js & npm/yarn
* Python 3.9+
* PostgreSQL (or MongoDB)
* Google Maps API Key

### Installation

1.  **Clone the repo**
    ```bash
    git clone [https://github.com/NavenRaam/Sentinel.git](https://github.com/NavenRaam/Sentinel.git)
    cd Sentinel
    ```

2.  **Backend Setup (Python)**
    ```bash
    cd backend
    pip install -r requirements.txt
    python main.py
    ```

3.  **Frontend Setup (React Native)**
    ```bash
    cd mobile
    npm install
    npx react-native run-android # or run-ios
    ```

---

## 🤝 Contributing

We welcome contributions from developers, designers, and safety advocates! We are currently looking for help with:

* **Algorithm Optimization:** Improving the "Buddy Match" logic in Python.
* **React Native UI:** Creating a smooth, anxiety-free user interface.
* **Data Integration:** Scripts to fetch and normalize crime/safety data.

### How to Contribute
1.  Fork the project.
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the Branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

> **Project Lead:** [NavenRaam](https://github.com/NavenRaam)  
> *Building a safer world, one route at a time.*
