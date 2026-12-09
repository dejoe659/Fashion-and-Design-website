export const SITE = {
  name: "Peezy Empire",
  owner: "Christian Ogechi Peace",
  tagline: "Dress Like Royalty, Without Breaking the Bank.",
  subtitle: "Sharp. Affordable. Premium. For the Whole Family.",
  address: "Nsukka, Enugu State, Nigeria",
  phones: ["08166761610", "08073526605"],
  whatsapp: "2348166761610", // international format, no +
  email: "peacechristian87@gmail.com",
  instagram: { handle: "peace ogechi Christian", url: "https://www.instagram.com/" },
  facebook: { handle: "peezy Toks", url: "https://www.facebook.com/" },
  tiktok: { handle: "peezy Toks", url: "https://www.tiktok.com/" },
  taglines: [
    "Where Style Meets Perfection.",
    "Sewn to Perfection, Made for You.",
    "Look Sharp, Feel Royal.",
    "Peezy Empire - Your Style, Our Craft.",
    "Perfect Fit for Every Body.",
    "From Everyday Wear to Owambe Royalty.",
    "We Don't Just Sew Clothes, We Sew Confidence.",
    "One Empire, For Men, Women & Children.",
  ],
  payment: {
    methods: ["Bank transfer", "Cash", "POS", "Online payment"],
    depositPercent: 50,
    // Fill in real account details before launch
    bank: { bankName: "Your Bank", accountName: "Peezy Empire", accountNumber: "0000000000" },
  },
};

export const ORDER_STAGES = [
  "Order received",
  "Payment confirmed",
  "Production started",
  "Ready for collection",
  "Delivered",
];

export const CATEGORIES = ["Men", "Women", "Children", "Traditional", "Corporate", "Wedding & Events", "Alterations"];

export function waLink(text = "Hello Peezy Empire, I'd like to make an enquiry.") {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function naira(n) {
  if (n == null) return "-";
  return "₦" + Number(n).toLocaleString("en-NG");
}
