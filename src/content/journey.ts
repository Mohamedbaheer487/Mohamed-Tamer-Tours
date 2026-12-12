/**
 * Structural itinerary data. All visible text lives in /messages/<locale>.json
 * under "stops", "days" and "places", keyed by the ids below.
 */
export type StopKind = "included" | "optional" | "upgrade" | "rest" | "transfer";
export type DayId = "d1" | "d2" | "d3";

export interface Stop {
  id: string;
  time: string;
  kind: StopKind;
  image?: ImageKey;
  place?: PlaceId;
  hasDetails?: boolean;
}

export type ImageKey =
  | "gizaGolden" | "gizaDusk" | "giza" | "sphinx" | "gemInterior" | "tutankhamun" | "tutankhamunGallery"
  | "coptic" | "copticQuarter" | "khan" | "khanLanterns" | "saqqara" | "saqqaraWide" | "memphisGarden"
  | "felucca" | "cuisine";

export const days: { id: DayId; n: 1 | 2 | 3; hero: ImageKey; accent: string; stops: Stop[] }[] = [
  {
    id: "d1", n: 1, hero: "gizaGolden", accent: "#b48a4a",
    stops: [
      { id: "pickup1", time: "08:30", kind: "transfer" },
      { id: "giza", time: "09:00", kind: "included", image: "giza", place: "giza", hasDetails: true },
      { id: "sphinx", time: "10:45", kind: "included", image: "sphinx", place: "sphinx", hasDetails: true },
      { id: "khufu", time: "11:15", kind: "optional", hasDetails: true },
      { id: "brunch1", time: "12:30", kind: "upgrade" },
      { id: "gem", time: "13:30", kind: "included", image: "gemInterior", place: "gem", hasDetails: true },
      { id: "dinner1", time: "17:30", kind: "upgrade" },
    ],
  },
  {
    id: "d2", n: 2, hero: "khan", accent: "#7f5a3c",
    stops: [
      { id: "citadel", time: "09:30", kind: "included", place: "citadel", hasDetails: true },
      { id: "coptic", time: "11:45", kind: "included", image: "coptic", place: "coptic", hasDetails: true },
      { id: "nmec", time: "13:30", kind: "included", place: "nmec", hasDetails: true },
      { id: "brunch2", time: "15:30", kind: "upgrade" },
      { id: "khan", time: "17:00", kind: "included", image: "khan", place: "khan", hasDetails: true },
      { id: "evening2", time: "19:00", kind: "upgrade" },
    ],
  },
  {
    id: "d3", n: 3, hero: "felucca", accent: "#9a6b45",
    stops: [
      { id: "transfer3", time: "08:30", kind: "transfer" },
      { id: "saqqara", time: "09:30", kind: "included", image: "saqqara", place: "saqqara", hasDetails: true },
      { id: "memphis", time: "11:30", kind: "included", image: "memphisGarden", place: "memphis", hasDetails: true },
      { id: "brunch3", time: "12:30", kind: "upgrade" },
      { id: "hotel3", time: "13:30", kind: "rest" },
      { id: "felucca", time: "18:00", kind: "included", image: "felucca", place: "nile", hasDetails: true },
    ],
  },
];

export type PlaceId =
  | "giza" | "sphinx" | "gem" | "citadel" | "coptic" | "nmec" | "khan" | "muizz" | "saqqara" | "memphis" | "nile";

/** Real-world coordinates (WGS84). The Nile marker is indicative only. */
export const places: { id: PlaceId; day: 1 | 2 | 3; lat: number; lng: number; image?: ImageKey; stop: string; approx?: boolean }[] = [
  { id: "giza", day: 1, lat: 29.9792, lng: 31.1342, image: "giza", stop: "giza" },
  { id: "sphinx", day: 1, lat: 29.9753, lng: 31.1376, image: "sphinx", stop: "sphinx" },
  { id: "gem", day: 1, lat: 29.9946, lng: 31.1196, image: "gemInterior", stop: "gem" },
  { id: "citadel", day: 2, lat: 30.0287, lng: 31.2599, stop: "citadel" },
  { id: "coptic", day: 2, lat: 30.0053, lng: 31.2301, image: "coptic", stop: "coptic" },
  { id: "nmec", day: 2, lat: 30.0081, lng: 31.248, stop: "nmec" },
  { id: "khan", day: 2, lat: 30.0477, lng: 31.2623, image: "khan", stop: "khan" },
  { id: "muizz", day: 2, lat: 30.0508, lng: 31.2617, image: "khanLanterns", stop: "khan" },
  { id: "saqqara", day: 3, lat: 29.8713, lng: 31.2165, image: "saqqara", stop: "saqqara" },
  { id: "memphis", day: 3, lat: 29.8447, lng: 31.2504, image: "memphisGarden", stop: "memphis" },
  { id: "nile", day: 3, lat: 30.035, lng: 31.229, image: "felucca", stop: "felucca", approx: true },
];
