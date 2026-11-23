/* Athwala – work categories and icons.
   The admin panel adds more categories; these are the starting set.
   Each icon is a 24×24 stroke path. */

export const ICONS = {
  house: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5",
  mason: "M3 5h18v14H3zM3 12h18M9 5v7M15 12v7",
  carpenter: "M14.5 3.5l6 6-2.5 2.5-6-6zM12 6L3.5 14.5l3 3 8.5-8.5M5 16l-2 5 5-2",
  tree: "M12 22v-5M12 2l6 8h-3l4 6H5l4-6H6z",
  coconut: "M11 22c0-6 1-10 3-13M14 9C11 6 7 6 4 9M14 9c3-2 6-2 7 1M14 9c0-3-2-5-5-6M14 9c2-2 2-5 0-7",
  tractor: "M3 17a3.5 3.5 0 107 0 3.5 3.5 0 10-7 0M16 18a2 2 0 104 0 2 2 0 10-4 0M6.5 13.5V6h6l2 6h4.5v4M12.5 6v6h2M10 17h6",
  paddy: "M12 21V9M12 14c-3 0-5-2-5-5 3 0 5 2 5 5zM12 11c3 0 5-2 5-5-3 0-5 2-5 5zM3 21h18",
  grass: "M3 21h18M6 21c0-4-1-7-3-9M10 21c0-5 1-9 4-12M15 21c0-3 2-6 6-7",
  electric: "M13 2L4 14h7l-1 8 9-12h-7z",
  plumb: "M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z",
  paint: "M4 4h13v5H4zM17 6.5h3v5.5h-8v3M11 15h2v6h-2z",
  clean: "M15 3l-4 9M6 12h9l2 9H4zM9 16v5M13 16v5",
  well: "M4 10h16M6 10v10h12V10M8 10V6h8v4M12 3v3M10 14h4",
  mechanic: "M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
  driver: "M5 17h14v-5l-2-5H7l-2 5zM5 17v2M19 17v2M7.5 14h.01M16.5 14h.01M5 12h14",
  cook: "M6 13h12v6a2 2 0 01-2 2H8a2 2 0 01-2-2zM4 13h16M9 9c0-2 1-2 1-4M13 9c0-2 1-2 1-4",
  move: "M3 7h11v10H3zM14 10h4l3 3v4h-7M6 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z",
  tool: "M4 20l7-7M14 4l6 6-4 4-6-6zM9 9l6 6"
};

export const COLORS = ["#0f7a4f", "#1f6feb", "#b25e00", "#8a1a8a", "#c0392b", "#0e7490", "#4d7c0f", "#a16207", "#be185d", "#4338ca", "#334155", "#047857"];

export const DEFAULT_CATEGORIES = [
  { id: "house", icon: "house", color: "#be185d", en: "Housework", si: "ගෙදර වැඩ", ta: "வீட்டு வேலை" },
  { id: "mason", icon: "mason", color: "#b25e00", en: "Mason", si: "මේසන් වැඩ", ta: "கொத்தனார்" },
  { id: "carpenter", icon: "carpenter", color: "#a16207", en: "Carpentry", si: "වඩු වැඩ", ta: "தச்சு வேலை" },
  { id: "tree", icon: "tree", color: "#047857", en: "Tree cutting", si: "ගස් කපන්න", ta: "மரம் வெட்டுதல்" },
  { id: "coconut", icon: "coconut", color: "#4d7c0f", en: "Coconut plucking", si: "පොල් කඩන්න", ta: "தேங்காய் பறித்தல்" },
  { id: "tractor", icon: "tractor", color: "#c0392b", en: "Tractor", si: "ට්‍රැක්ටර්", ta: "டிராக்டர்" },
  { id: "paddy", icon: "paddy", color: "#0f7a4f", en: "Paddy ploughing", si: "කුඹුරු හාන්න", ta: "வயல் உழுதல்" },
  { id: "grass", icon: "grass", color: "#15803d", en: "Grass cutting", si: "තණකොළ කපන්න", ta: "புல் வெட்டுதல்" },
  { id: "electric", icon: "electric", color: "#4338ca", en: "Electrician", si: "විදුලි කාර්මික", ta: "மின் வேலை" },
  { id: "plumb", icon: "plumb", color: "#1f6feb", en: "Plumber", si: "ජල නල කාර්මික", ta: "குழாய் வேலை" },
  { id: "paint", icon: "paint", color: "#8a1a8a", en: "Painting", si: "තීන්ත ආලේප", ta: "பெயிண்டிங்" },
  { id: "clean", icon: "clean", color: "#0e7490", en: "Cleaning", si: "පිරිසිදු කිරීම", ta: "சுத்தம் செய்தல்" },
  { id: "well", icon: "well", color: "#334155", en: "Well digging", si: "ළිං කැපීම", ta: "கிணறு தோண்டுதல்" },
  { id: "mechanic", icon: "mechanic", color: "#475569", en: "Mechanic", si: "මෙකැනික්", ta: "மெக்கானிக்" }
];
