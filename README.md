# SADJIA CERAM - Digital Showroom

A premium digital showroom for **SADJIA CERAM**, specializing in luxury ceramic floor and wall tiles. This platform allows customers to browse collections, calculate project estimations in real-time, and contact the showroom directly.

---

## ✨ Key Features

-   **Premium Visual Experience**: Modern, luxury aesthetic with smooth scroll animations and hover effects.
-   **Interactive Product Catalog**: Browse tiles by category with advanced filtering (dimensions, types).
-   **Real-time Estimation Tool**: 
    -   Dynamic price calculator based on surface area (m²).
    -   Grand total calculation for multiple selections.
    -   Formatted for Algerian Dinar (DZD/DA).
-   **Admin Dashboard**: Fully functional management interface for:
    -   Adding/Editing/Deleting products.
    -   Managing dimensions and pricing.
    -   Uploading product imagery.
-   **Multi-Channel Contact**: Integrated WhatsApp, TikTok, Instagram, and Facebook links.
-   **Physical Location**: Integrated Google Maps showing the official showroom in Es Senia, Oran.
-   **Responsive Design**: Optimized for mobile, tablet, and desktop viewing.

---

## 🖼️ Screenshots

<table>
<tr>
  <!-- Home image spans 3 rows -->
  <td align="center" valign="top" rowspan="2">
    <h5>Home</h5>
    <img src="/assets/screenshots/Home.png" width="700">
  </td>
  <td align="center" valign="top">
    <h5>Product Details</h5>
    <img src="/assets/screenshots/Details.png" width="700">
  </td>
</tr>
<tr>
  <td align="center" valign="top">
    <h5>Cart</h5>
    <img src="/assets/screenshots/Cart.png" width="700">
  </td>
</tr>
<tr>
  <td align="center" valign="top" colspan="2">
    <h5>Filter</h5>
    <img src="/assets/screenshots/Filter.png" width="700">
  </td>
</tr>
</table>

<h4 align="center">🛠️ Admin Screens</h4>
<table>
<tr>
<td align="center" valign="top">
<h5>Add Product</h5>
<img src="/assets/screenshots/Add.PNG" width="700">
</td>
<td align="center" valign="top">
<h5>Dashboard</h5>
<img src="/assets/screenshots/Dashboard.PNG" width="700">
</td>
</tr>
</table>


---

## 🛠️ Technology Stack

-   **Frontend**: Vanilla HTML5, CSS3 (Modern Flex/Grid), JavaScript (ES6+).
-   **Styling**: Custom Design System with CSS variables for luxury theming.
-   **Animations**: CSS `@keyframes` and `Intersection Observer API` for performant scroll-triggered effects.
-   **APIs**: Google Maps Embed API.
-   **Formatters**: `Intl.NumberFormat` for localized Algerian currency.

---

## 📂 Project Structure

```text
├── index.html              # Homepage & Hero entrance
├── categories.html          # Collection overview (Floor/Wall)
├── products.html            # Dynamic product grid with filters
├── product-details.html     # Single product info & calculator
├── selection-summary.html   # Estimation summary & total cost
├── admin/                  # Admin management interface
│   ├── login.html           # Secure access portal
│   └── dashboard.html       # Product management panel
├── styles/                  # Modular CSS architecture
├── scripts/                 # Logic for filtering, calc, and admin
└── data/                    # JSON-based product storage
```

---

## 🚀 Getting Started

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/your-username/sadjia-ceram.git
    ```
2.  **Run locally**:
    You can use any local server (e.g., `Live Server` in VS Code or `npx serve`).
    ```bash
    npx serve .
    ```
3.  **Access Admin**:
    Navigate to `/admin/login.html` to manage the showroom inventory.

---

## 📄 License

This project is under a **Restricted License** by THODZ Solutions. Commercial and business use is strictly prohibited. See the [LICENSE](LICENSE) file for the full terms.

---

