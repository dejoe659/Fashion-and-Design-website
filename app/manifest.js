export default function manifest() {
  return {
    name: "Peezy Empire",
    short_name: "Peezy Empire",
    description: "Sharp, affordable, premium tailoring for men, women and children in Nsukka, Enugu State.",
    id: "/",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#0b0b0d",
    theme_color: "#0b0b0d",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Place an order", url: "/order" },
      { name: "Track an order", url: "/track" },
      { name: "Book a measurement", url: "/book" },
    ],
  };
}
