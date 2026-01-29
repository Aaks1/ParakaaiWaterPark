

# 🏖️ Parakai Springs Water Park - Booking System

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat\&logo=html5\&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat\&logo=css3\&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat\&logo=javascript\&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=flat\&logo=bootstrap\&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📖 Overview

The **Parakai Springs Water Park Booking System** is a **client-side application** that allows users to view and book different areas within the water park. Users can select dates, view area details, and confirm bookings through a responsive, interactive interface.

---

## 🛠️ Technical Stack

* **HTML5** – Structure
* **CSS3** – Styling and layout
* **JavaScript (ES6+)** – Interactivity and logic
* **Bootstrap 5** – Responsive design
* **XML** – Data storage for areas

---

## ✨ Features

### 1. Interactive Map

* Visual representation of the park layout
* **10 distinct areas** (capacities 5–50 people)
* **Color-coded availability:**

  * 🟢 Available
  * 🔴 Booked
  * 🔵 Selected

### 2. Area Information

* Hover to show area details: name, capacity, price, status, description, image

### 3. Booking System

* Date selection with validation (no past dates, check-out after check-in)
* Capacity validation (group must not exceed area limits)
* Price calculation with real-time updates

### 4. Booking Process

1. Enter number of people
2. Select dates
3. Choose an available area
4. Review booking details
5. Enter personal information
6. Receive booking reference
7. Display confirmation

### 5. Data Structure

XML format:

```xml
<area id="areaX">
    <name>Area Name</name>
    <capacity>Number</capacity>
    <price>Amount</price>
    <booked>true/false</booked>
    <image>filename.jpg</image>
    <description>Area description</description>
    <position>
        <top>Percentage</top>
        <left>Percentage</left>
    </position>
</area>
```

---

## 📂 Implementation

### File Structure

* `index.html` – Main page
* `styles.css` – Styles
* `script.js` – Logic
* `areas.xml` – Area data
* `images/` – Area images

### Key Functions

* `createAreaElement()` – Generates map elements
* `handleAreaClick()` – Processes selection
* `updateAreaDetails()` – Updates details panel
* `handleDateChange()` – Validates dates
* `showNotification()` – Feedback messages

---

## 📱 User Interface

* Navigation bar with logo
* Booking form (dates, group size)
* Interactive map with hover info
* Details panel with price & booking
* Confirmation modals

---

## ⚠️ Error Handling

* Invalid selections highlighted
* Clear error messages
* Automatic date corrections
* Form validation

---

## 🚀 Future Enhancements

1. Backend integration for persistent storage
2. User accounts and booking history
3. Payment system integration
4. Email confirmations
5. Booking cancellation

