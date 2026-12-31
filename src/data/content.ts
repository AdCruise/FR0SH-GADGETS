import { BlogArticle, PowerAppliance, PowerPreset } from '../types';

export const STORE_INFO = {
  name: 'Frosh Gadgets',
  legalName: 'Frosh Gadgets Ltd.',
  address: '24 Adeola Odeku St, Victoria Island, Lagos',
  lagosShowroom: '24 Adeola Odeku Street, Victoria Island, Lagos (Mon–Sat, 9am–7pm)',
  ikejaHub: '18 Otigba Street, Computer Village, Ikeja, Lagos (Service & Diagnostics Lab)',
  abujaHub: 'Plot 712 Aminu Kano Crescent, Wuse II, Abuja (Same-Day Pickup & Delivery)',
  phoneDisplay: '0704 560 3933 (WhatsApp & Calls)',
  whatsappNumber: '2347045603933',
  whatsappUrl: 'https://wa.me/2347045603933',
  email: 'frosh6519@gmail.com',
};

export const POPULAR_SEARCHES = [
  'EcoFlow DELTA 2',
  '100,000mAh Power Bank',
  'iPhone 16 Pro',
  'MacBook Air M3',
  'Felicity 5kVA Inverter',
  'Starlink Gen 3',
  'BLDC Standing Fan',
  'Anker 20,000mAh',
];

export const DEFAULT_RECENT_SEARCHES = [
  'EcoFlow DELTA 2',
  'Oraimo 100,000mAh',
];

export const POWER_APPLIANCES: PowerAppliance[] = [
  { id: 'app-router', name: '5G / Fiber Wi-Fi Router', category: 'Work & Internet', defaultWatts: 15, surgeMultiplier: 1.1, defaultHoursPerDay: 12, iconName: 'Wifi' },
  { id: 'app-starlink', name: 'Starlink Standard Dish & Router', category: 'Work & Internet', defaultWatts: 65, surgeMultiplier: 1.5, defaultHoursPerDay: 10, iconName: 'Globe' },
  { id: 'app-laptop', name: 'Laptop (MacBook / Ultrabook)', category: 'Work & Internet', defaultWatts: 65, surgeMultiplier: 1.2, defaultHoursPerDay: 8, iconName: 'Laptop' },
  { id: 'app-monitor', name: '27" 4K External Monitor', category: 'Work & Internet', defaultWatts: 40, surgeMultiplier: 1.2, defaultHoursPerDay: 8, iconName: 'Monitor' },
  { id: 'app-phone', name: 'Smartphone Fast Charge (USB-C)', category: 'Work & Internet', defaultWatts: 25, surgeMultiplier: 1, defaultHoursPerDay: 3, iconName: 'Smartphone' },
  { id: 'app-dc-fan', name: 'BLDC Energy-Saving Standing Fan', category: 'Climate & Comfort', defaultWatts: 28, surgeMultiplier: 1.2, defaultHoursPerDay: 10, iconName: 'Wind' },
  { id: 'app-ac-fan', name: 'Standard AC Standing/Ceiling Fan', category: 'Climate & Comfort', defaultWatts: 65, surgeMultiplier: 1.5, defaultHoursPerDay: 8, iconName: 'Wind' },
  { id: 'app-inverter-ac', name: '1HP Dual Inverter Split AC (Eco Mode)', category: 'Climate & Comfort', defaultWatts: 650, surgeMultiplier: 1.6, defaultHoursPerDay: 5, iconName: 'Snowflake' },
  { id: 'app-led-bulb', name: 'LED Energy-Saving Bulb (10W)', category: 'Lighting & Medical', defaultWatts: 10, surgeMultiplier: 1, defaultHoursPerDay: 8, iconName: 'Lightbulb' },
  { id: 'app-cpap', name: 'CPAP Sleep Apnea Machine', category: 'Lighting & Medical', defaultWatts: 45, surgeMultiplier: 1.2, defaultHoursPerDay: 8, iconName: 'HeartPulse' },
  { id: 'app-tv', name: '55" 4K Smart LED TV', category: 'Entertainment', defaultWatts: 95, surgeMultiplier: 1.2, defaultHoursPerDay: 5, iconName: 'Tv' },
  { id: 'app-ps5', name: 'PlayStation 5 / Gaming Console', category: 'Entertainment', defaultWatts: 190, surgeMultiplier: 1.2, defaultHoursPerDay: 3, iconName: 'Gamepad2' },
  { id: 'app-soundbar', name: 'Home Theater Soundbar + Sub', category: 'Entertainment', defaultWatts: 60, surgeMultiplier: 1.3, defaultHoursPerDay: 4, iconName: 'Speaker' },
  { id: 'app-inverter-fridge', name: 'Inverter Refrigerator (Double Door)', category: 'Kitchen & Cooling', defaultWatts: 110, surgeMultiplier: 2.2, defaultHoursPerDay: 10, iconName: 'Refrigerator' },
  { id: 'app-chest-freezer', name: '200L Inverter Chest Freezer', category: 'Kitchen & Cooling', defaultWatts: 125, surgeMultiplier: 2.4, defaultHoursPerDay: 10, iconName: 'Snowflake' },
  { id: 'app-microwave', name: 'Digital Microwave Oven (900W)', category: 'Kitchen & Cooling', defaultWatts: 1100, surgeMultiplier: 1.4, defaultHoursPerDay: 0.5, iconName: 'Flame' },
  { id: 'app-airfryer', name: 'Low-Wattage Smart Air Fryer', category: 'Kitchen & Cooling', defaultWatts: 1400, surgeMultiplier: 1.1, defaultHoursPerDay: 0.5, iconName: 'Utensils' },
  { id: 'app-blender', name: 'Heavy-Duty Smoothie Blender', category: 'Kitchen & Cooling', defaultWatts: 600, surgeMultiplier: 1.8, defaultHoursPerDay: 0.25, iconName: 'CupSoda' },
];

export const POWER_PRESETS: PowerPreset[] = [
  {
    id: 'remote-work',
    label: '💻 Remote Software Engineer Kit',
    description: 'Starlink + MacBook Pro + 27" 4K Monitor + BLDC Standing Fan',
    items: [
      { applianceId: 'app-starlink', quantity: 1 },
      { applianceId: 'app-laptop', quantity: 1 },
      { applianceId: 'app-monitor', quantity: 1 },
      { applianceId: 'app-dc-fan', quantity: 1 },
    ],
    targetHours: 12,
  },
  {
    id: 'family-apartment',
    label: '🏠 Family Apartment Essential Backup',
    description: 'Inverter Fridge + 55" 4K TV + 2× BLDC Fans + 4× LED Bulbs + Wi-Fi Router',
    items: [
      { applianceId: 'app-inverter-fridge', quantity: 1 },
      { applianceId: 'app-tv', quantity: 1 },
      { applianceId: 'app-dc-fan', quantity: 2 },
      { applianceId: 'app-led-bulb', quantity: 4 },
      { applianceId: 'app-router', quantity: 1 },
    ],
    targetHours: 12,
  },
  {
    id: 'executive-ac',
    label: '❄️ Executive Home + 1HP Inverter AC',
    description: '1HP DualCool Inverter AC + Fridge + Starlink + TV + Laptop',
    items: [
      { applianceId: 'app-inverter-ac', quantity: 1 },
      { applianceId: 'app-inverter-fridge', quantity: 1 },
      { applianceId: 'app-starlink', quantity: 1 },
      { applianceId: 'app-tv', quantity: 1 },
      { applianceId: 'app-laptop', quantity: 1 },
    ],
    targetHours: 6,
  },
];

export const COMPARE_PRESETS = [
  { label: '⚡ Power Stations & Solar', ids: ['prod-ps-1', 'prod-ps-2', 'prod-ps-3', 'prod-ps-12'] },
  { label: '🔋 Power Banks', ids: ['prod-pb-1', 'prod-pb-2', 'prod-pb-3', 'prod-pb-7'] },
  { label: '💻 MacBook vs Laptop', ids: ['prod-gad-3', 'prod-gad-4'] },
  { label: '📱 iPhone vs Galaxy S25 Ultra', ids: ['prod-gad-1', 'prod-gad-2'] },
  { label: '📲 iPad Pro vs Galaxy Tab', ids: ['prod-gad-9', 'prod-gad-17'] },
  { label: '❄️ Fans & Inverter ACs', ids: ['prod-app-1', 'prod-app-3', 'prod-app-4'] },
  { label: '🧊 Fridges & Freezers', ids: ['prod-app-7', 'prod-app-8', 'prod-app-14'] },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'guide-choose-power-station',
    slug: 'how-to-choose-a-portable-power-station-2026',
    title: 'How to Choose the Right Portable Power Station in 2026: Complete Watt-Hour & LiFePO4 Guide',
    excerpt:
      'Confused between Wh, kW, pure sine wave, and LiFePO4 battery chemistry? Learn how to size a portable power station for remote work, refrigerators, and whole-home backup.',
    category: 'Power & Solar Buying Guide',
    readTimeMinutes: 6,
    publishedAt: '2026-10-18',
    author: {
      name: 'Engr. Tunde Adebayo',
      role: 'Lead Energy Systems Architect, Frosh Gadgets',
    },
    coverImage:
      'https://ng.jumia.is/unsafe/fit-in/520x520/filters:fill(white)/product/46/1166914/1.jpg?1799',
    sections: [
      {
        heading: '1. Understand Capacity (Wh) vs. Continuous Output (W)',
        body: 'Every portable power station has two core ratings: Capacity measured in Watt-hours (Wh) and Inverter Output measured in Watts (W). Think of Capacity (Wh) as the size of your fuel tank, and Output (W) as the horsepower of the engine. A 1024Wh station with a 1800W inverter can power a 100W laptop + fan + router setup for roughly 8.5 hours (accounting for 85% inverter efficiency), while also handling high-draw appliances like a kettle or microwave for short bursts.',
        keyTakeaways: [
          '250Wh – 600Wh: Best for laptops, Wi-Fi routers, phones, and DC standing fans (6–10 hours).',
          '1000Wh – 1500Wh: Powers 55" TVs, Starlink, inverter refrigerators, and dual monitors.',
          '2000Wh – 3600Wh+: Runs heavy kitchen appliances, water pumps, and 1HP inverter ACs.',
        ],
      },
      {
        heading: '2. Why LiFePO4 (LFP) Battery Chemistry Is Non-Negotiable',
        body: 'Older lithium-ion (NCM) batteries degrade to 80% capacity after roughly 500–800 charge cycles. Modern Lithium Iron Phosphate (LiFePO4) cells—used across the FroshVolt, EcoFlow DELTA, and Anker SOLIX lineups—deliver 3,000 to 4,000+ cycles before hitting 80% health. That translates to nearly 10 years of daily cycling with superior thermal stability in warm climates.',
        keyTakeaways: [
          'Always verify at least 3,000+ cycles to 80% state-of-health (SoH).',
          'LiFePO4 cells will not thermally runaway under high ambient temperatures.',
          'Built-in <20ms EPS/UPS auto-switchover keeps desktop PCs and routers online during grid cuts.',
        ],
      },
      {
        heading: '3. Pairing With Foldable Monocrystalline Solar Panels',
        body: 'To achieve true energy independence during extended grid outages, pair your station with high-efficiency (23%+) monocrystalline solar panels. Check your power station’s maximum MPPT solar input rating (e.g., 500W or 1000W) and match it with foldable IP68 panels so you can recharge from 0% to 100% in 2.5 to 4 hours of peak sunlight.',
      },
    ],
    recommendedProductIds: ['prod-ps-1', 'prod-ps-2', 'prod-ps-3', 'prod-ps-6'],
  },
  {
    id: 'guide-remote-work-power-kit',
    slug: 'ultimate-zero-downtime-remote-work-setup',
    title: 'The Zero-Downtime Remote Work Kit: Running Starlink, MacBook & Dual Monitors Off-Grid',
    excerpt:
      'Discover how software engineers, creators, and remote executives achieve 16+ hours of uninterrupted work using DC USB-C PD delivery and low-wattage peripherals.',
    category: 'Remote Work & Gadgets',
    readTimeMinutes: 5,
    publishedAt: '2026-10-29',
    author: {
      name: 'Amaka Nwosu',
      role: 'Senior Product Reviewer, Frosh Gadgets',
    },
    coverImage:
      'https://ng.jumia.is/unsafe/fit-in/520x520/filters:fill(white)/product/19/8023014/1.jpg?8579',
    sections: [
      {
        heading: '1. Skip the AC Inverter: Plug Laptops Straight Into 100W USB-C PD',
        body: 'Whenever you turn on the 230V AC inverter on a portable power station, the internal DC-to-AC conversion consumes 10% to 15% overhead. By plugging your laptop directly into a 100W or 140W USB-C Power Delivery port and running your router off a 12V DC output, you extend your battery runtime by up to 25%.',
        keyTakeaways: [
          'Use 100W USB-C ports for laptops and tablets to avoid double conversion loss.',
          'Pair a dedicated Mini DC UPS with your fiber or 5G router for zero-millisecond handoff.',
        ],
      },
      {
        heading: '2. Switch to BLDC Standing Fans for Silent, 25W Cooling',
        body: 'Traditional AC standing fans draw 65W to 85W and hum loudly on modified inverters. Switching to a Brushless DC (BLDC) standing fan drops power consumption to just 15W–28W on medium speed—giving you all-day cooling with whisper-quiet operation during video calls.',
      },
    ],
    recommendedProductIds: ['prod-ps-1', 'prod-ps-10', 'prod-gad-7', 'prod-app-1'],
  },
  {
    id: 'guide-inverter-appliances-solar',
    slug: 'best-inverter-appliances-for-solar-and-power-stations',
    title: 'Inverter Fridges & Low-Wattage Kitchen Appliances: Cut Your Solar Load by 55%',
    excerpt:
      'Why upgrading to A+++ inverter compressors and smart induction/air-fryer cooking lets you run your entire kitchen on a mid-sized solar generator.',
    category: 'Home Appliances',
    readTimeMinutes: 5,
    publishedAt: '2026-11-02',
    author: {
      name: 'Engr. Tunde Adebayo',
      role: 'Lead Energy Systems Architect, Frosh Gadgets',
    },
    coverImage:
      'https://ng.jumia.is/unsafe/fit-in/520x520/filters:fill(white)/product/85/6514162/1.jpg?0071',
    sections: [
      {
        heading: '1. Eliminating Compressor Startup Surge',
        body: 'Conventional refrigerators spike to 800W–1200W for a split second when the compressor kicks in, often tripping smaller power stations. Digital Inverter refrigerators ramp up smoothly without a heavy startup surge and cruise at 65W–110W once cooled.',
        keyTakeaways: [
          'Look for A+++ Energy Ratings and R600a eco-refrigerant compressors.',
          'Use our interactive Power Calculator to test your exact kitchen appliance combination.',
        ],
      },
    ],
    recommendedProductIds: ['prod-app-7', 'prod-app-4', 'prod-ps-3', 'prod-ps-4'],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How long do LiFePO4 portable power stations last compared to regular batteries?',
    a: 'All LiFePO4 (Lithium Iron Phosphate) power stations sold by Frosh Gadgets—including EcoFlow RIVER 2/DELTA 2, Anker SOLIX, BLUETTI, and FroshVolt—are rated for 3,000 to 4,500+ full charge cycles before reaching 80% capacity. That equals 8 to 10+ years of daily use, compared to just 500 cycles on older lithium-ion or 6–12 months on lead-acid batteries.',
  },
  {
    q: 'Can I charge a portable power station with both wall AC and solar panels?',
    a: 'Yes! Every portable power station we carry includes an AC fast-charge cable (charging 0–100% in 58–80 minutes when grid or generator power is available) as well as a built-in MPPT solar charge controller compatible with our foldable monocrystalline solar panels.',
  },
  {
    q: 'How does Pay Small-Small (0% Interest) work?',
    a: 'Choose any phone, laptop, accessory, appliance, or power station and lock in the price with a minimum 10% deposit—no BVN, no credit check, and 0% interest. Top up any amount from ₦1,000 at your own pace over 1 or 2 months. As soon as your progress reaches 100%, we inspect and dispatch your order immediately.',
  },
  {
    q: 'How fast is delivery in Lagos, Abuja, and other states?',
    a: 'Orders placed before 3:00 PM in Lagos and Abuja qualify for Same-Day White-Glove Express Delivery. Nationwide deliveries to Port Harcourt, Ibadan, Enugu, Kano, Benin, and all 36 states arrive within 2–4 business days via insured logistics.',
  },
  {
    q: 'How does the Frosh Local Warranty work?',
    a: 'Every product ships with an official serial-linked warranty (up to 60 months on LiFePO4 power stations and 12–24 months on gadgets and appliances). You can register your serial number directly in your Account Portal and access our Victoria Island or Ikeja service centers without shipping items abroad.',
  },
];
