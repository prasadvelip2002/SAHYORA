export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  gender?: string;
  languagesSpoken?: string;
  city?: string;
  role: "Customer" | "OrgMember" | "PlatformAdmin";
  preferredLanguage: "en" | "kn";
  mustChangePassword?: boolean;
  memberships: OrgMembership[];
}

export interface OrgMembership {
  organizationId: string;
  organizationName: string;
  role: "Owner" | "Admin" | "Manager" | "Staff";
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  district: string;
  state: string;
  description: string;
  imageUrl: string;
  images?: string[];
  propertiesCount: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  propertiesCount: number;
}

export interface PropertySummary {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  categoryName: string;
  categorySlug: string;
  destinationName: string;
  destinationSlug: string;
  addressLine: string;
  primaryImageUrl?: string;
  imageUrls?: string[];
  startingPrice: number;
  averageRating: number;
  reviewCount: number;
  isInstantBookable: boolean;
  amenities: string[];
  pincode?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  status?: string;
  isPublished?: boolean;
}

export interface PropertyImage {
  id: string;
  imageUrl: string;
  caption?: string;
  isPrimary: boolean;
}

export interface AccommodationUnit {
  id: string;
  name: string;
  unitType: "ExclusiveUnit" | "SharedCapacity";
  maxGuests: number;
  bedConfiguration: string;
  baseNightlyRate: number;
  totalUnits: number;
  amenities: string[];
  isActive: boolean;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  ownerResponse?: string;
  createdAtUtc: string;
}

export interface PropertyActivity {
  id: string;
  title: string;
  description?: string;
  duration: string;
  pricePerPerson: number;
  isActive: boolean;
  imageUrls?: string[];
}

export interface BookedActivityItem {
  id: string;
  propertyActivityId?: string;
  title: string;
  duration: string;
  guestsCount: number;
  pricePerPerson: number;
  totalPrice: number;
}

export interface PropertyDetail {
  id: string;
  organizationId: string;
  organizationName: string;
  name: string;
  slug: string;
  tagline?: string;
  description: string;
  addressLine: string;
  latitude: number;
  longitude: number;
  checkInTime: string;
  checkOutTime: string;
  houseRules: string;
  cancellationPolicy: string;
  isInstantBookable: boolean;
  categoryName: string;
  destinationName: string;
  amenities: string[];
  images: PropertyImage[];
  units: AccommodationUnit[];
  reviews: Review[];
  averageRating: number;
  reviewCount: number;
  officialWebsiteUrl?: string;
  contactPhone?: string;
  googlePlaceId?: string;
  googleMapsUri?: string;
  googleAttributionRequired?: boolean;
  activities?: PropertyActivity[];
}

export interface QuoteResponse {
  basePricePerNight: number;
  totalNights: number;
  subtotal: number;
  taxAmount: number;
  feesAmount: number;
  totalPayable: number;
  currency: string;
  isAvailable: boolean;
  activitiesTotal?: number;
}

export interface Booking {
  id: string;
  bookingReference: string;
  propertyId: string;
  propertyName: string;
  propertySlug: string;
  primaryImageUrl?: string;
  unitName: string;
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  totalGuests: number;
  primaryGuestName: string;
  primaryGuestEmail: string;
  primaryGuestPhone: string;
  specialRequests?: string;
  baseAmount: number;
  taxesAmount: number;
  feesAmount?: number;
  totalAmount: number;
  currency: string;
  status: "PendingPayment" | "Confirmed" | "CheckedIn" | "Completed" | "Cancelled" | "Rejected";
  bookingType: "Instant" | "RequestToBook";
  createdAtUtc: string;
  propertyLatitude?: number;
  propertyLongitude?: number;
  propertyAddress?: string;
  propertyWebsiteUrl?: string;
  propertyGoogleMapsUri?: string;
  activities?: BookedActivityItem[];
  payment?: {
    paymentReference: string;
    provider: string;
    amount: number;
    currency: string;
    status: string;
    createdAtUtc: string;
  };
}

export interface Enquiry {
  id: string;
  propertyId: string;
  propertyName: string;
  propertySlug: string;
  customerName: string;
  requestedCheckIn: string;
  requestedCheckOut: string;
  guestsCount: number;
  status: "Submitted" | "Responded" | "Accepted" | "Declined" | "Converted" | "Closed";
  createdAtUtc: string;
  messages: {
    id: string;
    senderUserId: string;
    senderName: string;
    senderRole: string;
    message: string;
    sentAtUtc: string;
  }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  linkUrl?: string;
  isRead: boolean;
  createdAtUtc: string;
}
