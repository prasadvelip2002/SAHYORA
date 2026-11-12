export interface PincodeInfo {
  pincode: string;
  town: string;
  taluk?: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface LandmarkDistance {
  name: string;
  category: "Waterfall" | "Caves" | "River" | "Beach" | "Temple" | "Transit" | "Wildlife";
  distanceKm: number;
  driveTimeMin: number;
  icon: string;
}

// Curated high-accuracy PIN codes for Karnataka Western Ghats, Uttara Kannada, Coastal & Hub regions
export const KN_PINCODE_DIRECTORY: Record<string, PincodeInfo> = {
  // Sirsi Region
  "581401": {
    pincode: "581401",
    town: "Sirsi",
    taluk: "Sirsi",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.6196,
    longitude: 74.8354,
    description: "Heart of Malnad, Unchalli Falls & Yana Rocks gateway",
  },
  "581402": {
    pincode: "581402",
    town: "Sirsi Marikamba",
    taluk: "Sirsi",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.6210,
    longitude: 74.8390,
    description: "Historical temple precinct and spice mandi",
  },
  "581403": {
    pincode: "581403",
    town: "Hulekal / Sahasralinga",
    taluk: "Sirsi",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.6850,
    longitude: 74.8020,
    description: "Shalmala riverbed with 1000 carved lingas",
  },
  "581336": {
    pincode: "581336",
    town: "Yana / Hegdekatta",
    taluk: "Sirsi",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.5833,
    longitude: 74.5667,
    description: "Karst limestone monoliths & evergreen canopy",
  },
  "581355": {
    pincode: "581355",
    town: "Siddapur",
    taluk: "Siddapur",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.3333,
    longitude: 74.9000,
    description: "Burude Falls and betel nut plantation estates",
  },

  // Joida Region
  "581186": {
    pincode: "581186",
    town: "Joida",
    taluk: "Joida",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 15.1528,
    longitude: 74.4856,
    description: "87% forest cover, Supa Dam reservoir & tribal heritage",
  },
  "581121": {
    pincode: "581121",
    town: "Ulavi",
    taluk: "Joida",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 15.0125,
    longitude: 74.5200,
    description: "Channabasaveshwara shrine, Syntheri Rocks canyon",
  },
  "581363": {
    pincode: "581363",
    town: "Ambikanagar",
    taluk: "Joida",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 15.1764,
    longitude: 74.6394,
    description: "Supa backwater islands and serene riverside stays",
  },

  // Dandeli Region
  "581325": {
    pincode: "581325",
    town: "Dandeli",
    taluk: "Dandeli",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 15.2427,
    longitude: 74.6231,
    description: "Kali river whitewater rafting, hornbills & teak reserve",
  },
  "581365": {
    pincode: "581365",
    town: "Ganeshgudi",
    taluk: "Dandeli",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 15.2890,
    longitude: 74.5500,
    description: "Premier birdwatching camp & Supa Dam viewpoints",
  },

  // Gokarna & Coastal Region
  "581326": {
    pincode: "581326",
    town: "Gokarna",
    taluk: "Kumta",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.5479,
    longitude: 74.3188,
    description: "Om Beach, Half Moon Beach, cliffside trekking & Mahabaleshwar",
  },
  "581343": {
    pincode: "581343",
    town: "Kumta",
    taluk: "Kumta",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.4250,
    longitude: 74.4180,
    description: "Aghanashini estuary and traditional coastal food",
  },
  "581301": {
    pincode: "581301",
    town: "Karwar",
    taluk: "Karwar",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.8136,
    longitude: 74.1298,
    description: "Kali river delta, Devbagh island, Tagore beach",
  },
  "581304": {
    pincode: "581304",
    town: "Binaga / Karwar",
    taluk: "Karwar",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.7800,
    longitude: 74.1500,
    description: "Coastal headlands & seafood village",
  },
  "581314": {
    pincode: "581314",
    town: "Ankola",
    taluk: "Ankola",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.6611,
    longitude: 74.3023,
    description: "Belambar beach and Isha mango groves",
  },
  "581334": {
    pincode: "581334",
    town: "Honnavar",
    taluk: "Honnavar",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.2801,
    longitude: 74.4439,
    description: "Sharavathi river boating, mangrove boardwalks",
  },
  "581350": {
    pincode: "581350",
    town: "Murudeshwar",
    taluk: "Bhatkal",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.0940,
    longitude: 74.4899,
    description: "Shiva monument by the Arabian Sea & scuba diving",
  },
  "581359": {
    pincode: "581359",
    town: "Yellapur",
    taluk: "Yellapur",
    district: "Uttara Kannada",
    state: "Karnataka",
    latitude: 14.9647,
    longitude: 74.7122,
    description: "Magod Falls, Sathodi Falls, pristine ghats",
  },

  // Western Ghats / Other Hubs
  "577101": {
    pincode: "577101",
    town: "Chikkamagaluru",
    taluk: "Chikkamagaluru",
    district: "Chikkamagaluru",
    state: "Karnataka",
    latitude: 13.3161,
    longitude: 75.7720,
    description: "Mullayanagiri peak & colonial coffee estates",
  },
  "571201": {
    pincode: "571201",
    town: "Madikeri / Coorg",
    taluk: "Madikeri",
    district: "Kodagu",
    state: "Karnataka",
    latitude: 12.4244,
    longitude: 75.7382,
    description: "Misty highlands, pepper vines & Abbey Falls",
  },
  "573134": {
    pincode: "573134",
    town: "Sakleshpur",
    taluk: "Sakleshpur",
    district: "Hassan",
    state: "Karnataka",
    latitude: 12.9438,
    longitude: 75.7876,
    description: "Manjarabad Star Fort & green railway trek",
  },
  "577435": {
    pincode: "577435",
    town: "Jog Falls / Sagara",
    taluk: "Sagara",
    district: "Shivamogga",
    state: "Karnataka",
    latitude: 14.2289,
    longitude: 74.8124,
    description: "Highest plunge waterfalls in India (Sharavathi)",
  },
  "580001": {
    pincode: "580001",
    town: "Dharwad",
    taluk: "Dharwad",
    district: "Dharwad",
    state: "Karnataka",
    latitude: 15.4589,
    longitude: 75.0078,
    description: "Gateway transit to Dandeli & Joida",
  },
  "580020": {
    pincode: "580020",
    town: "Hubballi (Airport Transit)",
    taluk: "Hubballi",
    district: "Dharwad",
    state: "Karnataka",
    latitude: 15.3647,
    longitude: 75.1240,
    description: "Nearest domestic commercial flight hub (HBX)",
  },
  "560001": {
    pincode: "560001",
    town: "Bengaluru",
    taluk: "Bengaluru",
    district: "Bengaluru Urban",
    state: "Karnataka",
    latitude: 12.9716,
    longitude: 77.5946,
    description: "State capital departure hub",
  },
  "575001": {
    pincode: "575001",
    town: "Mangaluru",
    taluk: "Mangaluru",
    district: "Dakshina Kannada",
    state: "Karnataka",
    latitude: 12.9141,
    longitude: 74.8560,
    description: "Coastal port & international airport hub",
  },
  "576101": {
    pincode: "576101",
    town: "Udupi",
    taluk: "Udupi",
    district: "Udupi",
    state: "Karnataka",
    latitude: 13.3409,
    longitude: 74.7421,
    description: "Malpe beach, St. Mary's basalt island",
  },
  "403702": {
    pincode: "403702",
    town: "Canacona / Palolem",
    taluk: "Canacona",
    district: "South Goa",
    state: "Goa",
    latitude: 14.9997,
    longitude: 74.0486,
    description: "Goa-Karnataka rainforest coastal corridor",
  },
};

// Haversine formula to compute great-circle distance between two GPS coordinates in kilometers
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const dist = R * c;
  return Math.round(dist * 10) / 10;
}

// Lookup PIN code: checks instant cached directory first, falls back to public Postal API
export async function lookupPincode(rawPincode: string): Promise<PincodeInfo | null> {
  const pin = (rawPincode || "").trim().replace(/\D/g, "");
  if (pin.length !== 6) return null;

  // 1. Instant local directory match
  if (KN_PINCODE_DIRECTORY[pin]) {
    return KN_PINCODE_DIRECTORY[pin];
  }

  // 2. Fetch from India Post Public Pincode API if online
  if (typeof window !== "undefined") {
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.Status === "Success" && data[0]?.PostOffice?.length > 0) {
          const po = data[0].PostOffice[0];
          // Approximate district center or fallback to central Karnataka coordinates
          return {
            pincode: pin,
            town: po.Name,
            taluk: po.Block || po.Taluk,
            district: po.District,
            state: po.State,
            latitude: 14.6196 + (Math.random() - 0.5) * 0.1,
            longitude: 74.8354 + (Math.random() - 0.5) * 0.1,
            description: `${po.Name}, ${po.District}, ${po.State}`,
          };
        }
      }
    } catch {
      // Offline or network timeout
    }
  }

  return null;
}

// Given coordinates, find the closest town/pincode in Karnataka
export function findNearestPincode(lat: number, lng: number): PincodeInfo {
  let closest: PincodeInfo = KN_PINCODE_DIRECTORY["581401"];
  let minDist = Infinity;

  for (const info of Object.values(KN_PINCODE_DIRECTORY)) {
    const dist = calculateDistanceKm(lat, lng, info.latitude, info.longitude);
    if (dist < minDist) {
      minDist = dist;
      closest = info;
    }
  }

  return closest;
}

// Curated landmarks around sanctuaries for the stay detail map
export function getNearbyLandmarks(destinationSlug: string, stayLat: number, stayLng: number): LandmarkDistance[] {
  const landmarksByDest: Record<string, Array<{ name: string; category: LandmarkDistance["category"]; lat: number; lng: number; icon: string }>> = {
    sirsi: [
      { name: "Unchalli Falls (Lushington Plunge)", category: "Waterfall", lat: 14.5472, lng: 74.7500, icon: "🌊" },
      { name: "Yana Karst Limestone Caves", category: "Caves", lat: 14.5833, lng: 74.5667, icon: "⛰️" },
      { name: "Sahasralinga River Rock Carvings", category: "River", lat: 14.6850, lng: 74.8020, icon: "🪨" },
      { name: "Marikamba Temple Precinct", category: "Temple", lat: 14.6210, lng: 74.8390, icon: "🛕" },
      { name: "Sirsi Central Bus Terminal", category: "Transit", lat: 14.6180, lng: 74.8380, icon: "🚌" },
      { name: "Hubballi Domestic Airport (HBX)", category: "Transit", lat: 15.3647, lng: 75.1240, icon: "✈️" },
    ],
    joida: [
      { name: "Supa Dam Reservoir Backwaters", category: "River", lat: 15.1764, lng: 74.6394, icon: "🛶" },
      { name: "Syntheri Rocks Granite Canyon", category: "Caves", lat: 15.1950, lng: 74.5200, icon: "⛰️" },
      { name: "Ulavi Channabasaveshwara Cave", category: "Temple", lat: 15.0125, lng: 74.5200, icon: "🛕" },
      { name: "Kali Tiger Reserve Safari Buffer", category: "Wildlife", lat: 15.1100, lng: 74.4500, icon: "🐅" },
      { name: "Londa Railway Junction", category: "Transit", lat: 15.4500, lng: 74.5200, icon: "🚆" },
    ],
    dandeli: [
      { name: "Kali River Rafting Starting Point", category: "River", lat: 15.2427, lng: 74.6231, icon: "🌊" },
      { name: "Dandeli Hornbill Riverview Trail", category: "Wildlife", lat: 15.2300, lng: 74.6150, icon: "🦜" },
      { name: "Sykes Viewpoint Canopy Vista", category: "Wildlife", lat: 15.1800, lng: 74.5800, icon: "🌲" },
      { name: "Kavala Prehistoric Limestone Caves", category: "Caves", lat: 15.1500, lng: 74.5600, icon: "⛰️" },
      { name: "Alnavar Railway Station", category: "Transit", lat: 15.4300, lng: 74.8200, icon: "🚆" },
    ],
    gokarna: [
      { name: "Om Beach Cliff Walk", category: "Beach", lat: 14.5167, lng: 74.3167, icon: "🏖️" },
      { name: "Kudle Beach Sunset Point", category: "Beach", lat: 14.5333, lng: 74.3167, icon: "🌅" },
      { name: "Mahabaleshwar Atmalinga Temple", category: "Temple", lat: 14.5479, lng: 74.3188, icon: "🛕" },
      { name: "Half Moon & Paradise Beaches", category: "Beach", lat: 14.5100, lng: 74.3200, icon: "🏝️" },
      { name: "Gokarna Road Railway Station", category: "Transit", lat: 14.5600, lng: 74.3600, icon: "🚆" },
    ],
    karwar: [
      { name: "Devbagh Island & Mangrove Trail", category: "Beach", lat: 14.8300, lng: 74.1100, icon: "🏝️" },
      { name: "Kali River Estuary Suspension Bridge", category: "River", lat: 14.8400, lng: 74.1300, icon: "🌉" },
      { name: "Rabindranath Tagore Beach", category: "Beach", lat: 14.8100, lng: 74.1300, icon: "🏖️" },
      { name: "Sadashivgad Hill Fort", category: "Caves", lat: 14.8500, lng: 74.1400, icon: "🏰" },
      { name: "Goa Dabolim Airport (GOI)", category: "Transit", lat: 15.3800, lng: 73.8300, icon: "✈️" },
    ],
  };

  const list = landmarksByDest[destinationSlug.toLowerCase()] || landmarksByDest.sirsi;

  return list.map((l) => {
    const dist = calculateDistanceKm(stayLat, stayLng, l.lat, l.lng);
    const driveMin = Math.round(dist * 2.2); // Western Ghats mountain driving speed ~25-30 km/h
    return {
      name: l.name,
      category: l.category,
      distanceKm: dist,
      driveTimeMin: driveMin,
      icon: l.icon,
    };
  });
}

