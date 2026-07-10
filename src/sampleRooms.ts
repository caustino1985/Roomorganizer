import { RoomAnalysis } from "./types.ts";

// Stylized vector SVGs for sample rooms
export const homeOfficeSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%" style="background-color: %23f1f5f9;">
  <!-- Room Walls -->
  <rect x="50" y="50" width="700" height="500" fill="%23e2e8f0" rx="12" />
  <rect x="70" y="70" width="660" height="460" fill="%23f8fafc" rx="8" />
  
  <!-- Window -->
  <rect x="450" y="100" width="180" height="180" fill="%23bae6fd" stroke="%2338bdf8" stroke-width="4" />
  <line x1="540" y1="100" x2="540" y2="280" stroke="%2338bdf8" stroke-width="2" />
  <line x1="450" y1="190" x2="630" y2="190" stroke="%2338bdf8" stroke-width="2" />
  <!-- Sun Rays inside window -->
  <path d="M 470 120 L 520 170 M 560 120 L 610 170" stroke="%23fef08a" stroke-width="4" stroke-linecap="round" />

  <!-- Bookshelf (Messy) -->
  <rect x="100" y="100" width="150" height="380" fill="%23b45309" rx="4" />
  <!-- Shelves -->
  <line x1="100" y1="180" x2="250" y2="180" stroke="%2378350f" stroke-width="6" />
  <line x1="100" y1="270" x2="250" y2="270" stroke="%2378350f" stroke-width="6" />
  <line x1="100" y1="360" x2="250" y2="360" stroke="%2378350f" stroke-width="6" />
  
  <!-- Messy Books and boxes on shelves -->
  <!-- Top Shelf -->
  <rect x="110" y="130" width="20" height="50" fill="%23ef4444" transform="rotate(-10 110 130)" />
  <rect x="135" y="125" width="25" height="55" fill="%233b82f6" />
  <rect x="165" y="140" width="40" height="40" fill="%23eab308" />
  <!-- Middle Shelf (Piles) -->
  <rect x="110" y="245" width="60" height="25" fill="%2310b981" />
  <rect x="115" y="235" width="50" height="10" fill="%236366f1" />
  <rect x="180" y="210" width="20" height="60" fill="%23ec4899" transform="rotate(15 180 210)" />
  <!-- Bottom Shelf -->
  <rect x="120" y="320" width="80" height="40" fill="%23f97316" rx="2" />
  <circle cx="210" cy="335" r="15" fill="%2364748b" />
  
  <!-- Desk -->
  <rect x="250" y="350" width="400" height="20" fill="%23d97706" rx="4" />
  <rect x="270" y="370" width="25" height="130" fill="%23b45309" />
  <rect x="605" y="370" width="25" height="130" fill="%23b45309" />
  
  <!-- Computer Monitor -->
  <rect x="400" y="260" width="100" height="70" fill="%231e293b" rx="6" stroke="%23475569" stroke-width="3" />
  <rect x="440" y="330" width="20" height="20" fill="%23475569" />
  <path d="M 420 350 L 480 350" stroke="%23475569" stroke-width="4" stroke-linecap="round" />
  <!-- Cluttered Items on Desk -->
  <!-- Keyboard (askew) -->
  <rect x="360" y="340" width="70" height="10" fill="%23e2e8f0" transform="rotate(8 360 340)" stroke="%2394a3b8" />
  <!-- Coffee Cup with stain -->
  <rect x="520" y="325" width="15" height="25" fill="%23cbd5e1" rx="2" />
  <path d="M 535 330 C 540 330 540 340 535 340" stroke="%23cbd5e1" stroke-width="2" fill="none" />
  <ellipse cx="510" cy="348" rx="8" ry="2" fill="%237c2d12" opacity="0.3" />
  <!-- Paper Stack (Messy Hotspot) -->
  <rect x="280" y="330" width="60" height="20" fill="%23ffffff" stroke="%23cbd5e1" transform="rotate(-4 280 330)" />
  <rect x="283" y="325" width="58" height="18" fill="%23f8fafc" stroke="%23cbd5e1" transform="rotate(3 283 325)" />
  <rect x="281" y="320" width="60" height="15" fill="%23fffbeb" stroke="%23fef08a" transform="rotate(-1 281 320)" />
  <path d="M 270 300 L 290 280 M 275 295 L 295 275" stroke="%23ef4444" stroke-width="3" stroke-linecap="round" />
  
  <!-- Desk Chair (Slightly turned) -->
  <rect x="410" y="370" width="80" height="15" fill="%23475569" rx="4" />
  <rect x="420" y="385" width="60" height="60" fill="%23334155" rx="6" />
  <rect x="445" y="445" width="10" height="40" fill="%231e293b" />
  <path d="M 410 485 L 490 485" stroke="%231e293b" stroke-width="6" stroke-linecap="round" />
  
  <!-- Messy Trash Can -->
  <path d="M 640 440 L 670 440 L 665 490 L 645 490 Z" fill="%2394a3b8" stroke="%2364748b" stroke-width="2" />
  <!-- Overflowing paper -->
  <path d="M 635 435 C 645 420 655 425 650 440 Z" fill="%23ffffff" stroke="%23cbd5e1" />
  <path d="M 655 430 C 665 415 675 425 670 440 Z" fill="%23fee2e2" stroke="%23fca5a5" />

  <!-- Cable spaghetti under desk (Hotspot) -->
  <path d="M 300 420 Q 320 480 340 430 T 380 470 T 420 440 T 460 480" fill="none" stroke="%231e293b" stroke-width="2" />
  <path d="M 310 430 Q 340 490 330 440 T 390 490" fill="none" stroke="%23475569" stroke-width="1.5" />
  <rect x="350" y="470" width="30" height="15" fill="%230f172a" rx="2" />
  
  <!-- Floating Red Alert Badges for Clutter Hotspots -->
  <!-- Desk Paper Pile Hotspot -->
  <circle cx="310" cy="310" r="14" fill="%23ef4444" />
  <text x="310" y="315" font-family="sans-serif" font-weight="bold" font-size="14" fill="white" text-anchor="middle">!</text>
  
  <!-- Under desk Cables Hotspot -->
  <circle cx="350" cy="450" r="14" fill="%23ef4444" />
  <text x="350" y="455" font-family="sans-serif" font-weight="bold" font-size="14" fill="white" text-anchor="middle">!</text>
  
  <!-- Bookshelf Hotspot -->
  <circle cx="170" cy="240" r="14" fill="%23f97316" />
  <text x="170" y="245" font-family="sans-serif" font-weight="bold" font-size="14" fill="white" text-anchor="middle">!</text>
</svg>`;

export const livingRoomSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%" style="background-color: %23fafaf9;">
  <!-- Room Walls -->
  <rect x="50" y="50" width="700" height="500" fill="%23f5f5f4" rx="12" />
  <rect x="70" y="70" width="660" height="460" fill="%23fff" rx="8" />

  <!-- Large Artwork -->
  <rect x="250" y="100" width="300" height="150" fill="%23fed7aa" stroke="%23c2410c" stroke-width="3" rx="4" />
  <!-- Styled abstract lines in artwork -->
  <path d="M 270 200 C 350 120 450 220 530 140" fill="none" stroke="%23ea580c" stroke-width="4" stroke-linecap="round" />
  <circle cx="480" cy="140" r="15" fill="%23f97316" />

  <!-- Large Rug -->
  <ellipse cx="400" cy="460" rx="280" ry="60" fill="%23e7e5e4" />

  <!-- Comfy Sofa -->
  <rect x="150" y="320" width="500" height="120" fill="%23a8a29e" rx="16" />
  <rect x="180" y="340" width="440" height="80" fill="%2378716c" rx="8" />
  <!-- Sofa Cushions -->
  <rect x="190" y="300" width="60" height="50" fill="%23e7e5e4" rx="4" transform="rotate(-10 190 300)" />
  <rect x="550" y="300" width="60" height="50" fill="%23e7e5e4" rx="4" transform="rotate(12 550 300)" />
  
  <!-- Coffee Table (Messy) -->
  <ellipse cx="400" cy="450" rx="150" ry="40" fill="%23d6d3d1" stroke="%23a8a29e" stroke-width="2" />
  <line x1="300" y1="465" x2="300" y2="520" stroke="%2378716c" stroke-width="6" />
  <line x1="500" y1="465" x2="500" y2="520" stroke="%2378716c" stroke-width="6" />
  <line x1="400" y1="475" x2="400" y2="530" stroke="%2378716c" stroke-width="6" />
  
  <!-- Messy coffee table items -->
  <!-- Unstacked magazines -->
  <rect x="310" y="435" width="50" height="20" fill="%233b82f6" rx="1" transform="rotate(-15 310 435)" stroke="%23fff" />
  <rect x="330" y="438" width="52" height="18" fill="%23ef4444" rx="1" transform="rotate(5 330 438)" stroke="%23fff" />
  <rect x="325" y="430" width="48" height="22" fill="%23eab308" rx="1" transform="rotate(-5 325 430)" stroke="%23fff" />
  <!-- Multiple remote controls scattered -->
  <rect x="420" y="435" width="25" height="10" fill="%231e293b" rx="2" transform="rotate(25 420 435)" />
  <rect x="450" y="440" width="22" height="10" fill="%23334155" rx="2" transform="rotate(-10 450 440)" />
  <rect x="435" y="445" width="24" height="9" fill="%230f172a" rx="2" transform="rotate(40 435 445)" />

  <!-- Scattered Toys on Rug (Hotspot) -->
  <!-- Toy Building Blocks -->
  <rect x="220" y="475" width="15" height="15" fill="%23ef4444" />
  <rect x="238" y="470" width="25" height="12" fill="%233b82f6" />
  <circle cx="210" cy="490" r="8" fill="%23eab308" />
  <!-- Plush toy -->
  <circle cx="580" cy="460" r="12" fill="%23f472b6" />
  <circle cx="572" cy="455" r="5" fill="%23f472b6" />
  <circle cx="588" cy="455" r="5" fill="%23f472b6" />
  <rect x="572" y="468" width="16" height="10" fill="%23f472b6" rx="4" />

  <!-- Stray Mug and Snack plate on Floor -->
  <rect x="520" y="485" width="12" height="18" fill="%23cbd5e1" rx="1" />
  <ellipse cx="505" cy="495" rx="15" ry="5" fill="%23ffffff" stroke="%23cbd5e1" />

  <!-- Floating Red Alert Badges for Clutter Hotspots -->
  <!-- Coffee Table Hotspot -->
  <circle cx="360" cy="425" r="14" fill="%23ef4444" />
  <text x="360" y="430" font-family="sans-serif" font-weight="bold" font-size="14" fill="white" text-anchor="middle">!</text>

  <!-- Toys Hotspot -->
  <circle cx="240" cy="460" r="14" fill="%23f97316" />
  <text x="240" y="465" font-family="sans-serif" font-weight="bold" font-size="14" fill="white" text-anchor="middle">!</text>

  <!-- Floor Mug/Plate Hotspot -->
  <circle cx="510" cy="475" r="14" fill="%23f97316" />
  <text x="510" y="480" font-family="sans-serif" font-weight="bold" font-size="14" fill="white" text-anchor="middle">!</text>
</svg>`;

export const sampleRooms: RoomAnalysis[] = [
  {
    id: "sample_home_office",
    roomName: "Home Office Chaos",
    roomType: "Home Office",
    clutterRating: 7,
    summary: "Your home office has incredible potential as a focused, creative sanctuary! Right now, the desk is acting as a landing pad for paperwork, coffee cups, and stray cables, which adds visual noise and hinders productivity. With a few smart categorization habits and cable management, we can transform this into a distraction-free work zone.",
    clutterHotspots: [
      {
        id: "hotspot_desk",
        name: "Overloaded Desk Surface",
        description: "Drowning in old receipts, notes, and unfiled mail. It occupies 80% of your active workspace, leaving almost no room for your keyboard or creative thinking.",
        severity: "high"
      },
      {
        id: "hotspot_cables",
        name: "Cable Spaghetti Under Desk",
        description: "A tangled mass of chargers, extension cords, and power bricks that gathers dust, catches your feet, and feels highly chaotic.",
        severity: "medium"
      },
      {
        id: "hotspot_shelf",
        name: "Disorganized Reference Bookshelf",
        description: "Books are stacked haphazardly, mixed with random tech gadgets and empty product packaging that should be recycled.",
        severity: "medium"
      }
    ],
    declutterSteps: [
      {
        id: "step_clear_desk",
        title: "The 15-Minute Desk Reset",
        description: "Put all loose papers, mugs, and miscellaneous items into a temporary laundry basket. Clean the desk surface with a damp cloth, and return ONLY your computer, keyboard, mouse, and one active notebook. Keep the workspace pure!",
        timeEstimate: "15 mins",
        phase: "immediate"
      },
      {
        id: "step_mail_station",
        title: "Set up an 'Incoming Mail' Station",
        description: "Designate one single physical tray or basket for incoming letters, mail, and unread papers. Label it 'INBOX'. This keeps paper from scattering across the desk. Commit to sorting it every Friday.",
        timeEstimate: "10 mins",
        phase: "immediate"
      },
      {
        id: "step_sort_paper_box",
        title: "Sort the Paper Pile Basket",
        description: "Sit down with your temporary basket of papers. Sort into 3 piles: ACTION (bills, replies), FILE (tax, contracts), and SHRED/RECYCLE. Be absolutely ruthless. If it's a receipt for lunch from 3 months ago, recycle it!",
        timeEstimate: "45 mins",
        phase: "weekend"
      },
      {
        id: "step_cable_bundle",
        title: "Bundle & Hide Cable Spaghetti",
        description: "Use Velcro ties, zip-ties, or bread twist-ties to bundle power cords together. Run them along the back legs of the desk to keep them suspended off the floor.",
        timeEstimate: "30 mins",
        phase: "immediate"
      },
      {
        id: "step_shelf_edit",
        title: "The 'One-In, One-Out' Book Edit",
        description: "Go through the bookshelf. Remove any empty boxes or electronics you no longer use. Arrange books vertically, and leave at least 10% empty space on each shelf for a light, airy look.",
        timeEstimate: "1 hour",
        phase: "weekend"
      }
    ],
    storageIdeas: [
      {
        item: "Under-desk Cable Management Tray",
        purpose: "Suspends your power strip and wires directly beneath the desk surface, keeping the floor completely clean.",
        diyAlternative: "A standard shoe box with entry/exit holes cut at each end, decorated with wrapping paper or left organic."
      },
      {
        item: "Aesthetic Desktop Letter Sorter",
        purpose: "Keeps unfiled mail vertically sorted and visible rather than stacked horizontally.",
        diyAlternative: "Cut a sturdy cereal box diagonally from top-left to middle-right to make a gorgeous, custom-styled magazine/file holder."
      },
      {
        item: "Clear Plastic Accessory Bins",
        purpose: "Stores cords, USB drives, and office supplies in drawers while keeping them perfectly sorted and visible.",
        diyAlternative: "Re-use sturdy smartphone boxes or clean tin cans to compartment drawers."
      }
    ],
    layoutTips: [
      "Position your desk at a 90-degree angle to the window. This gives you beautiful side-lit natural light without direct screen glare or back-lighting shadow.",
      "Clear your desk completely at the end of every workday. This simple 'shutdown routine' takes 2 minutes but guarantees a fresh, stress-free morning start."
    ],
    imageUrl: homeOfficeSvg,
    createdAt: "2026-07-09T14:30:00Z"
  },
  {
    id: "sample_living_room",
    roomName: "Living Room Overload",
    roomType: "Living Room",
    clutterRating: 5,
    summary: "Your living room is warm and inviting, but small items like toys, magazines, blankets, and remote controls have migrated onto the coffee table and sofa. By establishing specific 'homes' for these daily items, we can easily maintain a tidy, serene space for relaxation.",
    clutterHotspots: [
      {
        id: "hotspot_table",
        name: "Coffee Table Spillover",
        description: "Piles of old magazines, empty coffee mugs, and loose remote controls make the central table feel cluttered.",
        severity: "high"
      },
      {
        id: "hotspot_toys",
        name: "Scattered Toy Corner",
        description: "Kids or pets toys are scattered across the central rug, creating a tripping hazard and visual chaos.",
        severity: "medium"
      },
      {
        id: "hotspot_floor",
        name: "Floor Stray Mug and Plates",
        description: "A coffee mug and a small snack plate are resting directly on the floor near the sofa arm, looking neglected.",
        severity: "medium"
      }
    ],
    declutterSteps: [
      {
        id: "step_mug_clear",
        title: "Clear Flat Surfaces of Dishes",
        description: "Gather the stray mug, plates, and glasses and return them immediately to the kitchen sink or dishwasher. Establish a 'no dishes left overnight' rule.",
        timeEstimate: "5 mins",
        phase: "immediate"
      },
      {
        id: "step_table_tray",
        title: "Create a Coffee Table Tray",
        description: "Clear the coffee table completely. Wipe it down. Place a single beautiful wooden or plastic tray in the center. Put only 1 candle, 1 art book, and your remotes inside the tray. Anything not on the tray must find a home elsewhere.",
        timeEstimate: "10 mins",
        phase: "immediate"
      },
      {
        id: "step_toy_corral",
        title: "Gather Toys into a Woven Basket",
        description: "Establish a beautiful, opaque woven basket in the corner. Teach family members that all active toys are gathered into this basket at 8 PM every evening. It takes 2 minutes and restores adult peace of mind.",
        timeEstimate: "5 mins",
        phase: "immediate"
      },
      {
        id: "step_magazine_purge",
        title: "The Magazine & Mail Purge",
        description: "Go through the magazines on the table. Recycle any catalogs or issues older than 2 months. Keep only 2-3 favorite, high-quality reading options.",
        timeEstimate: "15 mins",
        phase: "immediate"
      }
    ],
    storageIdeas: [
      {
        item: "Large Opaque Wicker Toy Basket",
        purpose: "Quickly corrals children or pet toys in a way that looks like stylish decor rather than a playroom.",
        diyAlternative: "A large diaper or delivery box wrapped in a soft burlap sack or an old neutral blanket tucked inside."
      },
      {
        item: "Nested Storage Ottoman",
        purpose: "Provides comfortable foot seating while doubling as secret storage for warm throw blankets and pillows.",
        diyAlternative: "Use a sturdy wooden crate, sand the edges, paint it white or slate grey, and top it with a folded throw blanket."
      }
    ],
    layoutTips: [
      "Ensure primary walking paths have at least 2.5 feet of open space. Avoid forcing guests to squeeze between the coffee table and sofa.",
      "Float your sofa 6 inches off the wall if space permits. This small trick adds depth and makes the entire room feel larger and more organized."
    ],
    imageUrl: livingRoomSvg,
    createdAt: "2026-07-08T10:15:00Z"
  }
];
