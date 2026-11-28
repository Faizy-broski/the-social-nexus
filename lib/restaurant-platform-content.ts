// Copy for /restaurant-platform, taken from the approved Lovable design
// (tsn-products-phone-connect.lovable.app).

export const products = [
  {
    id: "website",
    kind: "Online ordering website",
    title: "Your restaurant online. Your orders, direct.",
    body: "A website that’s unmistakably yours. Give customers a smooth way to browse your menu, customise their favourites, and order directly, on any device.",
    points: [
      "Professionally designed, branded restaurant website",
      "Mobile-first browsing and seamless checkout",
      "Delivery and collection, on your terms",
      "Central menu, product, and availability management",
    ],
    ground: "#ffe8dc",
  },
  {
    id: "app",
    kind: "Mobile ordering app",
    title: "A place in their pocket. A reason to come back.",
    body: "Your brand, one tap away. Make ordering from your restaurant a familiar, effortless experience with your own branded mobile app.",
    points: [
      "A mobile ordering experience with your branding",
      "Easy menu browsing and smooth checkout",
      "More convenience for your regular customers",
      "Repeat ordering and loyalty opportunities",
    ],
    ground: "#e9f8f3",
  },
  {
    id: "pos",
    kind: "Point of Sale",
    title: "Every order. One clear view.",
    body: "Connect counter sales and online orders to the heart of your operation. Keep service organised with a POS that brings your daily sales and ordering channels together.",
    points: [
      "Counter and in-store order management",
      "Payment handling and daily sales overview",
      "Menu synchronisation across connected channels",
      "A clearer picture of your operation",
    ],
    ground: "#151e1d",
  },
];

export const journey = [
  { id: "discover", title: "Get discovered", body: "Your restaurant, ready to be found online." },
  { id: "order", title: "Take the order", body: "Customers order on your website or app." },
  { id: "pos", title: "Bring it together", body: "The order reaches your connected POS." },
  { id: "kitchen", title: "Get cooking", body: "Your kitchen receives and prepares the order." },
  { id: "handover", title: "Make the handover", body: "Ready for collection or delivery." },
  { id: "insight", title: "See the bigger picture", body: "Review performance and useful insights." },
];

export const tools = [
  {
    name: "Kitchen Display System",
    body: "Bring every incoming order into one clear kitchen view. Help your team organise preparation and keep service moving, from the first ticket to the final handover.",
    rows: ["Incoming orders", "In preparation", "Ready to serve"],
  },
  {
    name: "Delivery Management",
    body: "Keep the journey from your kitchen to your customer organised. Manage delivery workflows alongside the rest of your restaurant’s orders.",
    rows: ["Orders for delivery", "Preparing for dispatch", "Delivery workflow"],
  },
  {
    name: "Menu Management",
    body: "One place for your menus, products, prices, and availability. Keep your ordering channels consistent without the unnecessary manual work.",
    rows: ["Products and categories", "Prices and modifiers", "Product availability"],
  },
  {
    name: "Google Business Profile",
    body: "Keep your restaurant information and menus organised across your Google presence, making your business easier for customers to discover.",
    rows: ["Restaurant information", "Opening hours", "Menu information"],
  },
  {
    name: "AI-Powered Tools",
    body: "Explore intelligent tools designed to simplify restaurant tasks and improve efficiency. Ask our team which tools are available for your setup.",
    rows: ["Available tools", "Your restaurant’s requirements", "Setup consultation"],
  },
  {
    name: "Business Intelligence",
    body: "See the bigger picture with useful sales reports and operational insights. Understand your restaurant’s performance from one connected view.",
    rows: ["Sales overview", "Ordering channels", "Operational insights"],
  },
  {
    name: "Back-of-House Management",
    body: "Bring more organisation to the activities behind every service. Keep your behind-the-scenes operation connected to the wider restaurant platform.",
    rows: ["Daily operations", "Operational overview", "Restaurant management"],
  },
];

export const benefits = [
  {
    title: "Make busy feel more organised",
    body: "Bring ordering channels and kitchen workflows together. Less manual work. More clarity.",
  },
  {
    title: "Stay consistent, everywhere",
    body: "Keep menus easier to manage and give customers a familiar experience across your website and app.",
  },
  {
    title: "Know what’s happening",
    body: "See your sales and operational insights in one place. Make decisions with a clearer view of your business.",
  },
];

export const plans = [
  {
    name: "Website",
    summary: "Take orders from your own website instead of only featuring on a food delivery app.",
    annual: 49,
    monthly: 69,
    features: [
      "Branded website",
      "Online ordering platform",
      "Menu management",
      "Loyalty and retention",
      "Reporting and analytics",
      "Integrated payments",
    ],
  },
  {
    name: "Web & App",
    summary: "Stand out with a bespoke website and mobile app built to increase your sales.",
    annual: 69,
    monthly: 89,
    features: [
      "Branded website",
      "Branded mobile app",
      "Online ordering platform",
      "3rd party delivery integration",
    ],
  },
  {
    name: "POS",
    summary: "One bundle: a point of sale plus your own branded website.",
    annual: 99,
    monthly: 129,
    recommended: true,
    features: [
      "Your own branded website",
      "Full restaurant POS",
      "Transparent transaction fees",
      "Integrated payments",
      "Centralised menu management",
      "Consolidated reporting",
      "Support included",
    ],
  },
];

export const planChoices = ["Website", "Web & App", "POS", "Not sure yet"] as const;
export const callTimes = ["Morning", "Afternoon", "Evening"] as const;

export const audiences = [
  { name: "Restaurants", body: "From the first online order to a busy evening service, bring your customer experience and daily operations together." },
  { name: "Takeaways", body: "Bring direct ordering, kitchen preparation, collection, and delivery workflows into one connected setup." },
  { name: "Cafés", body: "Give your café a branded online presence and an ordering setup that fits the way your business works." },
  { name: "Fast food", body: "Keep counter sales and online orders organised, with connected menus and a clearer view of kitchen operations." },
  { name: "Restaurant groups", body: "Bring locations together with centralised menu management, advanced business insights, and a configuration built around your group." },
];

export const startSteps = [
  { title: "Book a demo", body: "Tell us about your restaurant. See the platform and explore what your business needs." },
  { title: "Choose your setup", body: "Select the products and tools that make sense for the way you operate." },
  { title: "Setup and configuration", body: "Get your branded ordering experience and restaurant management tools configured." },
  { title: "Go live", body: "Start bringing your orders, operations, and insights together in one platform." },
];

export const restaurantFaqs = [
  { question: "What is the TSN restaurant management platform?", answer: "The Social Nexus brings customer ordering, restaurant operations, and business management into one connected platform. It covers ordering websites, branded apps, POS, kitchen workflows, delivery management, and reporting, with a setup tailored to your restaurant." },
  { question: "What products are included?", answer: "Your setup can include an ordering website, a branded mobile app, POS, a Kitchen Display System, delivery and menu management, Google Business Profile management, AI-powered tools, business intelligence, and back-of-house management. Products depend on your chosen plan and configuration." },
  { question: "Can I get my own restaurant website?", answer: "Yes. TSN offers a professionally designed, branded restaurant website with menu browsing, order customisation, delivery or collection options, and a mobile-first checkout experience." },
  { question: "Does TSN offer a branded mobile app?", answer: "Yes. A branded mobile ordering app gives your customers a convenient way to browse your menu and order directly. Discuss repeat ordering and loyalty opportunities for your setup during your demo." },
  { question: "Can the platform connect with POS and kitchen operations?", answer: "POS and kitchen display capabilities are part of the TSN offering. Our team will help you choose the right configuration. Specific integrations and hardware compatibility should be confirmed before getting started." },
  { question: "Can I manage multiple restaurant locations?", answer: "Yes. The Enterprise setup is designed for restaurant groups and multi-location operations, with centralised menu management, business intelligence, and custom configuration." },
  { question: "How does pricing work?", answer: "Plans are priced per site, from £49 a month for Website, £69 for Web & App and £99 for POS when billed annually. Monthly billing is available at a higher rate." },
  { question: "Do the website, app and POS share one menu?", answer: "Yes. You edit your menu, prices and availability once and every channel updates." },
  { question: "Will I get help setting up?", answer: "Yes. Customers get hands on onboarding, menu setup and staff training before going live." },
  { question: "Is it suitable for small restaurants and chains?", answer: "It fits single site takeaways through to multi location groups with central reporting." },
  { question: "How do I get started?", answer: "Book a free demo to discuss your restaurant and explore the platform. Then choose your setup, have your ordering and management tools configured, and get ready to go live." },
];
