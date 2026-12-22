/* ==========================================================
   VIXIOT SHOP SETTINGS. This is the only file you need to edit.
   ========================================================== */
const SHOP = {
  whatsapp: "919395199029",   // your number with 91 in front, digits only
  email: "",      // e.g. "sales@vixiot.com"
  payLink: ""     // optional Razorpay or other payment page link
};

/* price: a number in rupees, or null to show "Price on request".
   image: e.g. "images/1-switch.jpg" once the photo is uploaded, or "" for the drawing.
   stock: true or false. */
const PRODUCTS = [
  { id: "sw1", name: "1 Switch", type: "switch", channels: 1, price: 200, stock: true, image: "",
    short: "Wi-Fi smart switch module for one light or appliance.",
    use: "A single lamp, a porch light or one point you want on a timer." },
  { id: "sw2", name: "2 Switch", type: "switch", channels: 2, price: 300, stock: true, image: "",
    short: "Dual-channel Wi-Fi smart switch for two separate loads.",
    use: "Bathrooms, balconies and small rooms with two points." },
  { id: "sw4", name: "4 Switch", type: "switch", channels: 4, price: 400, stock: true, image: "",
    short: "4-channel Wi-Fi smart switch module for a full room board.",
    use: "Halls, bedrooms and kitchens with several lights on one board." },
  { id: "fan", name: "Fan Controller", type: "fan", channels: 1, price: 500, stock: true, image: "",
    short: "Wi-Fi fan speed controller for a ceiling fan.",
    use: "Changing fan speed from bed, from your phone or by voice." }
];
