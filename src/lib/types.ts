export type Hygiene = "clean" | "okay" | "skip";
export type Rush = "quiet" | "busy" | "packed";
export type Seating = "standing" | "stools" | "seating";
export type Tier = "taster" | "regular" | "streetcred" | "legend";
export type HoursSlot = "morning" | "afternoon" | "evening" | "latenight";

export type Category =
  | "chaat"
  | "panipuri"
  | "momos"
  | "dosa"
  | "bajji"
  | "chai"
  | "juice"
  | "sweets"
  | "chinese"
  | "corn";

export type HygieneCue = "covered" | "water" | "gloves" | "bin";

export interface Dish {
  id: string;
  name: string;
  price: number;
}

export interface Vendor {
  id: string;
  name: string;
  landmark: string;
  area: string;
  lat: number;
  lng: number;
  category: Category;
  photo: string;
  dishes: Dish[];
  /** Usual opening hours in 24h decimal, e.g. 16.5 = 4:30pm. close may exceed 24. */
  opens: number;
  closes: number;
  seating: Seating;
  scooterParking: boolean;
  cues: HygieneCue[];
  since?: number;
  story?: { text: string; by: string };
  reels?: number;
  addedBy?: string;
  createdAt: number;
  userAdded?: boolean;
}

export interface Rating {
  id: string;
  vendorId: string;
  dishId?: string;
  stars: number;
  hygiene?: Hygiene;
  tags?: string[];
  by: string; // person id
  createdAt: number;
  secondsToRate?: number;
  photo?: string;
}

/** A detected visit. Drives the "How was it?" nudge after you've eaten. */
export interface Visit {
  id: string;
  vendorId: string;
  at: number;
  source: "checkin" | "directions" | "nearby" | "demo";
  notifyAt: number;
  notified?: boolean;
  closed?: boolean; // rated or dismissed
}

/** A food walk: an ordered crawl of stalls, made by Street Cred members. */
export interface Walk {
  id: string;
  title: string;
  blurb: string;
  by: string;
  stops: string[];
  color: string;
  createdAt: number;
}

export interface Sighting {
  vendorId: string;
  by: string;
  createdAt: number;
  rush?: Rush;
}

export interface Person {
  id: string;
  name: string;
  tier: Tier;
}
