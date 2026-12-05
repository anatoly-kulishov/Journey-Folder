export type Id = string;

/** Calendar date YYYY-MM-DD */
export type IsoDate = string;

export type Money = {
  amount: number;
  currency: string;
};

export type Traveler = {
  id: Id;
  name: string;
  /** Full passport numbers are out of MVP; expiry only if needed. */
  passportExpiry?: IsoDate;
};

export type PlaceTag = "food" | "coffee" | "sight" | "day" | "other" | "link";

export type Place = {
  id: Id;
  title: string;
  mapsUrl?: string;
  area?: string;
  tag: PlaceTag;
  notes?: string;
};

export type StayStatus = "candidate" | "booked";

export type Stay = {
  id: Id;
  title: string;
  dateFrom?: IsoDate;
  dateTo?: IsoDate;
  url?: string;
  status: StayStatus;
  priceHint?: Money;
  bookingRef?: string;
  address?: string;
  phone?: string;
  notes?: string;
  /** Explicit opt-in for partner snapshot */
  includeAddressInPartnerSnapshot?: boolean;
};

export type CityStay = {
  id: Id;
  name: string;
  country?: string;
  dateFrom?: IsoDate;
  dateTo?: IsoDate;
  textWindow?: string;
  weatherNote?: string;
  note?: string;
  guideUrl?: string;
  stays: Stay[];
  places: Place[];
  sortOrder: number;
};

export type TransportKind = "flight" | "train" | "bus" | "car" | "other";

export type Transport = {
  id: Id;
  kind: TransportKind;
  title: string;
  fromLabel: string;
  toLabel: string;
  date?: IsoDate;
  time?: string;
  pnr?: string;
  orderRef?: string;
  url?: string;
  status: "needed" | "booked";
  fromCityId?: Id;
  toCityId?: Id;
};

export type DocRuleKind =
  | "visa"
  | "prearrival"
  | "tdac"
  | "insurance"
  | "passport_rule"
  | "limit"
  | "other";

export type DocRule = {
  id: Id;
  kind: DocRuleKind;
  title: string;
  deadline?: IsoDate;
  validUntil?: IsoDate;
  url?: string;
  officialCheckedAt?: IsoDate;
  notes?: string;
};

export type OpenStage = "before_departure" | "in_city" | "before_next_city";

export type OpenItem = {
  id: Id;
  title: string;
  status: "open" | "done";
  priority: number;
  deadline?: IsoDate;
  stage?: OpenStage;
  cityStayId?: Id;
  legId?: Id;
  url?: string;
  notes?: string;
  sortOrder: number;
};

export type CopyPin = {
  id: Id;
  label: string;
  value: string;
};

export type Trip = {
  id: Id;
  title: string;
  dateFrom?: IsoDate;
  dateTo?: IsoDate;
  lastModified: string;
  travelers: Traveler[];
  cities: CityStay[];
  openItems: OpenItem[];
  transports: Transport[];
  docRules: DocRule[];
  copyPins: CopyPin[];
  appsNote?: string;
  foodNote?: string;
  homeCurrency: string;
  /** Optional single manual rate: 1 foreign = fxRate home */
  fxForeignCurrency?: string;
  fxRate?: number;
  fxUpdatedAt?: string;
};

export type TripFile = {
  version: 1;
  trips: Trip[];
  activeTripId: string | null;
  storageStamp: number;
};

export type PartnerSnapshotOptions = {
  includeBookedStayAddress: boolean;
  exportedAt: string;
};

export type UrlIntakeKind = "stay" | "place" | "transport" | "link";

export type UrlIntakeHint = {
  kind: UrlIntakeKind;
  title: string;
  transportKind?: TransportKind;
  placeTag?: PlaceTag;
};
