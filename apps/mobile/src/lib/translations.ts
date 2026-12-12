export type Language = "en" | "kn";

export function toKannadaDigits(input: number | string | undefined | null): string {
  if (input === undefined || input === null) return "";
  const kannadaDigits = ["೦", "೧", "೨", "೩", "೪", "೫", "೬", "೭", "೮", "೯"];
  return String(input).replace(/[0-9]/g, (digit) => kannadaDigits[parseInt(digit, 10)]);
}

export interface Translations {
  brand: {
    name: string;
    tagline: string;
    subtagline: string;
  };
  nav: {
    home: string;
    explore: string;
    destinations: string;
    experiences: string;
    activities: string;
    listProperty: string;
    about: string;
    signIn: string;
    signOut: string;
    myBookings: string;
    savedStays: string;
    enquiries: string;
    profile: string;
    ownerPortal: string;
    adminPortal: string;
    notifications: string;
    hostCta: string;
    savedStaysTooltip: string;
  };
  hero: {
    title: string;
    subtitle: string;
    destinationPlaceholder: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    searchButton: string;
    guestCount: (count: number) => string;
  };
  searchWidget: {
    destination: string;
    destinationPlaceholder: string;
    exploreGhats: string;
    karnataka: string;
    checkIn: string;
    checkOut: string;
    nights: (n: number) => string;
    guests: string;
    guestCount: (n: number) => string;
    selectTravelers: string;
    adults: string;
    adultsDesc: string;
    children: string;
    childrenDesc: string;
    done: string;
    discoverStays: string;
    discoverWesternGhatsStays: string;
    destinations: Array<{
      name: string;
      district: string;
      slug: string;
      badge: string;
      highlight: string;
    }>;
  };
  home: {
    heroBadge: string;
    heroHeadline1: string;
    heroHeadline2: string;
    heroSubtitle: string;
    quickSearch: string;
    quickChips: Array<{ label: string; href: string }>;
    pillars: {
      vettedTitle: string;
      vettedDesc: string;
      dateLockTitle: string;
      dateLockDesc: string;
      directHostTitle: string;
      directHostDesc: string;
      transparentPricingTitle: string;
      transparentPricingDesc: string;
    };
    curatedCategories: {
      badge: string;
      title: string;
      viewAll: string;
      items: Array<{
        title: string;
        subtitle: string;
        slug: string;
        href: string;
        badge: string;
      }>;
    };
    featuredSection: {
      badge: string;
      title: string;
      tabs: Array<{ id: string; label: string }>;
      noStaysTitle: string;
      noStaysDesc: string;
      resetFilter: string;
      exploreAll: string;
    };
    destinationsSection: {
      badge: string;
      title: string;
      subtitle: string;
      exploreBtn: string;
      launchCenter: string;
      items: Array<{
        name: string;
        district: string;
        slug: string;
        tagline: string;
        description: string;
        propertiesCount: string;
        isLaunchHub: boolean;
      }>;
    };
    experiencesSection: {
      badge: string;
      title: string;
      subtitle: string;
      staysWithExp: string;
      items: Array<{
        title: string;
        location: string;
        duration: string;
        intensity: string;
        description: string;
        badge: string;
      }>;
    };
    reviewsSection: {
      badge: string;
      title: string;
      subtitle: string;
      items: Array<{
        guestName: string;
        origin: string;
        stayName: string;
        rating: number;
        date: string;
        comment: string;
      }>;
    };
    hostBanner: {
      badge: string;
      title: string;
      description: string;
      listBtn: string;
      pmsLoginBtn: string;
    };
    faqSection: {
      badge: string;
      title: string;
      items: Array<{
        q: string;
        a: string;
      }>;
    };
  };
  propertyCard: {
    instantLock: string;
    verifiedReviews: (count: number) => string;
    inPersonVetted: string;
    moreAmenities: (count: number) => string;
    startingRate: string;
    perNight: string;
    exploreStay: string;
    karnataka: string;
  };
  destinations: {
    title: string;
    subtitle: string;
    staysAvailable: (count: number) => string;
    exploreDestination: string;
  };
  stays: {
    featuredTitle: string;
    featuredSubtitle: string;
    startingFrom: string;
    perNight: string;
    instantBook: string;
    requestToBook: string;
    viewDetails: string;
    bookNow: string;
    verifiedStay: string;
    noStaysFound: string;
    reviewsCount: (count: number) => string;
    taxIncluded: string;
  };
  categories: {
    title: string;
    subtitle: string;
    allCategories: string;
  };
  booking: {
    summaryTitle: string;
    nightlyRate: string;
    nights: string;
    subtotal: string;
    taxes: string;
    fees: string;
    total: string;
    guestDetails: string;
    fullName: string;
    email: string;
    phone: string;
    specialRequests: string;
    confirmAndPay: string;
    confirmRequest: string;
    status: {
      confirmed: string;
      pendingPayment: string;
      checkedIn: string;
      completed: string;
      cancelled: string;
      rejected: string;
    };
  };
  enquiry: {
    title: string;
    messagePrompt: string;
    sendEnquiry: string;
    submittedSuccess: string;
  };
  onboarding: {
    welcomeTitle: string;
    welcomeSubtitle: string;
    guideBadge: string;
    tagLaunch: string;
    tagPricing: string;
    tagBooking: string;
    tagVouchers: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
    getStarted: string;
    next: string;
    skip: string;
  };
  footer: {
    aboutText: string;
    quickLinks: string;
    contact: string;
    copyright: string;
    joidaFocus: string;
    forestBadge: string;
    vettedBadge: string;
    destinationsTitle: string;
    stayTypesTitle: string;
    hostTitle: string;
    allSanctuaries: string;
    terms: string;
    privacy: string;
    support: string;
    destinationsList: {
      joida: string;
      joidaHub: string;
      dandeli: string;
      gokarna: string;
      karwar: string;
    };
    stayTypesList: {
      cottages: string;
      homestays: string;
      glamping: string;
      instantStays: string;
      experiences: string;
    activities: string;
    };
  };
  auth: {
    welcomeBack: string;
    joinAavora: string;
    signInSubtitle: string;
    joinSubtitle: string;
    quickDemo: string;
    signInTab: string;
    createAccountTab: string;
    email: string;
    password: string;
    fullName: string;
    phone: string;
    accountRole: string;
    roleGuest: string;
    roleHost: string;
    signInButton: string;
    createAccountButton: string;
    noAccount: string;
    haveAccount: string;
    signingIn: string;
    creatingAccount: string;
    continueWithGoogle: string;
    signingInWithGoogle: string;
    googleSubtitle: string;
    googleHelper: string;
  };
  explorePage: {
    badge: string;
    title: string;
    showingResults: (count: number) => string;
    filters: string;
    sort: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortNewest: string;
    refineSearch: string;
    clearAll: string;
    destinationFilter: string;
    allDestinations: string;
    categoryFilter: string;
    allCategories: string;
    priceRange: string;
    minPrice: string;
    maxPrice: string;
    instantBookingOnly: string;
    amenities: string;
    noResultsTitle: string;
    noResultsDesc: string;
    resetFilters: string;
  };
  stayDetail: {
    backToExplore: string;
    verifiedBadge: string;
    directInquiry: string;
    primaryView: string;
    secondaryView: (num: number) => string;
    atmosphereHeritage: string;
    aboutTitle: string;
    amenitiesTitle: string;
    selectAccommodation: string;
    availableUnits: (count: number) => string;
    perNightTax: string;
    policiesTitle: string;
    arrivalDeparture: string;
    checkInTime: string;
    checkOutTime: string;
    cancellationProtocol: string;
    ecoGuidelines: string;
    guestReviewsTitle: string;
    guestReviewsSubtitle: string;
    noReviewsYet: string;
    hostResponse: string;
    directRate: string;
    perNight: string;
    checkInLabel: string;
    checkOutLabel: string;
    travelersLabel: string;
    travelerOption: (count: number) => string;
    verifyingInventory: string;
    taxBreakdown: string;
    totalPayable: string;
    lockingInventory: string;
    reserveInstantly: string;
    requestReservation: string;
    concurrencyNotice: string;
    nightsTotal: (count: number) => string;
    reserveNow: string;
    requestStay: string;
    inquiryModalTitle: (name: string) => string;
    inquiryModalDesc: string;
    inquirySuccessMsg: string;
    inquiryPlaceholder: string;
    cancel: string;
    sendInquiry: string;
  };
  myBookings: {
    title: string;
    subtitle: string;
    loading: string;
    signInPromptTitle: string;
    signInPromptSubtitle: string;
    signInButton: string;
    statusConfirmed: string;
    statusCompleted: string;
    statusPending: string;
    statusCancelled: string;
    noBookingsTitle: string;
    noBookingsSubtitle: string;
    exploreButton: string;
    refLabel: string;
    viewVoucher: string;
    cancelButton: string;
    cancelling: string;
    cancelPrompt: string;
    reviewModalTitle: string;
    reviewRating: string;
    reviewPlaceholder: string;
    reviewSubmit: string;
    reviewSubmitting: string;
    reviewSuccess: string;
    close: string;
  };
  voucherPage: {
    backLink: string;
    printPass: string;
    retrieving: string;
    notFoundTitle: string;
    notFoundDesc: string;
    viewAllButton: string;
    badge: string;
    title: string;
    refLabel: string;
    statusLabel: string;
    primaryGuest: string;
    phone: string;
    email: string;
    stayDates: string;
    checkIn: string;
    checkOut: string;
    duration: (nights: number) => string;
    unitReserved: string;
    totalPaid: string;
    guarantee: string;
    hostContact: string;
    advisoryTitle: string;
    advisoryText: string;
  };
  aboutPage: {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    whyJoidaTitle: string;
    whyJoidaSubtitle: string;
    pillar1Title: string;
    pillar1Desc: string;
    pillar2Title: string;
    pillar2Desc: string;
    pillar3Title: string;
    pillar3Desc: string;
    quote: string;
    exploreButton: string;
  };
  contactPage: {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    deskTitle: string;
    regionalOfficeTitle: string;
    regionalOfficeAddress: string;
    helplineTitle: string;
    helplineHours: string;
    supportEmailTitle: string;
    supportEmail: string;
    hostPartnershipsTitle: string;
    hostPartnershipsEmail: string;
    guaranteeTitle: string;
    guaranteeDesc: string;
    formReceivedTitle: string;
    formReceivedDesc: (name: string, email: string) => string;
    sendAnother: string;
    fullNameLabel: string;
    emailLabel: string;
    topicLabel: string;
    topicTravelerSupport: string;
    topicHostListing: string;
    topicPartnership: string;
    topicOther: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendMessageButton: string;
  };
  destinationDetail: {
    exploreAllDestinations: string;
    bestTimeToVisit: string;
    geographyAltitude: string;
    ecoTourismStatus: string;
    protectedBelt: string;
    aboutPrefix: string;
    topAttractions: string;
    placesToStayIn: (name: string) => string;
    placesSubtitle: string;
    filterCheckDates: (name: string) => string;
    noStaysTitle: string;
    noStaysDesc: (name: string) => string;
  };
  savedPage: {
    loadingWishlist: string;
    loginTitle: string;
    loginDesc: string;
    signInBtn: string;
    title: string;
    countSubtitle: (count: number) => string;
    emptyTitle: string;
    emptyDesc: string;
    exploreBtn: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    brand: {
      name: "AAVORA",
      tagline: "Find your place. Feel at home.",
      subtagline: "Discover welcoming stays, peaceful nature escapes, and memorable places across Karnataka, starting in Joida."
    },
    nav: {
      home: "Home",
      explore: "Explore Stays",
      destinations: "Destinations",
      experiences: "Experiences",
      activities: "Activities",
      listProperty: "List Your Property",
      about: "About",
      signIn: "Sign In",
      signOut: "Sign Out",
      myBookings: "My Bookings",
      savedStays: "Saved Stays",
      enquiries: "Enquiries",
      profile: "Profile",
      ownerPortal: "Host Dashboard",
      adminPortal: "Platform Admin",
      notifications: "Notifications",
      hostCta: "List Your Stay",
      savedStaysTooltip: "Saved Stays"
    },
    hero: {
      title: "Find your place. Feel at home.",
      subtitle: "Authentic homestays, riverside cottages, and lush nature retreats in Joida and Uttara Kannada.",
      destinationPlaceholder: "Where would you like to stay? (e.g. Joida)",
      checkIn: "Check-in",
      checkOut: "Check-out",
      guests: "Guests",
      searchButton: "Search Stays",
      guestCount: (count) => `${count} ${count === 1 ? "Guest" : "Guests"}`
    },
    searchWidget: {
      destination: "Destination",
      destinationPlaceholder: "Where to? (e.g. Joida, Dandeli)",
      exploreGhats: "Explore Western Ghats",
      karnataka: "Karnataka",
      checkIn: "Check-In",
      checkOut: "Check-Out",
      nights: (n) => `${n} ${n === 1 ? "night" : "nights"}`,
      guests: "Guests",
      guestCount: (count) => `${count} ${count === 1 ? "Guest" : "Guests"}`,
      selectTravelers: "Select Travelers",
      adults: "Adults",
      adultsDesc: "Age 13 or above",
      children: "Children",
      childrenDesc: "Ages 2 to 12",
      done: "Done",
      discoverStays: "Discover Stays",
      discoverWesternGhatsStays: "Discover Western Ghats Stays",
      destinations: [
        { name: "Joida", district: "Uttara Kannada", slug: "joida", badge: "River Stays & Forest", highlight: "Launch Destination" },
        { name: "Dandeli", district: "Uttara Kannada", slug: "dandeli", badge: "Kali Rafting & Jungle", highlight: "Popular" },
        { name: "Gokarna", district: "Uttara Kannada", slug: "gokarna", badge: "Coastal Cliffs & Coves", highlight: "Coast" },
        { name: "Karwar", district: "Uttara Kannada", slug: "karwar", badge: "River Estuary & Islands", highlight: "Quiet Escape" },
        { name: "Supa Valley", district: "Uttara Kannada", slug: "joida", badge: "Backwaters & Kayaking", highlight: "Nature" },
        { name: "Sirsi", district: "Uttara Kannada", slug: "sirsi", badge: "Spice Plantations & Waterfalls", highlight: "Heritage" },
        { name: "Honnavar", district: "Uttara Kannada", slug: "honnavar", badge: "Sharavathi Backwaters & Mangroves", highlight: "Scenic" },
        { name: "Kumta", district: "Uttara Kannada", slug: "kumta", badge: "Pristine Beaches & Heritage", highlight: "Coast" },
        { name: "Yellapur", district: "Uttara Kannada", slug: "yellapur", badge: "Rainforests & Magod Falls", highlight: "Wild" },
        { name: "Murudeshwar", district: "Uttara Kannada", slug: "murudeshwar", badge: "Temple Coast & Ocean Stays", highlight: "Ocean" },
      ]
    },
    home: {
      heroBadge: "✦ WHERE NATURE STILL TELLS STORIES • JOIDA & THE WESTERN GHATS",
      heroHeadline1: "Leave The Rush Behind.",
      heroHeadline2: "Wake Up Where The Rainforest Breathes.",
      heroSubtitle: "Handcrafted riverfront timber cottages, spice plantation homestays, and starlit canopy sanctuaries. Personally vetted on-site, with guaranteed date locks and genuine local hosts.",
      quickSearch: "Trending Escapes:",
      quickChips: [
        { label: "Riverside Cottages", href: "/explore?category=cottages" },
        { label: "Plantation Homestays", href: "/explore?category=homestays" },
        { label: "Gokarna Beach Stays", href: "/explore?destination=gokarna" },
        { label: "Kali River Rafting", href: "/explore?destination=dandeli" },
        { label: "Supa Backwaters", href: "/explore?destination=joida" },
        { label: "Instant Lock Stays", href: "/explore?instantOnly=true" },
      ],
      pillars: {
        vettedTitle: "100% In-Person Vetted",
        vettedDesc: "Every cottage, bed, and riverside verandah personally inspected on foot in Uttara Kannada. Authentic hosts, zero ghost listings.",
        dateLockTitle: "Guaranteed Date-Lock",
        dateLockDesc: "Your chosen dates lock authoritatively into property calendars. Zero risk of double-booking or overbooked cancellations.",
        directHostTitle: "Heartfelt Host Connection",
        directHostDesc: "Connect directly with family stewards for aromatic homecooked Malnad meals, fresh coffee, and secret forest trail guidance.",
        transparentPricingTitle: "Honest Upfront Pricing",
        transparentPricingDesc: "Clear statutory GST calculation with zero hidden platform markups or surprise charges at checkout.",
      },
      curatedCategories: {
        badge: "The Art of Slow Living",
        title: "Sanctuaries Tailored to How You Breathe",
        viewAll: "Explore All Ways to Stay",
        items: [
          {
            title: "Riverside Cottages",
            subtitle: "Fall asleep to soothing Kali currents; wake up to misty water balconies",
            slug: "cottages",
            href: "/explore?category=cottages",
            badge: "Waterfront Bliss",
          },
          {
            title: "Heritage Plantation Stays",
            subtitle: "Generational homes amidst wild pepper vines, areca groves & warm hospitality",
            slug: "homestays",
            href: "/explore?category=homestays",
            badge: "Estate Living",
          },
          {
            title: "Kali River Adventures",
            subtitle: "Exhilarating white-water rapids by day, crackling riverbank campfires under starlight",
            slug: "experiences",
            href: "#experiences",
            badge: "Wild & Free",
          },
          {
            title: "Forest Canopy Retreats",
            subtitle: "Perched eco-lodges cradled by centuries-old trees and rare tropical birdsong",
            slug: "nature-stays",
            href: "/explore?category=nature-stays",
            badge: "Pure Sanctuary",
          },
          {
            title: "Instant Date-Lock Stays",
            subtitle: "Confirmed reservations in seconds with immediate digital booking vouchers",
            slug: "instant",
            href: "/explore?instantOnly=true",
            badge: "Instant Lock",
          },
        ]
      },
      featuredSection: {
        badge: "Handpicked Stewards",
        title: "Featured Sanctuaries in Joida & Beyond",
        tabs: [
          { id: "all", label: "All Stays" },
          { id: "cottages", label: "Cottages" },
          { id: "homestays", label: "Homestays" },
          { id: "nature-stays", label: "Nature Stays" },
          { id: "camps-tents", label: "Glamping" },
        ],
        noStaysTitle: "No Sanctuaries Found in this Category",
        noStaysDesc: "Try switching tabs or explore our complete catalog of vetted stays across Uttara Kannada.",
        resetFilter: "Reset Filter",
        exploreAll: "Explore All Stays in Karnataka",
      },
      destinationsSection: {
        badge: "Map of the Untouched",
        title: "Destinations That Stay in Your Soul Forever",
        subtitle: "Ancient river basins, untamed rainforests, and sea-sculpted golden cliffs across the Western Ghats.",
        exploreBtn: "Explore Sanctuary",
        launchCenter: "Launch Heartland",
        items: [
          {
            name: "Joida Basin",
            district: "Uttara Kannada, Karnataka",
            slug: "joida",
            tagline: "The Quiet Rainforest Heartland",
            description: "85% untouched green canopy, peaceful Supa backwater reflections & welcoming homestay stewards.",
            propertiesCount: "4 Sanctuaries",
            isLaunchHub: true,
          },
          {
            name: "Dandeli Corridors",
            district: "Uttara Kannada, Karnataka",
            slug: "dandeli",
            tagline: "Wild Rapids & Hornbill Groves",
            description: "Class 3 river rapids, ancient Syntheri granite ravines & protected teak wildlife corridors.",
            propertiesCount: "River Escapes",
            isLaunchHub: false,
          },
          {
            name: "Gokarna Coast",
            district: "Uttara Kannada, Karnataka",
            slug: "gokarna",
            tagline: "Where Forest Meets The Arabian Sea",
            description: "Cliffside oceanview cottages, sacred coves, and golden sunsets away from crowded commercial paths.",
            propertiesCount: "Coastal Stays",
            isLaunchHub: false,
          },
          {
            name: "Karwar Estuary",
            district: "Uttara Kannada, Karnataka",
            slug: "karwar",
            tagline: "Poet’s Peaceful Archipelago",
            description: "Quiet mangrove waterways, secluded island retreats & fragrant coastal Konkan gastronomy.",
            propertiesCount: "Island Stays",
            isLaunchHub: false,
          },
        ]
      },
      experiencesSection: {
        badge: "Beyond Just a Room",
        title: "Adventures That Awaken Your Senses",
        subtitle: "Guided directly by certified naturalists and local homestay hosts who cherish every river bend and secret waterfall.",
        staysWithExp: "Sanctuaries with this Experience",
        items: [
          {
            title: "Kali River White Water Rafting",
            location: "Dandeli & Joida Border",
            duration: "3.5 Hours",
            intensity: "Grade III Rapids",
            description: "Navigate exhilarating rapids with certified local rafters through lush rainforest gorges.",
            badge: "Thrilling",
          },
          {
            title: "Supa Dam Backwater Kayaking",
            location: "Joida Basin",
            duration: "2 Hours",
            intensity: "Gentle & Calm",
            description: "Paddle across crystal-clear reservoir waters to remote uninhabited forest islands at golden hour.",
            badge: "Serene",
          },
          {
            title: "Spice & Pepper Plantation Trail",
            location: "Heritage Homestays, Joida",
            duration: "1.5 Hours",
            intensity: "Leisure Walk",
            description: "Walk alongside family plantation stewards learning the cultivation of Malabar black pepper, vanilla, and areca.",
            badge: "Cultural",
          },
          {
            title: "Anshi Canopy & Hornbill Birding",
            location: "Kali Tiger Reserve",
            duration: "3 Hours",
            intensity: "Sunrise Guided",
            description: "Spot the magnificent Great Indian Hornbill and endemic Malabar Pied Hornbill under towering evergreen canopies.",
            badge: "Wildlife",
          },
        ]
      },
      reviewsSection: {
        badge: "Wanderer Stories",
        title: "Moments of Stillness, Wonder & Warmth",
        subtitle: "Heartfelt notes from verified travelers who found their peace in the Western Ghats.",
        items: [
          {
            guestName: "Ananya & Rohan Kulkarni",
            origin: "Bengaluru, Karnataka",
            stayName: "River Mist Homestay, Joida",
            rating: 5,
            date: "October 2026",
            comment:
              "Booking through AAVORA was so refreshing. The riverside timber cottage was exactly as shown in the photos, the local meals were extraordinary, and having direct communication with the host gave us complete peace of mind.",
          },
          {
            guestName: "Vikramaditya Hegde",
            origin: "Hubballi, Karnataka",
            stayName: "Heritage Plantation Homestay",
            rating: 5,
            date: "September 2026",
            comment:
              "Most portals list commercial hotels in Dandeli, but AAVORA found us a genuine family-run heritage home surrounded by pepper vines. Transparent pricing with zero surprise charges at checkout.",
          },
          {
            guestName: "Meera & Siddharth Nair",
            origin: "Pune, Maharashtra",
            stayName: "Kali Canopy Nature Retreat",
            rating: 5,
            date: "August 2026",
            comment:
              "The instant booking lock worked flawlessly. We did backwater kayaking in the morning and campfire under the stars at night. Truly professional standards for eco-tourism.",
          },
        ]
      },
      hostBanner: {
        badge: "Join Our Stewards Collective",
        title: "Share Your Slice of Nature with Travelers Who Truly Care",
        description: "Join Karnataka’s dedicated nature hospitality network. Real-time calendar management, direct host payouts, zero listing subscription fees, and respectful guests.",
        listBtn: "List Your Sanctuary",
        pmsLoginBtn: "Host PMS Login",
      },
      faqSection: {
        badge: "Clear Answers",
        title: "Frequently Asked Questions",
        items: [
          {
            q: "What makes AAVORA different from generic travel aggregators?",
            a: "AAVORA is a dedicated regional accommodation network focused purely on authentic Western Ghats nature stays. Every property is physically visited and vetted by our local team in Uttara Kannada. We enforce strict database inventory locks to prevent double-bookings and provide 100% price transparency with statutory GST included.",
          },
          {
            q: "How does AAVORA prevent double-bookings?",
            a: "Our platform uses pessimistic database locking directly integrated with our Host Property Management System (PMS). When you initiate a reservation, dates and units are locked authoritatively in real-time.",
          },
          {
            q: "Are the displayed prices final, or will there be surprise fees at check-in?",
            a: "All prices on AAVORA are fully itemized upfront. Your quote includes the nightly rate, applicable statutory GST (12% or 18%), and stated inclusions (such as homecooked breakfast or campfire where noted). You will never be asked for unauthorized booking surcharges.",
          },
          {
            q: "How can property owners in Uttara Kannada list their stays?",
            a: "Property hosts and homestay stewards can apply through our Host Onboarding portal. Our local team conducts an in-person verification inspection, configures your room units and rates in the host PMS, and activates your live listing.",
          },
        ]
      }
    },
    propertyCard: {
      instantLock: "Instant Lock",
      verifiedReviews: (count) => `(${count} verified ${count === 1 ? "review" : "reviews"})`,
      inPersonVetted: "In-Person Vetted Host",
      moreAmenities: (count) => `+${count} more`,
      startingRate: "Starting Rate",
      perNight: "/ night",
      exploreStay: "Explore Stay",
      karnataka: "Karnataka",
    },
    destinations: {
      title: "Featured Destinations",
      subtitle: "Immerse yourself in pristine Western Ghats forests and river valleys.",
      staysAvailable: (count) => `${count} verified ${count === 1 ? "stay" : "stays"}`,
      exploreDestination: "Explore stays"
    },
    stays: {
      featuredTitle: "Welcoming Places to Stay",
      featuredSubtitle: "Carefully vetted accommodations with real host hospitality.",
      startingFrom: "From",
      perNight: "per night",
      instantBook: "Instant Book",
      requestToBook: "Request to Book",
      viewDetails: "View Details",
      bookNow: "Reserve Now",
      verifiedStay: "Verified Stay",
      noStaysFound: "No stays match your search criteria. Try adjusting your dates or filters.",
      reviewsCount: (count) => `(${count} ${count === 1 ? "review" : "reviews"})`,
      taxIncluded: "+ taxes"
    },
    categories: {
      title: "Explore by Stay Category",
      subtitle: "Choose the style of accommodation that best fits your travel journey.",
      allCategories: "All Categories"
    },
    booking: {
      summaryTitle: "Booking Summary",
      nightlyRate: "Average rate per night",
      nights: "Nights",
      subtotal: "Subtotal",
      taxes: "Taxes & GST (12%)",
      fees: "Platform & Service Fees",
      total: "Total Payable",
      guestDetails: "Primary Guest Information",
      fullName: "Full Name",
      email: "Email Address",
      phone: "Phone Number",
      specialRequests: "Special Requests (Optional)",
      confirmAndPay: "Confirm & Complete Reservation",
      confirmRequest: "Submit Booking Request",
      status: {
        confirmed: "Confirmed",
        pendingPayment: "Pending Payment",
        checkedIn: "Checked In",
        completed: "Completed",
        cancelled: "Cancelled",
        rejected: "Declined"
      }
    },
    enquiry: {
      title: "Send Stay Enquiry to Host",
      messagePrompt: "Ask the host about meals, plantation visits, special arrangements, or directions...",
      sendEnquiry: "Send Enquiry",
      submittedSuccess: "Your enquiry has been sent directly to the property host. You will receive an update in your notifications."
    },
    onboarding: {
      welcomeTitle: "Welcome to AAVORA",
      welcomeSubtitle: "Your gateway to peaceful nature escapes and authentic local stays in Karnataka.",
      guideBadge: "AAVORA Guide",
      tagLaunch: "Joida Launch",
      tagPricing: "Transparent Pricing",
      tagBooking: "Instant & Request-to-Book",
      tagVouchers: "Live Travel Vouchers",
      step1Title: "1. Discover Stays",
      step1Desc: "Browse verified homestays, cottages, and retreats in Joida and surrounding regions.",
      step2Title: "2. Compare Amenities & Prices",
      step2Desc: "Clear rates with no hidden fees, verified photos, and genuine guest reviews.",
      step3Title: "3. Enquire or Book",
      step3Desc: "Instant reservation or direct communication with welcoming local hosts.",
      step4Title: "4. Track Your Reservation",
      step4Desc: "Access your booking vouchers, check-in details, and stay updates anytime on mobile or desktop.",
      getStarted: "Start Exploring",
      next: "Next",
      skip: "Skip Tour"
    },
    footer: {
      aboutText: "AAVORA is an accommodation discovery and booking management platform rooted in Karnataka. We connect mindful travelers with verified homestays, riverside cottages, and wilderness retreats.",
      quickLinks: "Quick Links",
      contact: "Support & Contact",
      copyright: `© ${new Date().getFullYear()} AAVORA Hospitality Technologies. All rights reserved.`,
      joidaFocus: "Initial Launch Destination: Joida Taluk, Uttara Kannada District, Karnataka, India.",
      forestBadge: "85% Forest Canopy • Joida Basin",
      vettedBadge: "100% In-Person Vetted",
      destinationsTitle: "Destinations",
      stayTypesTitle: "Stay Types",
      hostTitle: "Host Community",
      allSanctuaries: "All Karnataka Sanctuaries →",
      terms: "Terms",
      privacy: "Privacy",
      support: "Support",
      destinationsList: {
        joida: "Joida Rainforest",
        joidaHub: "Hub",
        dandeli: "Dandeli Kali River Corridors",
        gokarna: "Gokarna Coastal Clifftops",
        karwar: "Karwar Estuary & Backwaters",
      },
      stayTypesList: {
        cottages: "Riverside Cottages",
        homestays: "Plantation Homestays",
        glamping: "Forest Glamping & Tents",
        instantStays: "Instant Booking Stays",
        experiences: "Kali Nature Experiences",
        activities: "River & Canopy Pursuits",
      },
    },
    auth: {
      welcomeBack: "Welcome back to KaravaliGo",
      joinAavora: "Sign Up for AAVORA",
      signInSubtitle: "Sign in to track your stays, enquiries, and host portal.",
      joinSubtitle: "Create an account to book and manage stays across Karnataka.",
      quickDemo: "Quick Demo Login (One-Click)",
      signInTab: "Sign In",
      createAccountTab: "Sign Up",
      email: "Email Address",
      password: "Password",
      fullName: "Full Name",
      phone: "Mobile Number",
      accountRole: "Account Role",
      roleGuest: "Traveler / Guest",
      roleHost: "Property Host",
      signInButton: "Sign In to AAVORA",
      createAccountButton: "Sign Up",
      noAccount: "Don't have an account? Sign Up",
      haveAccount: "Already registered? Sign In",
      signingIn: "Signing In...",
      creatingAccount: "Signing Up...",
      continueWithGoogle: "Continue with Google",
      signingInWithGoogle: "Connecting to Google...",
      googleSubtitle: "Welcome to Karnataka's Western Ghats eco-stay sanctuary",
      googleHelper: "Use your Google account to sign in or create your KaravaliGo traveler profile automatically.",
    },
    explorePage: {
      badge: "Curated Western Ghats & Karnataka Sanctuaries",
      title: "Discover Stays in Karnataka",
      showingResults: (count) => `Showing ${count} verified ${count === 1 ? "sanctuary" : "sanctuaries"} (Launch: Joida & Uttara Kannada)`,
      filters: "Filters",
      sort: "Sort:",
      sortFeatured: "Featured First",
      sortPriceAsc: "Price: Low to High",
      sortPriceDesc: "Price: High to Low",
      sortNewest: "Newly Added",
      refineSearch: "Refine Search",
      clearAll: "Clear All",
      destinationFilter: "Destination",
      allDestinations: "All Destinations",
      categoryFilter: "Category",
      allCategories: "All Categories",
      priceRange: "Price Range (per night)",
      minPrice: "Min (₹)",
      maxPrice: "Max (₹)",
      instantBookingOnly: "Instant Booking Only",
      amenities: "Amenities",
      noResultsTitle: "No Sanctuaries Found",
      noResultsDesc: "Try widening your price range, clearing specific amenities, or searching for all stays in Joida & Uttara Kannada.",
      resetFilters: "Reset All Filters",
    },
    stayDetail: {
      backToExplore: "Back to Explore",
      verifiedBadge: "✨ Verified Western Ghats Sanctuary",
      directInquiry: "Direct Host Inquiry",
      primaryView: "Primary Sanctuary View",
      secondaryView: (num: number) => `View ${num}`,
      atmosphereHeritage: "Atmosphere & Heritage",
      aboutTitle: "About this Sanctuary",
      amenitiesTitle: "Sanctuary Amenities & Forest Experiences",
      selectAccommodation: "Select Your Accommodation",
      availableUnits: (count: number) => `${count} distinct ${count === 1 ? "cottage/suite" : "cottages/suites"} available`,
      perNightTax: "per night + tax",
      policiesTitle: "Sanctuary Policies & Check-in Advisory",
      arrivalDeparture: "Arrival & Departure",
      checkInTime: "Check-in",
      checkOutTime: "Check-out",
      cancellationProtocol: "Cancellation Protocol",
      ecoGuidelines: "Eco-Zone Guidelines",
      guestReviewsTitle: "Guest Memories & Reviews",
      guestReviewsSubtitle: "Verified stays from travelers across Karnataka & India",
      noReviewsYet: "No guest reviews recorded yet for this sanctuary. Be one of the first travelers to discover it!",
      hostResponse: "Host Response:",
      directRate: "Direct Rate",
      perNight: " / night",
      checkInLabel: "Check-in",
      checkOutLabel: "Check-out",
      travelersLabel: "Travelers",
      travelerOption: (count: number) => `${count} ${count === 1 ? "Traveler" : "Travelers"}`,
      verifyingInventory: "Verifying live inventory...",
      taxBreakdown: "Hospitality GST & State Eco-Tax (12%)",
      totalPayable: "Total Payable",
      lockingInventory: "Locking inventory...",
      reserveInstantly: "Reserve Instantly",
      requestReservation: "Request Reservation",
      concurrencyNotice: "Pessimistic concurrency lock protects against double-booking.",
      nightsTotal: (count: number) => `${count} nights total`,
      reserveNow: "Reserve Now",
      requestStay: "Request Stay",
      inquiryModalTitle: (name: string) => `Inquire with ${name}`,
      inquiryModalDesc: "Send a direct note regarding custom dietary preferences, guided treks, or group bookings.",
      inquirySuccessMsg: "Your inquiry has been relayed to the sanctuary manager!",
      inquiryPlaceholder: "Hello, we are planning a 2-night nature escape. Could you advise on river kayaking timings and birdwatching guides?",
      cancel: "Cancel",
      sendInquiry: "Send Inquiry"
    },
    myBookings: {
      title: "My Nature Escapes & Reservations",
      subtitle: "Manage your confirmed bookings, access offline travel vouchers, and review past homestay experiences.",
      loading: "Loading your account...",
      signInPromptTitle: "Sign in to view your bookings",
      signInPromptSubtitle: "Access your confirmed travel vouchers, check-in instructions, and cancellation options.",
      signInButton: "Sign In Now",
      statusConfirmed: "Confirmed",
      statusCompleted: "Completed",
      statusPending: "Pending",
      statusCancelled: "Cancelled",
      noBookingsTitle: "No bookings found",
      noBookingsSubtitle: "You haven't reserved any sanctuaries yet. Start discovering authentic homestays in Joida!",
      exploreButton: "Explore Nature Stays",
      refLabel: "Ref:",
      viewVoucher: "View Travel Voucher",
      cancelButton: "Cancel Booking",
      cancelling: "Cancelling...",
      cancelPrompt: "Please provide a reason for cancellation:",
      reviewModalTitle: "Review Your Experience",
      reviewRating: "Rating:",
      reviewPlaceholder: "Share how welcoming the hosts were, local food quality, peaceful surroundings...",
      reviewSubmit: "Submit Review",
      reviewSubmitting: "Submitting...",
      reviewSuccess: "Thank you for sharing your experience! Your review is now live.",
      close: "Close"
    },
    voucherPage: {
      backLink: "My Bookings",
      printPass: "Print Itinerary Pass",
      retrieving: "Retrieving verified travel voucher...",
      notFoundTitle: "Voucher Not Found",
      notFoundDesc: "Unable to retrieve this reservation reference.",
      viewAllButton: "View All Bookings",
      badge: "Verified Itinerary & Travel Voucher",
      title: "Official Sanctuary Reservation Pass",
      refLabel: "Booking Reference",
      statusLabel: "Status",
      primaryGuest: "Primary Guest",
      phone: "Phone",
      email: "Email",
      stayDates: "Stay Dates",
      checkIn: "Check-in",
      checkOut: "Check-out",
      duration: (nights: number) => `${nights} ${nights === 1 ? "Night" : "Nights"}`,
      unitReserved: "Unit Reserved",
      totalPaid: "Total Paid",
      guarantee: "100% Direct Host Price Guarantee — Paid via AAVORA secure gateway",
      hostContact: "Host & Sanctuary Details",
      advisoryTitle: "Important Arrival Advisory",
      advisoryText: "As Joida is a pristine Western Ghats rainforest zone, mobile network coverage (BSNL/Jio) can be intermittent along forest roads. We recommend downloading or printing this voucher before entering the valley."
    },
    aboutPage: {
      badge: "Our Story & Heritage",
      heroTitle: "Rooted in the Rainforests of Joida. Built for Conscious Explorers.",
      heroSubtitle: "AAVORA was born from a simple belief: that travel should restore your spirit, honor local communities, and feel like coming home.",
      whyJoidaTitle: "Why We Started in Joida, Uttara Kannada",
      whyJoidaSubtitle: "Before expanding across Karnataka, we chose Joida—one of the greenest, most biodiverse taluks in the Western Ghats—as our foundational home.",
      pillar1Title: "Eco-Preservation First",
      pillar1Desc: "We partner with stays that prioritize eco-sensitivity, rainwater harvesting, solar power, and organic home-cooked meals from backyard gardens.",
      pillar2Title: "Empowering Local Hosts",
      pillar2Desc: "By providing modern booking technology directly to family-run homestays and cottage owners, 100% of the room tariff stays in the local economy.",
      pillar3Title: "Zero Fake Stays",
      pillar3Desc: "Every listing is physically verified. We do not support inflated third-party markups, fake reviews, or ghost inventory.",
      quote: "We don't just book rooms. We connect you with misty mornings, mountain streams, and the warmth of a home cooked meal beneath the betel nut palms.",
      exploreButton: "Explore Our Stays"
    },
    contactPage: {
      badge: "Help & Concierge",
      heroTitle: "We're Here to Help",
      heroSubtitle: "Have questions about a reservation, planning your Western Ghats route, or interested in listing your homestay? Get in touch with our local team.",
      deskTitle: "Local Operations Desk",
      regionalOfficeTitle: "Regional Office",
      regionalOfficeAddress: "Kali Valley Road, Joida Town, Uttara Kannada, Karnataka — 581186",
      helplineTitle: "Traveler Helpline",
      helplineHours: "+91 (08283) 244 890 (9 AM – 8 PM IST)",
      supportEmailTitle: "Support & Enquiries",
      supportEmail: "support@aavora.in",
      hostPartnershipsTitle: "Host Partnerships",
      hostPartnershipsEmail: "hosts@aavora.in",
      guaranteeTitle: "Rapid Response Guarantee",
      guaranteeDesc: "Direct enquiries submitted through your customer dashboard are routed immediately to verified stay operators via in-app notifications.",
      formReceivedTitle: "Message Received",
      formReceivedDesc: (name: string, email: string) => `Thank you for reaching out, ${name}. A member of our Western Ghats concierge desk will reply to ${email} within 4 business hours.`,
      sendAnother: "Send Another Message",
      fullNameLabel: "Full Name",
      emailLabel: "Email Address",
      topicLabel: "Inquiry Topic",
      topicTravelerSupport: "Traveler & Booking Support",
      topicHostListing: "Host Onboarding & Stay Verification",
      topicPartnership: "Western Ghats Tourism Partnership",
      topicOther: "General Feedback",
      messageLabel: "Your Message",
      messagePlaceholder: "Tell us how we can assist your Western Ghats journey...",
      sendMessageButton: "Send Message to Concierge"
    },
    destinationDetail: {
      exploreAllDestinations: "Explore All Destinations",
      bestTimeToVisit: "Best Time to Visit",
      geographyAltitude: "Geography & Altitude",
      ecoTourismStatus: "Eco-Tourism Status",
      protectedBelt: "Protected Western Ghats Belt",
      aboutPrefix: "About",
      topAttractions: "Top Attractions & Natural Highlights",
      placesToStayIn: (name: string) => `Places to Stay in ${name}`,
      placesSubtitle: "Handpicked, verified homestays, nature retreats, and riverside cottages.",
      filterCheckDates: (name: string) => `Filter & Check Dates in ${name}`,
      noStaysTitle: "No listings published yet",
      noStaysDesc: (name: string) => `We are actively verifying new stays in ${name}. Check back soon or list your property.`
    },
    savedPage: {
      loadingWishlist: "Loading your wishlist...",
      loginTitle: "Saved Stays Wishlist",
      loginDesc: "Sign in to save and compare your favorite homestays and retreats across Karnataka.",
      signInBtn: "Sign In",
      title: "Saved Stays",
      countSubtitle: (count: number) => `${count} ${count === 1 ? "accommodation" : "accommodations"} saved to your wishlist.`,
      emptyTitle: "Your wishlist is empty",
      emptyDesc: "Discover riverside cottages and forest retreats, then tap the heart icon to save your favorites.",
      exploreBtn: "Explore Stays Now"
    }
  },
  kn: {
    brand: {
      name: "ಆವೋರಾ (AAVORA)",
      tagline: "ನಿಮ್ಮ ತಾಣವನ್ನು ಕಂಡುಕೊಳ್ಳಿ. ಮನೆಯಂತೆಯೇ ಅನುಭವಿಸಿ.",
      subtagline: "ಜೋಯಿಡಾ ಮತ್ತು ಕರ್ನಾಟಕದಾದ್ಯಂತ ಶಾಂತಿಯುತ ಪ್ರಕೃತಿ ತಾಣಗಳು ಮತ್ತು ಸುಂದರ ವಾಸ್ತವ್ಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ."
    },
    nav: {
      home: "ಮುಖಪುಟ",
      explore: "ವಾಸ್ತವ್ಯಗಳನ್ನು ಹುಡುಕಿ",
      destinations: "ತಾಣಗಳು",
      experiences: "ಅನುಭವಗಳು",
      activities: "ಚಟುವಟಿಕೆಗಳು",
      listProperty: "ನಿಮ್ಮ ವಾಸ್ತವ್ಯವನ್ನು ಸೇರಿಸಿ",
      about: "ನಮ್ಮ ಬಗ್ಗೆ",
      signIn: "ಸೈನ್ ಇನ್",
      signOut: "ಸೈನ್ ಔಟ್",
      myBookings: "ನನ್ನ ಬುಕಿಂಗ್‌ಗಳು",
      savedStays: "ಉಳಿಸಿದ ತಾಣಗಳು",
      enquiries: "ವಿಚಾರಣೆಗಳು",
      profile: "ಪ್ರೊಫೈಲ್",
      ownerPortal: "ಮಾಲೀಕರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      adminPortal: "ಅಡ್ಮಿನ್ ಪೋರ್ಟಲ್",
      notifications: "ಸೂಚನೆಗಳು",
      hostCta: "ನಿಮ್ಮ ವಾಸ್ತವ್ಯ ಸೇರಿಸಿ",
      savedStaysTooltip: "ಉಳಿಸಿದ ತಾಣಗಳು"
    },
    hero: {
      title: "ನಿಮ್ಮ ತಾಣವನ್ನು ಕಂಡುಕೊಳ್ಳಿ. ಮನೆಯಂತೆಯೇ ಅನುಭವಿಸಿ.",
      subtitle: "ಜೋಯಿಡಾ ಮತ್ತು ಉತ್ತರ ಕನ್ನಡದ ನದಿ ತೀರದ ಕಾಟೇಜ್‌ಗಳು, ಹೋಮ್‌ಸ್ಟೇಗಳು ಮತ್ತು ನೈಸರ್ಗಿಕ ತಾಣಗಳು.",
      destinationPlaceholder: "ನೀವು ಎಲ್ಲಿ ಉಳಿಯಲು ಬಯಸುತ್ತೀರಿ? (ಉದಾ: ಜೋಯಿಡಾ, ದಾಂಡೇಲಿ)",
      checkIn: "ಆಗಮನ ದಿನಾಂಕ",
      checkOut: "ನಿರ್ಗಮನ ದಿನಾಂಕ",
      guests: "ಅತಿಥಿಗಳು",
      searchButton: "ವಾಸ್ತವ್ಯ ಹುಡುಕಿ",
      guestCount: (count) => `${toKannadaDigits(count)} ಅತಿಥಿ`
    },
    searchWidget: {
      destination: "ತಾಣ (ಸ್ಥಳ)",
      destinationPlaceholder: "ಎಲ್ಲಿ ಉಳಿಯಲು ಬಯಸುತ್ತೀರಿ? (ಉದಾ: ಜೋಯಿಡಾ, ದಾಂಡೇಲಿ)",
      exploreGhats: "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಅನ್ವೇಷಣೆ",
      karnataka: "ಕರ್ನಾಟಕ",
      checkIn: "ಆಗಮನ ದಿನಾಂಕ",
      checkOut: "ನಿರ್ಗಮನ ದಿನಾಂಕ",
      nights: (n) => `${toKannadaDigits(n)} ರಾತ್ರಿಗಳು`,
      guests: "ಅತಿಥಿಗಳು",
      guestCount: (count) => `${toKannadaDigits(count)} ಅತಿಥಿ`,
      selectTravelers: "ಪ್ರಯಾಣಿಕರನ್ನು ಆಯ್ಕೆಮಾಡಿ",
      adults: "ವಯಸ್ಕರು",
      adultsDesc: "೧೩ ವರ್ಷ ಅಥವಾ ಮೇಲ್ಪಟ್ಟು",
      children: "ಮಕ್ಕಳು",
      childrenDesc: "೨ ರಿಂದ ೧೨ ವರ್ಷ",
      done: "ಮುಗಿಯಿತು",
      discoverStays: "ವಾಸ್ತವ್ಯ ಹುಡುಕಿ",
      discoverWesternGhatsStays: "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ವಾಸ್ತವ್ಯಗಳನ್ನು ಹುಡುಕಿ",
      destinations: [
        { name: "ಜೋಯಿಡಾ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "joida", badge: "ನದಿ ಮತ್ತು ಅರಣ್ಯ ತಾಣಗಳು", highlight: "ಪ್ರಮುಖ ಕೇಂದ್ರ" },
        { name: "ದಾಂಡೇಲಿ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "dandeli", badge: "ಕಾಳಿ ರಾಫ್ಟಿಂಗ್ & ಜಂಗಲ್", highlight: "ಜನಪ್ರಿಯ" },
        { name: "ಗೋಕರ್ಣ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "gokarna", badge: "ಕರಾವಳಿ ಬೆಟ್ಟಗಳು & ಬೀಚ್", highlight: "ಕರಾವಳಿ" },
        { name: "ಕಾರವಾರ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "karwar", badge: "ನದಿ ಸಂಗಮ & ದ್ವೀಪಗಳು", highlight: "ಶಾಂತ ತಾಣ" },
        { name: "ಸೂಪಾ ಕಣಿವೆ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "joida", badge: "ಜಲಾಶಯ & ಕಯಾಕಿಂಗ್", highlight: "ಪ್ರಕೃತಿ" },
        { name: "ಶಿರಸಿ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "sirsi", badge: "ಮಸಾಲೆ ತೋಟ & ಜಲಪಾತ", highlight: "ಪಾರಂಪರಿಕ" },
        { name: "ಹೊನ್ನಾವರ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "honnavar", badge: "ಶರಾವತಿ ಹಿನ್ನೀರು & ಮ್ಯಾಂಗ್ರೋವ್", highlight: "ಸೊಬಗು" },
        { name: "ಕುಮಟಾ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "kumta", badge: "ಶಾಂತ ಕಡಲತೀರ & ಹೋಮ್‌ಸ್ಟೇ", highlight: "ಕರಾವಳಿ" },
        { name: "ಯಲ್ಲಾಪುರ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "yellapur", badge: "ಮಳೆಕಾಡು & ಮಾಗೋಡು ಜಲಪಾತ", highlight: "ಅರಣ್ಯ" },
        { name: "ಮುರುಡೇಶ್ವರ", district: "ಉತ್ತರ ಕನ್ನಡ", slug: "murudeshwar", badge: "ದೇವಾಲಯ ಕರಾವಳಿ & ಸಾಗರ", highlight: "ಸಾಗರ" },
      ]
    },
    home: {
      heroBadge: "✦ ಮೌನ ನಿಸರ್ಗ ಜೀವ ತಳೆಯುವ ತಾಣ • ಜೋಯಿಡಾ ಮತ್ತು ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು",
      heroHeadline1: "ಜಂಜಾಟವೆಲ್ಲಾ ಮರೆತು ಬನ್ನಿ.",
      heroHeadline2: "ಮಳೆಕಾಡಿನ ಹಸಿರಿನ ಮಡಿಲಲ್ಲಿ ಮೈಮರೆಯಿರಿ.",
      heroSubtitle: "ಕಾಳಿ ನದಿಯ ತಂಪು ತಂಗಾಳಿ, ಕಾಳುಮೆಣಸು ತೋಟಗಳ ಸುವಾಸನೆ ಮತ್ತು ಪ್ರಕೃತಿಯ ನಿಶ್ಯಬ್ದ. ನಮ್ಮ ತಂಡದಿಂದ ಖುದ್ದು ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯಗಳು, ಖಚಿತ ದಿನಾಂಕ ಲಾಕ್ ಮತ್ತು ಸ್ಥಳೀಯರ ಪ್ರೀತಿಯ ಆತಿಥ್ಯ.",
      quickSearch: "ಜನಪ್ರಿಯ ತಾಣಗಳು:",
      quickChips: [
        { label: "ನದಿತೀರದ ಕಾಟೇಜ್‌ಗಳು", href: "/explore?category=cottages" },
        { label: "ತೋಟದ ಹೋಮ್‌ಸ್ಟೇಗಳು", href: "/explore?category=homestays" },
        { label: "ಗೋಕರ್ಣ ಕಡಲತೀರ ವಾಸ್ತವ್ಯ", href: "/explore?destination=gokarna" },
        { label: "ಕಾಳಿ ನದಿ ರಾಫ್ಟಿಂಗ್", href: "/explore?destination=dandeli" },
        { label: "ಸೂಪಾ ಜಲಾಶಯ", href: "/explore?destination=joida" },
        { label: "ತಕ್ಷಣ ಬುಕಿಂಗ್ ಲಾಕ್", href: "/explore?instantOnly=true" },
      ],
      pillars: {
        vettedTitle: "೧೦೦% ಖುದ್ದು ಪರಿಶೀಲನೆ",
        vettedDesc: "ಉತ್ತರ ಕನ್ನಡದಲ್ಲಿ ಪ್ರತಿಯೊಂದು ಕಾಟೇಜ್ ಮತ್ತು ಕೋಣೆಯನ್ನು ನಮ್ಮ ತಂಡವು ಖುದ್ದು ಪರೀಕ್ಷಿಸಿದೆ. ನೈಜ ಛಾಯಾಚಿತ್ರಗಳು, ನಕಲಿ ಪಟ್ಟಿಗಳಿಲ್ಲ.",
        dateLockTitle: "ಖಚಿತ ದಿನಾಂಕ ಲಾಕ್",
        dateLockDesc: "ನಿಮ್ಮ ವಾಸ್ತವ್ಯವು ನೈಜ ಸಮಯದಲ್ಲಿ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಲಾಕ್ ಆಗುತ್ತದೆ. ಡಬಲ್ ಬುಕಿಂಗ್ ಅಥವಾ ಕೊನೆಯ ಕ್ಷಣದ ರದ್ದತಿಯ ಭಯವಿಲ್ಲ.",
        directHostTitle: "ಆತಿಥೇಯರೊಂದಿಗೆ ನೇರ ಬಾಂಧವ್ಯ",
        directHostDesc: "ಮಲೆನಾಡಿನ ಸಾಂಪ್ರದಾಯಿಕ ಮನೆಯೂಟ, ತಾಜಾ ಕಾಫಿ ಮತ್ತು ಅರಣ್ಯದ ರಹಸ್ಯ ದಾರಿಗಳಿಗಾಗಿ ಸ್ಥಳೀಯ ಕುಟುಂಬದೊಂದಿಗೆ ನೇರ ಸಂಪರ್ಕ.",
        transparentPricingTitle: "ಪಾರದರ್ಶಕ ದರಗಳು",
        transparentPricingDesc: "ಜಿಎಸ್‌ಟಿ ತೆರಿಗೆ ಸೇರಿದಂತೆ ಪ್ರತಿಯೊಂದು ಪೈಸೆಗೂ ಸ್ಪಷ್ಟ ಲೆಕ್ಕ. ಚೆಕ್-ಔಟ್ ಸಮಯದಲ್ಲಿ ಯಾವುದೇ ಹೆಚ್ಚುವರಿ ರಹಸ್ಯ ಶುಲ್ಕವಿಲ್ಲ.",
      },
      curatedCategories: {
        badge: "ನಿಧಾನಗತಿಯ ಸುಖ ಜೀವನ",
        title: "ಮನಸ್ಸಿಗೆ ಮುದ ನೀಡುವ ವಾಸ್ತವ್ಯ ಶೈಲಿಗಳು",
        viewAll: "ಎಲ್ಲಾ ವರ್ಗಗಳನ್ನು ವೀಕ್ಷಿಸಿ",
        items: [
          {
            title: "ನದಿತೀರದ ಕಾಟೇಜ್‌ಗಳು",
            subtitle: "ಕಾಳಿ ನದಿಯ ತಂಪು ಅಲೆಗಳ ನಾದಕ್ಕೆ ನಿದ್ರಿಸಿ; ಮುಂಜಾನೆಯ ಮಂಜಿನ ವರಾಂಡಾಕ್ಕೆ ಎಚ್ಚರಗೊಳ್ಳಿ",
            slug: "cottages",
            href: "/explore?category=cottages",
            badge: "ನದಿಯ ನಾದ",
          },
          {
            title: "ಪಾರಂಪರಿಕ ತೋಟದ ಮನೆಗಳು",
            subtitle: "ಕಾಳುಮೆಣಸು, ಅಡಿಕೆ ತೋಟಗಳ ನಡುವೆ ಸ್ಥಳೀಯ ಕುಟುಂಬಗಳ ಆತ್ಮೀಯ ಪ್ರೀತಿಯ ಆತಿಥ್ಯ",
            slug: "homestays",
            href: "/explore?category=homestays",
            badge: "ತೋಟದ ಸುವಾಸನೆ",
          },
          {
            title: "ಕಾಳಿ ನದಿ ಸಾಹಸಗಳು",
            subtitle: "ಹಗಲಿನಲ್ಲಿ ರೋಮಾಂಚಕ ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್; ರಾತ್ರಿ ನಕ್ಷತ್ರಗಳ ಬೆಳಕಿನಲ್ಲಿ ಕ್ಯಾಂಪ್‌ಫೈರ್",
            slug: "experiences",
            href: "#experiences",
            badge: "ಮುಕ್ತ ಸಾಹಸ",
          },
          {
            title: "ದಟ್ಟ ಮಳೆಕಾಡಿನ ತಾಣಗಳು",
            subtitle: "ಹಳೆಯ ಹೆಮ್ಮರಗಳ ಹಸಿರು ನೆರಳಿನಲ್ಲಿ ತೂಗಾಡುವ ಪರಿಸರ ಸ್ನೇಹಿ ಕಾಟೇಜ್‌ಗಳು ಮತ್ತು ಹಕ್ಕಿಗಳ ಗಾನ",
            slug: "nature-stays",
            href: "/explore?category=nature-stays",
            badge: "ಹಸಿರು ತೊಟ್ಟಿಲು",
          },
          {
            title: "ತಕ್ಷಣದ ದಿನಾಂಕ ಲಾಕ್",
            subtitle: "ಕ್ಷಣಾರ್ಧದಲ್ಲಿ ಖಚಿತವಾಗುವ ಬುಕಿಂಗ್ ಮತ್ತು ಮೊಬೈಲ್ ಡಿಜಿಟಲ್ ಕನ್ಫರ್ಮೇಶನ್ ವೋಚರ್",
            slug: "instant",
            href: "/explore?instantOnly=true",
            badge: "ತಕ್ಷಣದ ಲಾಕ್",
          },
        ]
      },
      featuredSection: {
        badge: "ಆತಿಥೇಯರ ವಿಶೇಷ ಸಂಗ್ರಹ",
        title: "ಜೋಯಿಡಾ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಆಯ್ದ ತಾಣಗಳು",
        tabs: [
          { id: "all", label: "ಎಲ್ಲಾ ವಾಸ್ತವ್ಯಗಳು" },
          { id: "cottages", label: "ಕಾಟೇಜ್‌ಗಳು" },
          { id: "homestays", label: "ಹೋಮ್‌ಸ್ಟೇಗಳು" },
          { id: "nature-stays", label: "ಪ್ರಕೃತಿ ತಾಣಗಳು" },
          { id: "camps-tents", label: "ಗ್ಲ್ಯಾಂಪಿಂಗ್" },
        ],
        noStaysTitle: "ಈ ವರ್ಗದಲ್ಲಿ ಯಾವುದೇ ವಾಸ್ತವ್ಯ ಕಂಡುಬಂದಿಲ್ಲ",
        noStaysDesc: "ಬೇರೆ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಉತ್ತರ ಕನ್ನಡದ ಎಲ್ಲಾ ತಾಣಗಳನ್ನು ನೋಡಿ.",
        resetFilter: "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ",
        exploreAll: "ಕರ್ನಾಟಕದ ಎಲ್ಲಾ ವಾಸ್ತವ್ಯಗಳನ್ನು ನೋಡಿ",
      },
      destinationsSection: {
        badge: "ನಿಸರ್ಗ ರಮ್ಯ ನಕ್ಷೆ",
        title: "ನೆನಪಿನಲ್ಲಿ ಶಾಶ್ವತವಾಗಿ ಉಳಿಯುವ ತಾಣಗಳು",
        subtitle: "ಪ್ರಾಚೀನ ನದಿ ಕಣಿವೆಗಳು, ಅಸ್ಪೃಶ್ಯ ಮಳೆಕಾಡುಗಳು ಮತ್ತು ಅರಬ್ಬಿ ಸಮುದ್ರದ ಸುಂದರ ಕಡಲತೀರಗಳು.",
        exploreBtn: "ಪ್ರಕೃತಿ ಧಾಮವನ್ನು ಅನ್ವೇಷಿಸಿ",
        launchCenter: "ಪ್ರಾರಂಭಿಕ ಹೃದಯಭಾಗ",
        items: [
          {
            name: "ಜೋಯಿಡಾ ಕಣಿವೆ",
            district: "ಉತ್ತರ ಕನ್ನಡ, ಕರ್ನಾಟಕ",
            slug: "joida",
            tagline: "ಮಳೆಕಾಡುಗಳ ಹಸಿರು ಹೃದಯಭಾಗ",
            description: "೮೫% ಅಸ್ಪೃಶ್ಯ ಹಸಿರು ಅರಣ್ಯ, ಸೂಪಾ ಜಲಾಶಯದ ಹಿನ್ನೀರು ಮತ್ತು ಸಮಯವೇ ನಿಂತುಹೋಗುವಂತಹ ಶಾಂತ ವಾಸ್ತವ್ಯ.",
            propertiesCount: "೪ ಪ್ರಕೃತಿ ತಾಣಗಳು",
            isLaunchHub: true,
          },
          {
            name: "ದಾಂಡೇಲಿ ಕಾರಿಡಾರ್",
            district: "ಉತ್ತರ ಕನ್ನಡ, ಕರ್ನಾಟಕ",
            slug: "dandeli",
            tagline: "ಕಾಳಿ ನದಿಯ ಸಾಹಸ ಮತ್ತು ಹಾರ್ನ್‌ಬಿಲ್ ವನ",
            description: "ಗ್ರೇಡ್ ೩ ರಾಫ್ಟಿಂಗ್, ಸಿಂಥೇರಿ ಬೃಹತ್ ಬಂಡೆಗಳು ಮತ್ತು ದಟ್ಟ ತೇಗದ ಕಾಡಿನ ವನ್ಯಜೀವಿ ಕಾರಿಡಾರ್.",
            propertiesCount: "ನದಿ ತಾಣಗಳು",
            isLaunchHub: false,
          },
          {
            name: "ಗೋಕರ್ಣ ಕರಾವಳಿ",
            district: "ಉತ್ತರ ಕನ್ನಡ, ಕರ್ನಾಟಕ",
            slug: "gokarna",
            tagline: "ಕಾಡು ಮತ್ತು ಅರಬ್ಬೀ ಸಮುದ್ರದ ಸಂಗಮ",
            description: "ಪ್ರಶಾಂತ ಬೆಟ್ಟದ ಕಾಟೇಜ್‌ಗಳು, ಏಕಾಂತ ಕಡಲತೀರದ ನಡಿಗೆ ಮತ್ತು ಸೂರ್ಯಾಸ್ತದ ಸುಂದರ ವರಾಂಡಾಗಳು.",
            propertiesCount: "ಕರಾವಳಿ ತಾಣಗಳು",
            isLaunchHub: false,
          },
          {
            name: "ಕಾರವಾರ ಹಿನ್ನೀರು",
            district: "ಉತ್ತರ ಕನ್ನಡ, ಕರ್ನಾಟಕ",
            slug: "karwar",
            tagline: "ಟಾಗೋರ್ ಮೆಚ್ಚಿದ ಕವಿಗಳ ಕಡಲ ನಗರಿ",
            description: "ಮ್ಯಾಂಗ್ರೋವ್ ಬೋಟಿಂಗ್, ಏಕಾಂತ ದ್ವೀಪ ವಾಸ್ತವ್ಯಗಳು ಮತ್ತು ನಾಲಿಗೆ ಚಪ್ಪರಿಸುವ ಕೊಂಕಣ ಕರಾವಳಿ ಊಟ.",
            propertiesCount: "ದ್ವೀಪ ತಾಣಗಳು",
            isLaunchHub: false,
          },
        ]
      },
      experiencesSection: {
        badge: "ಕೇವಲ ಕೋಣೆಯಲ್ಲ, ಅಪೂರ್ವ ಅನುಭವ",
        title: "ಮನಸ್ಸಿನಲ್ಲಿ ಹೊಸ ಚೈತನ್ಯ ತುಂಬುವ ಸಾಹಸಗಳು",
        subtitle: "ನದಿಯ ಪ್ರತಿಯೊಂದು ತಿರುವು ಮತ್ತು ಗುಪ್ತ ಜಲಪಾತಗಳನ್ನು ಪ್ರೀತಿಸುವ ಸ್ಥಳೀಯ ಮಾರ್ಗದರ್ಶಕರ ನೇರ ನೇತೃತ್ವ.",
        staysWithExp: "ಈ ಅನುಭವವಿರುವ ವಾಸ್ತವ್ಯಗಳು",
        items: [
          {
            title: "ಕಾಳಿ ನದಿ ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್",
            location: "ದಾಂಡೇಲಿ & ಜೋಯಿಡಾ ಗಡಿ",
            duration: "೩.೫ ಗಂಟೆ",
            intensity: "ಗ್ರೇಡ್ ೩ ರಾಪಿಡ್ಸ್",
            description: "ಹಚ್ಚ ಹಸಿರಿನ ಮಳೆಕಾಡು ಕಣಿವೆಯಲ್ಲಿ ನುರಿತ ಮಾರ್ಗದರ್ಶಕರೊಂದಿಗೆ ರೋಮಾಂಚಕ ರಾಫ್ಟಿಂಗ್ ಅನುಭವ.",
            badge: "ರೋಮಾಂಚಕ",
          },
          {
            title: "ಸೂಪಾ ಜಲಾಶಯ ಕಯಾಕಿಂಗ್",
            location: "ಜೋಯಿಡಾ ಜಲಾನಯನ ಪ್ರದೇಶ",
            duration: "೨ ಗಂಟೆ",
            intensity: "ಶಾಂತ & ಸುಲಭ",
            description: "ಮುಸ್ಸಂಜೆಯ ಹೊಂಬಣ್ಣದ ಸಮಯದಲ್ಲಿ ತಿಳಿನೀರಿನ ಜಲಾಶಯದಲ್ಲಿ ನಿರ್ಜನ ಅರಣ್ಯ ದ್ವೀಪಗಳತ್ತ ದೋಣಿ ಪಯಣ.",
            badge: "ಶಾಂತಿಯುತ",
          },
          {
            title: "ಮಸಾಲೆ ಮತ್ತು ಕರಿಮೆಣಸು ತೋಟ ಭೇಟಿ",
            location: "ಪಾರಂಪರಿಕ ಹೋಮ್‌ಸ್ಟೇಗಳು, ಜೋಯಿಡಾ",
            duration: "೧.೫ ಗಂಟೆ",
            intensity: "ಹಿತವಾದ ನಡಿಗೆ",
            description: "ಸ್ಥಳೀಯ ರೈತರೊಂದಿಗೆ ಮಲಬಾರ್ ಕರಿಮೆಣಸು, ವೆನಿಲ್ಲಾ ಮತ್ತು ಅಡಿಕೆ ಬೇಸಾಯದ ಬಗ್ಗೆ ತಿಳಿದುಕೊಳ್ಳಿ.",
            badge: "ಸಾಂಸ್ಕೃತಿಕ",
          },
          {
            title: "ಅಣಶಿ ದಟ್ಟಾರಣ್ಯ & ಹಾರ್ನ್‌ಬಿಲ್ ಪಕ್ಷಿ ವೀಕ್ಷಣೆ",
            location: "ಕಾಳಿ ಹುಲಿ ಸಂರಕ್ಷಿತ ಪ್ರದೇಶ",
            duration: "೩ ಗಂಟೆ",
            intensity: "ಮುಂಜಾನೆಯ ನಡಿಗೆ",
            description: "ಎತ್ತರದ ನಿತ್ಯಹರಿದ್ವರ್ಣ ಮರಗಳ ನೆರಳಿನಲ್ಲಿ ಭವ್ಯ ಗ್ರೇಟ್ ಇಂಡಿಯನ್ ಹಾರ್ನ್‌ಬಿಲ್ ಪಕ್ಷಿಗಳನ್ನು ವೀಕ್ಷಿಸಿ.",
            badge: "ವನ್ಯಜೀವಿ",
          },
        ]
      },
      reviewsSection: {
        badge: "ಪ್ರಯಾಣಿಕರ ಸಂತಸದ ನುಡಿಗಳು",
        title: "ಪ್ರಶಾಂತತೆ ಮತ್ತು ಸಂತೋಷದ ಸುಂದರ ಕಥೆಗಳು",
        subtitle: "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಮಡಿಲಲ್ಲಿ ನೆಮ್ಮದಿ ಕಂಡುಕೊಂಡ ಅತಿಥಿಗಳ ನೈಜ ಅನುಭವಗಳು.",
        items: [
          {
            guestName: "ಅನನ್ಯಾ & ರೋಹನ್ ಕುಲಕರ್ಣಿ",
            origin: "ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕ",
            stayName: "ರಿವರ್ ಮಿಸ್ಟ್ ಹೋಮ್‌ಸ್ಟೇ, ಜೋಯಿಡಾ",
            rating: 5,
            date: "ಅಕ್ಟೋಬರ್ ೨೦೨೬",
            comment:
              "ಆವೋರಾ ಮೂಲಕ ಬುಕಿಂಗ್ ಮಾಡಿದ್ದು ಅತ್ಯಂತ ಸುಲಭ ಮತ್ತು ಸಂತಸದಾಯಕವಾಗಿತ್ತು. ನದಿತೀರದ ಕಾಟೇಜ್ ಫೋಟೋಗಳಲ್ಲಿ ಕಂಡಂತೆಯೇ ಇತ್ತು, ಸ್ಥಳೀಯ ಊಟ ಅದ್ಭುತವಾಗಿತ್ತು ಮತ್ತು ಮಾಲೀಕರ ನೇರ ಸಂಪರ್ಕದಿಂದ ನಮಗೆ ನೆಮ್ಮದಿ ಸಿಕ್ಕಿತು.",
          },
          {
            guestName: "ವಿಕ್ರಮಾದಿತ್ಯ ಹೆಗಡೆ",
            origin: "ಹುಬ್ಬಳ್ಳಿ, ಕರ್ನಾಟಕ",
            stayName: "ಹೆರಿಟೇಜ್ ಪ್ಲಾಂಟೇಶನ್ ಹೋಮ್‌ಸ್ಟೇ",
            rating: 5,
            date: "ಸೆಪ್ಟೆಂಬರ್ ೨೦೨೬",
            comment:
              "ಹೆಚ್ಚಿನ ಪೋರ್ಟಲ್‌ಗಳು ದಾಂಡೇಲಿಯಲ್ಲಿ ಕಮರ್ಷಿಯಲ್ ಹೋಟೆಲ್‌ಗಳನ್ನು ತೋರಿಸುತ್ತವೆ, ಆದರೆ ಆವೋರಾ ನಮಗೆ ಮೆಣಸಿನ ಬಳ್ಳಿಗಳಿಂದ ಸುತ್ತುವರೆದ ನಿಜವಾದ ಕುಟುಂಬದ ಮನೆಯನ್ನು ಹುಡುಕಿಕೊಟ್ಟಿತು. ಯಾವುದೇ ಗುಪ್ತ ಶುಲ್ಕವಿಲ್ಲ.",
          },
          {
            guestName: "ಮೀರಾ & ಸಿದ್ಧಾರ್ಥ ನಾಯರ್",
            origin: "ಪುಣೆ, ಮಹಾರಾಷ್ಟ್ರ",
            stayName: "ಕಾಳಿ ಕ್ಯಾನೋಪಿ ನೇಚರ್ ರಿಟ್ರೀಟ್",
            rating: 5,
            date: "ಆಗಸ್ಟ್ ೨೦೨೬",
            comment:
              "ಇನ್‌ಸ್ಟೆಂಟ್ ಬುಕಿಂಗ್ ಲಾಕ್ ಅತ್ಯುತ್ತಮವಾಗಿ ಕೆಲಸ ಮಾಡಿತು. ನಾವು ಬೆಳಿಗ್ಗೆ ಜಲಾಶಯದಲ್ಲಿ ಕಯಾಕಿಂಗ್ ಮತ್ತು ರಾತ್ರಿ ನಕ್ಷತ್ರಗಳ ಕೆಳಗೆ ಕ್ಯಾಂಪ್‌ಫೈರ್ ಆನಂದಿಸಿದೆವು. ನಿಜವಾದ ಪರಿಸರ ಸ್ನೇಹಿ ಪ್ರವಾಸೋದ್ಯಮ ಮಾನದಂಡ.",
          },
        ]
      },
      hostBanner: {
        badge: "ಆತಿಥೇಯರ ಬಳಗಕ್ಕೆ ಸ್ವಾಗತ",
        title: "ನಿಮ್ಮ ಸುಂದರ ತಾಣವನ್ನು ಪ್ರಕೃತಿ ಪ್ರೇಮಿಗಳೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಿ",
        description: "ಕರ್ನಾಟಕದ ಅತ್ಯುನ್ನತ ನಿಸರ್ಗ ಆತಿಥ್ಯ ನೆಟ್‌ವರ್ಕ್‌ಗೆ ಸೇರಿ. ರಿಯಲ್-ಟೈಮ್ ಕ್ಯಾಲೆಂಡರ್, ನೇರ ಅತಿಥಿ ಪಾವತಿ, ಶೂನ್ಯ ಚಂದಾದಾರಿಕೆ ಶುಲ್ಕ ಮತ್ತು ಜವಾಬ್ದಾರಿಯುತ ಅತಿಥಿಗಳು.",
        listBtn: "ನಿಮ್ಮ ವಾಸ್ತವ್ಯವನ್ನು ಸೇರಿಸಿ",
        pmsLoginBtn: "ಮಾಲೀಕರ PMS ಲಾಗಿನ್",
      },
      faqSection: {
        badge: "ಸ್ಪಷ್ಟ ಉತ್ತರಗಳು",
        title: "ಪದೇ ಪದೇ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು",
        items: [
          {
            q: "ಇತರ ಟ್ರಾವೆಲ್ ಆ್ಯಪ್‌ಗಳಿಗಿಂತ ಆವೋರಾ ಹೇಗೆ ವಿಭಿನ್ನವಾಗಿದೆ?",
            a: "ಆವೋರಾ ಕೇವಲ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ನೈಜ ಪ್ರಕೃತಿ ತಾಣಗಳಿಗಾಗಿಯೇ ಮೀಸಲಾದ ಪ್ರಾದೇಶಿಕ ನೆಟ್‌ವರ್ಕ್ ಆಗಿದೆ. ಉತ್ತರ ಕನ್ನಡದಲ್ಲಿರುವ ನಮ್ಮ ಸ್ಥಳೀಯ ತಂಡವು ಪ್ರತಿಯೊಂದು ತಾಣವನ್ನು ಖುದ್ದು ಭೇಟಿ ನೀಡಿ ಪರಿಶೀಲಿಸುತ್ತದೆ. ಡಬಲ್ ಬುಕಿಂಗ್ ತಡೆಯಲು ಡೇಟಾಬೇಸ್ ಇನ್ವೆಂಟರಿ ಲಾಕಿಂಗ್ ಮತ್ತು ಜಿಎಸ್‌ಟಿ ಸೇರಿದಂತೆ ಸಂಪೂರ್ಣ ಪಾರದರ್ಶಕ ದರವನ್ನು ಒದಗಿಸುತ್ತೇವೆ.",
          },
          {
            q: "ಆವೋರಾ ಡಬಲ್ ಬುಕಿಂಗ್‌ಗಳನ್ನು ಹೇಗೆ ತಡೆಯುತ್ತದೆ?",
            a: "ನಮ್ಮ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಮಾಲೀಕರ ಪ್ರಾಪರ್ಟಿ ಮ್ಯಾನೇಜ್‌ಮೆಂಟ್ ಸಿಸ್ಟಮ್ (PMS) ನೊಂದಿಗೆ ನೇರವಾಗಿ ಸಂಯೋಜಿತವಾದ ಪೆಸಿಮಿಸ್ಟಿಕ್ ಡೇಟಾಬೇಸ್ ಲಾಕಿಂಗ್ ಅನ್ನು ಬಳಸುತ್ತದೆ. ನೀವು ಕಾಯ್ದಿರಿಸುವ ಕ್ಷಣದಲ್ಲೇ ದಿನಾಂಕಗಳು ನೈಜ ಸಮಯದಲ್ಲಿ ಲಾಕ್ ಆಗುತ್ತವೆ.",
          },
          {
            q: "ತೋರಿಸಲಾದ ದರಗಳು ಅಂತಿಮವೇ, ಅಥವಾ ಚೆಕ್-ಇನ್ ಸಮಯದಲ್ಲಿ ಹೆಚ್ಚುವರಿ ಶುಲ್ಕವಿರುತ್ತದೆಯೇ?",
            a: "ಆವೋರಾದಲ್ಲಿನ ಎಲ್ಲಾ ಬೆಲೆಗಳನ್ನು ಮುಂಚಿತವಾಗಿಯೇ ಸಂಪೂರ್ಣವಾಗಿ ತೋರಿಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ಕೊಟೇಶನ್‌ನಲ್ಲಿ ರಾತ್ರಿಯ ದರ, ಅನ್ವಯವಾಗುವ ಜಿಎಸ್‌ಟಿ ತೆರಿಗೆ (೧೨% ಅಥವಾ ೧೮%) ಮತ್ತು ಉಲ್ಲೇಖಿಸಲಾದ ಸೌಲಭ್ಯಗಳು (ಮನೆಯೂಟ, ಕ್ಯಾಂಪ್‌ಫೈರ್ ಇತ್ಯಾದಿ) ಒಳಗೊಂಡಿರುತ್ತದೆ. ಯಾವುದೇ ಅನಧಿಕೃತ ಹೆಚ್ಚುವರಿ ಶುಲ್ಕವಿರುವುದಿಲ್ಲ.",
          },
          {
            q: "ಉತ್ತರ ಕನ್ನಡದಲ್ಲಿರುವ ಮಾಲೀಕರು ತಮ್ಮ ವಾಸ್ತವ್ಯವನ್ನು ಹೇಗೆ ಸೇರಿಸಬಹುದು?",
            a: "ಹೋಮ್‌ಸ್ಟೇ ಮತ್ತು ರೆಸಾರ್ಟ್ ಮಾಲೀಕರು ನಮ್ಮ 'ಹೋಸ್ಟ್ ಆನ್‌ಬೋರ್ಡಿಂಗ್' ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು. ನಮ್ಮ ಸ್ಥಳೀಯ ತಂಡವು ಸ್ಥಳಕ್ಕೆ ಬಂದು ಪರಿಶೀಲಿಸಿ, ನಿಮ್ಮ ಕೊಠಡಿಗಳು ಮತ್ತು ದರಗಳನ್ನು ಕಾನ್ಫಿಗರ್ ಮಾಡಿ ಲೈವ್ ಮಾಡುತ್ತದೆ.",
          },
        ]
      }
    },
    propertyCard: {
      instantLock: "ತ್ವರಿತ ಲಾಕ್",
      verifiedReviews: (count) => `(${toKannadaDigits(count)} ಪರಿಶೀಲಿಸಿದ ವಿಮರ್ಶೆಗಳು)`,
      inPersonVetted: "ಸ್ಥಳದಲ್ಲೇ ಪರಿಶೀಲಿಸಿದ ಆತಿಥ್ಯ",
      moreAmenities: (count) => `+${toKannadaDigits(count)} ಇನ್ನಷ್ಟು`,
      startingRate: "ಆರಂಭಿಕ ದರ",
      perNight: "/ ರಾತ್ರಿ",
      exploreStay: "ವಿವರಗಳನ್ನು ನೋಡಿ",
      karnataka: "ಕರ್ನಾಟಕ",
    },
    destinations: {
      title: "ಪ್ರಮುಖ ತಾಣಗಳು",
      subtitle: "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ದಟ್ಟ ಹಸಿರು ಕಾನನ ಮತ್ತು ನದಿ ಕಣಿವೆಗಳ ಸೌಂದರ್ಯ.",
      staysAvailable: (count) => `${toKannadaDigits(count)} ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯಗಳು`,
      exploreDestination: "ವಾಸ್ತವ್ಯಗಳನ್ನು ನೋಡಿ"
    },
    stays: {
      featuredTitle: "ಆತಿಥ್ಯ ನೀಡುವ ಸುಂದರ ತಾಣಗಳು",
      featuredSubtitle: "ಪರಿಶೀಲಿಸಿದ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ ಸ್ಥಳೀಯ ಆತಿಥ್ಯ.",
      startingFrom: "ಆರಂಭಿಕ ದರ",
      perNight: "ಪ್ರತಿ ರಾತ್ರಿಗೆ",
      instantBook: "ತಕ್ಷಣ ಬುಕ್ ಮಾಡಿ",
      requestToBook: "ಬುಕಿಂಗ್ ಕೋರಿಕೆ ಸಲ್ಲಿಸಿ",
      viewDetails: "ವಿವರಗಳನ್ನು ನೋಡಿ",
      bookNow: "ಈಗಲೇ ಕಾಯ್ದಿರಿಸಿ",
      verifiedStay: "ದೃಢೀಕೃತ ವಾಸ್ತವ್ಯ",
      noStaysFound: "ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುವ ಯಾವುದೇ ವಾಸ್ತವ್ಯ ಕಂಡುಬಂದಿಲ್ಲ.",
      reviewsCount: (count) => `(${toKannadaDigits(count)} ವಿಮರ್ಶೆಗಳು)`,
      taxIncluded: "+ ತೆರಿಗೆಗಳು"
    },
    categories: {
      title: "ವರ್ಗಗಳ ಮೂಲಕ ಅನ್ವೇಷಿಸಿ",
      subtitle: "ನಿಮ್ಮ ಪ್ರವಾಸಕ್ಕೆ ಸರಿಹೊಂದುವ ವಾಸ್ತವ್ಯ ಶೈಲಿಯನ್ನು ಆರಿಸಿ.",
      allCategories: "ಎಲ್ಲಾ ವರ್ಗಗಳು"
    },
    booking: {
      summaryTitle: "ಬುಕಿಂಗ್ ವಿವರಣೆ",
      nightlyRate: "ರಾತ್ರಿಯ ಸರಾಸರಿ ದರ",
      nights: "ರಾತ್ರಿಗಳು",
      subtotal: "ಉಪಮೊತ್ತ",
      taxes: "ಜಿಎಸ್‌ಟಿ ತೆರಿಗೆಗಳು (೧೨%)",
      fees: "ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಶುಲ್ಕ",
      total: "ಒಟ್ಟು ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ",
      guestDetails: "ಮುಖ್ಯ ಅತಿಥಿಯ ಮಾಹಿತಿ",
      fullName: "ಪೂರ್ಣ ಹೆಸರು",
      email: "ಇಮೇಲ್ ವಿಳಾಸ",
      phone: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
      specialRequests: "ವಿಶೇಷ ವಿನಂತಿಗಳು (ಐಚ್ಛಿಕ)",
      confirmAndPay: "ದೃಢೀಕರಿಸಿ ಮತ್ತು ಮುಂದುವರಿಯಿರಿ",
      confirmRequest: "ಬುಕಿಂಗ್ ವಿನಂತಿ ಕಳುಹಿಸಿ",
      status: {
        confirmed: "ದೃಢೀಕರಿಸಲಾಗಿದೆ",
        pendingPayment: "ಪಾವತಿ ಬಾಕಿ ಇದೆ",
        checkedIn: "ಚೆಕ್-ಇನ್ ಆಗಿದೆ",
        completed: "ಪೂರ್ಣಗೊಂಡಿದೆ",
        cancelled: "ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ",
        rejected: "ನಿರಾಕರಿಸಲಾಗಿದೆ"
      }
    },
    enquiry: {
      title: "ಮಾಲೀಕರಿಗೆ ವಿಚಾರಣೆ ಕಳುಹಿಸಿ",
      messagePrompt: "ಆಹಾರ, ತೋಟದ ಭೇಟಿ ಅಥವಾ ದಾರಿ ಬಗ್ಗೆ ಮಾಲೀಕರನ್ನು ವಿಚಾರಿಸಿ...",
      sendEnquiry: "ವಿಚಾರಣೆ ಕಳುಹಿಸಿ",
      submittedSuccess: "ನಿಮ್ಮ ವಿಚಾರಣೆಯನ್ನು ಮಾಲೀಕರಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ."
    },
    onboarding: {
      welcomeTitle: "ಆವೋರಾಗೆ ಸುಸ್ವಾಗತ",
      welcomeSubtitle: "ಕರ್ನಾಟಕದ ನೈಸರ್ಗಿಕ ತಾಣಗಳು ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ವಾಸ್ತವ್ಯಗಳ ಕೇಂದ್ರ.",
      guideBadge: "ಆವೋರಾ ಮಾರ್ಗದರ್ಶಿ",
      tagLaunch: "ಜೋಯಿಡಾ ತಾಣದ ಆರಂಭ",
      tagPricing: "ಪಾರದರ್ಶಕ ದರಗಳು",
      tagBooking: "ತ್ವರಿತ & ನೇರ ಬುಕಿಂಗ್",
      tagVouchers: "ಲೈವ್ ಡಿಜಿಟಲ್ ವೋಚರ್‌ಗಳು",
      step1Title: "೧. ವಾಸ್ತವ್ಯ ಹುಡುಕಿ",
      step1Desc: "ಜೋಯಿಡಾ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಹೋಮ್‌ಸ್ಟೇಗಳು ಮತ್ತು ಕಾಟೇಜ್‌ಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",
      step2Title: "೨. ಸೌಲಭ್ಯಗಳು ಮತ್ತು ದರಗಳನ್ನು ಹೋಲಿಸಿ",
      step2Desc: "ಸ್ಪಷ್ಟ ದರಗಳು, ಯಾವುದೇ ಮರೆಮಾಚಿದ ಶುಲ್ಕವಿಲ್ಲ, ನೈಜ ಛಾಯಾಚಿತ್ರಗಳು.",
      step3Title: "೩. ವಿಚಾರಿಸಿ ಅಥವಾ ಬುಕ್ ಮಾಡಿ",
      step3Desc: "ತಕ್ಷಣ ಕಾಯ್ದಿರಿಸಿ ಅಥವಾ ಸ್ಥಳೀಯ ಮಾಲೀಕರೊಂದಿಗೆ ನೇರ ಸಂಪರ್ಕ ಸಾಧಿಸಿ.",
      step4Title: "೪. ನಿಮ್ಮ ಕಾಯ್ದಿರಿಸುವಿಕೆಯನ್ನು ನಿರ್ವಹಿಸಿ",
      step4Desc: "ನಿಮ್ಮ ಬುಕಿಂಗ್ ಮಾಹಿತಿ ಮತ್ತು ವಿವರಗಳನ್ನು ಮೊಬೈಲ್‌ನಲ್ಲಿ ಸುಲಭವಾಗಿ ಪಡೆಯಿರಿ.",
      getStarted: "ಪ್ರಾರಂಭಿಸಿ",
      next: "ಮುಂದೆ",
      skip: "ಮುಂದೂಡಿ"
    },
    footer: {
      aboutText: "ಆವೋರಾ (AAVORA) ಕರ್ನಾಟಕದ ನೈಸರ್ಗಿಕ ಪ್ರವಾಸೋದ್ಯಮ ಮತ್ತು ಹೋಮ್‌ಸ್ಟೇ ವಾಸ್ತವ್ಯಗಳನ್ನು ಒಗ್ಗೂಡಿಸುವ ಸುಧಾರಿತ ವೇದಿಕೆಯಾಗಿದೆ. ನದಿತೀರದ ಕಾಟೇಜ್‌ಗಳು, ತೋಟದ ಹೋಮ್‌ಸ್ಟೇಗಳು ಮತ್ತು ಪರಿಸರ ಸ್ನೇಹಿ ತಾಣಗಳಿಗೆ ವಿಶ್ವಾಸಾರ್ಹ ತಾಣ.",
      quickLinks: "ಮುಖ್ಯ ಲಿಂಕ್‌ಗಳು",
      contact: "ಸಂಪರ್ಕ ಮತ್ತು ಬೆಂಬಲ",
      copyright: `© ${toKannadaDigits(new Date().getFullYear())} ಆವೋರಾ ಹಾಸ್ಪಿಟಾಲಿಟಿ ಟೆಕ್ನಾಲಜೀಸ್. ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.`,
      joidaFocus: "ಪ್ರಾರಂಭಿಕ ಹಂತ: ಜೋಯಿಡಾ ತಾಲೂಕು, ಉತ್ತರ ಕನ್ನಡ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ, ಭಾರತ.",
      forestBadge: "೮೫% ಅರಣ್ಯ ಹೊದಿಕೆ • ಜೋಯಿಡಾ ಕಣಿವೆ",
      vettedBadge: "೧೦೦% ಸ್ಥಳದಲ್ಲೇ ಪರಿಶೀಲಿಸಿದ ತಾಣಗಳು",
      destinationsTitle: "ಪ್ರಮುಖ ತಾಣಗಳು",
      stayTypesTitle: "ವಾಸ್ತವ್ಯ ಶೈಲಿಗಳು",
      hostTitle: "ಆತಿಥೇಯರ ಬಳಗ",
      allSanctuaries: "ಕರ್ನಾಟಕದ ಎಲ್ಲಾ ತಾಣಗಳು →",
      terms: "ನಿಯಮಗಳು",
      privacy: "ಗೌಪ್ಯತೆ",
      support: "ಬೆಂಬಲ",
      destinationsList: {
        joida: "ಜೋಯಿಡಾ ಮಳೆಕಾಡು",
        joidaHub: "ಮುಖ್ಯ ಕೇಂದ್ರ",
        dandeli: "ದಾಂಡೇಲಿ ಕಾಳಿ ನದಿ ತೀರ",
        gokarna: "ಗೋಕರ್ಣ ಕರಾವಳಿ ಬೆಟ್ಟಗಳು",
        karwar: "ಕಾರವಾರ ಹಿನ್ನೀರು ಮತ್ತು ನದೀಮುಖ",
      },
      stayTypesList: {
        cottages: "ನದಿ ತೀರದ ಕಾಟೇಜ್‌ಗಳು",
        homestays: "ತೋಟದ ಹೋಮ್‌ಸ್ಟೇಗಳು",
        glamping: "ಅರಣ್ಯ ಗ್ಲ್ಯಾಂಪಿಂಗ್ & ಟೆಂಟ್‌ಗಳು",
        instantStays: "ತ್ವರಿತ ಬುಕಿಂಗ್ ವಾಸ್ತವ್ಯಗಳು",
        experiences: "ಕಾಳಿ ನಿಸರ್ಗ ಅನುಭವಗಳು",
        activities: "ನದಿ & ಅರಣ್ಯ ಚಟುವಟಿಕೆಗಳು",
      },
    },
    auth: {
      welcomeBack: "ಕರಾವಳಿಗೋಗೆ ಮರಳಿ ಸುಸ್ವಾಗತ",
      joinAavora: "ಆವೋರಾಗೆ ಸೇರಿ",
      signInSubtitle: "ನಿಮ್ಮ ವಾಸ್ತವ್ಯಗಳು, ವಿಚಾರಣೆಗಳು ಮತ್ತು ಬುಕಿಂಗ್‌ಗಳನ್ನು ನೋಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      joinSubtitle: "ಕರ್ನಾಟಕದಾದ್ಯಂತ ವಾಸ್ತವ್ಯಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲು ಮತ್ತು ನಿರ್ವಹಿಸಲು ಖಾತೆ ರಚಿಸಿ.",
      quickDemo: "ತ್ವರಿತ ಡೆಮೊ ಲಾಗಿನ್ (ಒಂದೇ ಕ್ಲಿಕ್)",
      signInTab: "ಸೈನ್ ಇನ್",
      createAccountTab: "ಸೈನ್ ಅಪ್ (Sign Up)",
      email: "ಇಮೇಲ್ ವಿಳಾಸ",
      password: "ಗುಪ್ತಪದ (ಪಾಸ್‌ವರ್ಡ್)",
      fullName: "ಪೂರ್ಣ ಹೆಸರು",
      phone: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
      accountRole: "ಖಾತೆ ಪಾತ್ರ",
      roleGuest: "ಪ್ರವಾಸಿಗ / ಅತಿಥಿ",
      roleHost: "ವಾಸ್ತವ್ಯದ ಮಾಲೀಕರು (ಹೋಸ್ಟ್)",
      signInButton: "ಆವೋರಾಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ",
      createAccountButton: "ಸೈನ್ ಅಪ್ (Sign Up)",
      noAccount: "ಖಾತೆ ಇಲ್ಲವೇ? ಹೊಸದಾಗಿ ರಚಿಸಿ",
      haveAccount: "ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿದ್ದೀರಾ? ಸೈನ್ ಇನ್ ಮಾಡಿ",
      signingIn: "ಸೈನ್ ಇನ್ ಆಗುತ್ತಿದೆ...",
      creatingAccount: "ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ...",
      continueWithGoogle: "Google ಮೂಲಕ ಮುಂದುವರಿಸಿ",
      signingInWithGoogle: "Google ಗೆ ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ...",
      googleSubtitle: "ಕರ್ನಾಟಕದ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಇಕೋ-ವಾಸ್ತವ್ಯಕ್ಕೆ ಸುಸ್ವಾಗತ",
      googleHelper: "ನಿಮ್ಮ KaravaliGo ಪ್ರವಾಸಿ ಖಾತೆಗೆ ಸೈನ್ ಇನ್ ಆಗಲು ಅಥವಾ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಖಾತೆ ತೆರೆಯಲು ನಿಮ್ಮ Google ಖಾತೆಯನ್ನು ಬಳಸಿ.",
    },
    explorePage: {
      badge: "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು & ಕರ್ನಾಟಕದ ಆಯ್ದ ತಾಣಗಳು",
      title: "ಕರ್ನಾಟಕದಲ್ಲಿ ವಾಸ್ತವ್ಯಗಳನ್ನು ಹುಡುಕಿ",
      showingResults: (count) => `${toKannadaDigits(count)} ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ (ಆರಂಭ: ಜೋಯಿಡಾ & ಉತ್ತರ ಕನ್ನಡ)`,
      filters: "ಫಿಲ್ಟರ್‌ಗಳು",
      sort: "ವಿಂಗಡಣೆ:",
      sortFeatured: "ವಿಶೇಷ ಆಯ್ಕೆಗಳು ಮೊದಲು",
      sortPriceAsc: "ದರ: ಕಡಿಮೆಯಿಂದ ಹೆಚ್ಚು",
      sortPriceDesc: "ದರ: ಹೆಚ್ಚಿನಿಂದ ಕಡಿಮೆ",
      sortNewest: "ಹೊಸದಾಗಿ ಸೇರಿಸಿದವು",
      refineSearch: "ಹುಡುಕಾಟವನ್ನು ಪರಿಷ್ಕರಿಸಿ",
      clearAll: "ಎಲ್ಲವನ್ನೂ ತೆರವುಗೊಳಿಸಿ",
      destinationFilter: "ತಾಣ (ಸ್ಥಳ)",
      allDestinations: "ಎಲ್ಲಾ ತಾಣಗಳು",
      categoryFilter: "ವರ್ಗ",
      allCategories: "ಎಲ್ಲಾ ವರ್ಗಗಳು",
      priceRange: "ದರ ಶ್ರೇಣಿ (ಪ್ರತಿ ರಾತ್ರಿಗೆ)",
      minPrice: "ಕನಿಷ್ಠ (₹)",
      maxPrice: "ಗರಿಷ್ಠ (₹)",
      instantBookingOnly: "ತಕ್ಷಣ ಬುಕಿಂಗ್ ಮಾತ್ರ",
      amenities: "ಸೌಲಭ್ಯಗಳು",
      noResultsTitle: "ಯಾವುದೇ ವಾಸ್ತವ್ಯಗಳು ಕಂಡುಬಂದಿಲ್ಲ",
      noResultsDesc: "ನಿಮ್ಮ ದರ ಮಿತಿಯನ್ನು ಹೆಚ್ಚಿಸಿ ಅಥವಾ ಸೌಲಭ್ಯಗಳ ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ ಪುನಃ ಪ್ರಯತ್ನಿಸಿ.",
      resetFilters: "ಎಲ್ಲಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ರದ್ದುಗೊಳಿಸಿ",
    },
    stayDetail: {
      backToExplore: "ಎಕ್ಸ್‌ಪ್ಲೋರ್‌ಗೆ ಹಿಂತಿರುಗಿ",
      verifiedBadge: "✨ ಪರಿಶೀಲಿಸಿದ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ತಾಣ",
      directInquiry: "ನೇರ ಆತಿಥೇಯ ವಿಚಾರಣೆ",
      primaryView: "ಮುಖ್ಯ ತಾಣದ ನೋಟ",
      secondaryView: (num: number) => `ನೋಟ ${toKannadaDigits(num)}`,
      atmosphereHeritage: "ವಾತಾವರಣ & ಪರಂಪರೆ",
      aboutTitle: "ಈ ತಾಣದ ಕುರಿತು",
      amenitiesTitle: "ಸೌಲಭ್ಯಗಳು & ಅರಣ್ಯ ಅನುಭವಗಳು",
      selectAccommodation: "ನಿಮ್ಮ ವಾಸ್ತವ್ಯ ಕೊಠಡಿ ಆರಿಸಿ",
      availableUnits: (count: number) => `${toKannadaDigits(count)} ಪ್ರತ್ಯೇಕ ಕಾಟೇಜ್‌ಗಳು/ಕೊಠಡಿಗಳು ಲಭ್ಯವಿವೆ`,
      perNightTax: "ಪ್ರತಿ ರಾತ್ರಿಗೆ + ತೆರಿಗೆ",
      policiesTitle: "ತಾಣದ ನಿಯಮಗಳು & ಚೆಕ್-ಇನ್ ಸಲಹೆಗಳು",
      arrivalDeparture: "ಆಗಮನ & ನಿರ್ಗಮನ",
      checkInTime: "ಚೆಕ್-ಇನ್",
      checkOutTime: "ಚೆಕ್-ಔಟ್",
      cancellationProtocol: "ರದ್ದತಿ ನೀತಿ",
      ecoGuidelines: "ಪರಿಸರ-ವಲಯ ನಿಯಮಗಳು",
      guestReviewsTitle: "ಅತಿಥಿ ಅನುಭವಗಳು & ವಿಮರ್ಶೆಗಳು",
      guestReviewsSubtitle: "ಕರ್ನಾಟಕ ಹಾಗೂ ಭಾರತದ ಪ್ರಯಾಣಿಕರಿಂದ ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯಗಳು",
      noReviewsYet: "ಈ ತಾಣಕ್ಕೆ ಇನ್ನೂ ಯಾವುದೇ ಅತಿಥಿ ವಿಮರ್ಶೆಗಳು ದಾಖಲಾಗಿಲ್ಲ. ಇದನ್ನು ಅನ್ವೇಷಿಸುವ ಮೊದಲಿಗರಾಗಿ!",
      hostResponse: "ಆತಿಥೇಯರ ಪ್ರತಿಕ್ರಿಯೆ:",
      directRate: "ನೇರ ದರ",
      perNight: " / ರಾತ್ರಿ",
      checkInLabel: "ಚೆಕ್-ಇನ್",
      checkOutLabel: "ಚೆಕ್-ಔಟ್",
      travelersLabel: "ಪ್ರಯಾಣಿಕರು",
      travelerOption: (count: number) => `${toKannadaDigits(count)} ಪ್ರಯಾಣಿಕರು`,
      verifyingInventory: "ಲೈವ್ ದಾಸ್ತಾನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
      taxBreakdown: "ಆತಿಥ್ಯ ಜಿಎಸ್‌ಟಿ & ರಾಜ್ಯ ಪರಿಸರ ತೆರಿಗೆ (೧೨%)",
      totalPayable: "ಒಟ್ಟು ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ",
      lockingInventory: "ದಾಸ್ತಾನು ಲಾಕ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
      reserveInstantly: "ತಕ್ಷಣ ಕಾಯ್ದಿರಿಸಿ",
      requestReservation: "ಬುಕಿಂಗ್ ವಿನಂತಿ ಕಳುಹಿಸಿ",
      concurrencyNotice: "ಏಕಕಾಲೀನ ಬುಕಿಂಗ್ ಲಾಕ್ ಡಬಲ್-ಬುಕಿಂಗ್ ಅನ್ನು ತಡೆಯುತ್ತದೆ.",
      nightsTotal: (count: number) => `ಒಟ್ಟು ${toKannadaDigits(count)} ರಾತ್ರಿಗಳು`,
      reserveNow: "ಈಗಲೇ ಕಾಯ್ದಿರಿಸಿ",
      requestStay: "ವಾಸ್ತವ್ಯಕ್ಕೆ ವಿನಂತಿಸಿ",
      inquiryModalTitle: (name: string) => `${name} ಅವರೊಂದಿಗೆ ವಿಚಾರಿಸಿ`,
      inquiryModalDesc: "ಆಹಾರದ ಆಯ್ಕೆಗಳು, ಮಾರ್ಗದರ್ಶನದ ಟ್ರೆಕ್‌ಗಳು ಅಥವಾ ಗುಂಪು ಬುಕಿಂಗ್ ಕುರಿತು ನೇರ ಸಂದೇಶ ಕಳುಹಿಸಿ.",
      inquirySuccessMsg: "ನಿಮ್ಮ ವಿಚಾರಣೆಯನ್ನು ತಾಣದ ಮ್ಯಾನೇಜರ್‌ಗೆ ತಲುಪಿಸಲಾಗಿದೆ!",
      inquiryPlaceholder: "ನಮಸ್ಕಾರ, ನಾವು ೨ ರಾತ್ರಿಗಳ ಪ್ರಕೃತಿ ಪ್ರವಾಸ ಯೋಜಿಸುತ್ತಿದ್ದೇವೆ. ಕಾಳಿ ನದಿ ಕಯಾಕಿಂಗ್ ಮತ್ತು ಪಕ್ಷಿವೀಕ್ಷಣೆ ಮಾರ್ಗದರ್ಶನದ ಬಗ್ಗೆ ತಿಳಿಸುವಿರಾ?",
      cancel: "ರದ್ದುಮಾಡಿ",
      sendInquiry: "ವಿಚಾರಣೆ ಕಳುಹಿಸಿ"
    },
    myBookings: {
      title: "ನನ್ನ ನಿಸರ್ಗ ವಾಸ್ತವ್ಯಗಳು & ಕಾಯ್ದಿರಿಸುವಿಕೆಗಳು",
      subtitle: "ನಿಮ್ಮ ಖಚಿತ ಬುಕಿಂಗ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸಿ, ಆಫ್‌ಲೈನ್ ಟ್ರಾವೆಲ್ ವೋಚರ್‌ಗಳನ್ನು ಪಡೆಯಿರಿ ಮತ್ತು ಅನುಭವಗಳನ್ನು ವಿಮರ್ಶಿಸಿ.",
      loading: "ನಿಮ್ಮ ಖಾತೆಯ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
      signInPromptTitle: "ಬುಕಿಂಗ್‌ಗಳನ್ನು ನೋಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ",
      signInPromptSubtitle: "ದೃಢೀಕೃತ ವೋಚರ್‌ಗಳು, ಚೆಕ್-ಇನ್ ಮಾರ್ಗದರ್ಶಿ ಮತ್ತು ರದ್ದತಿ ಆಯ್ಕೆಗಳನ್ನು ಪಡೆಯಿರಿ.",
      signInButton: "ಈಗಲೇ ಸೈನ್ ಇನ್ ಮಾಡಿ",
      statusConfirmed: "ದೃಢೀಕರಿಸಲಾಗಿದೆ",
      statusCompleted: "ಪೂರ್ಣಗೊಂಡಿದೆ",
      statusPending: "ಬಾಕಿ ಇದೆ",
      statusCancelled: "ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ",
      noBookingsTitle: "ಯಾವುದೇ ಬುಕಿಂಗ್‌ಗಳು ಕಂಡುಬಂದಿಲ್ಲ",
      noBookingsSubtitle: "ನೀವು ಇನ್ನೂ ಯಾವುದೇ ತಾಣಗಳನ್ನು ಕಾಯ್ದಿರಿಸಿಲ್ಲ. ಜೋಯಿಡಾದ ಸುಂದರ ಹೋಮ್‌ಸ್ಟೇಗಳನ್ನು ಅನ್ವೇಷಿಸಿ!",
      exploreButton: "ವಾಸ್ತವ್ಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ",
      refLabel: "ಉಲ್ಲೇಖ ಸಂ.:",
      viewVoucher: "ಟ್ರಾವೆಲ್ ವೋಚರ್ ನೋಡಿ",
      cancelButton: "ಬುಕಿಂಗ್ ರದ್ದುಮಾಡಿ",
      cancelling: "ರದ್ದುಗೊಳಿಸಲಾಗುತ್ತಿದೆ...",
      cancelPrompt: "ದಯವಿಟ್ಟು ರದ್ದುಮಾಡಲು ಕಾರಣವನ್ನು ತಿಳಿಸಿ:",
      reviewModalTitle: "ನಿಮ್ಮ ಅನುಭವವನ್ನು ವಿಮರ್ಶಿಸಿ",
      reviewRating: "ರೇಟಿಂಗ್:",
      reviewPlaceholder: "ಆತಿಥ್ಯ, ಸ್ಥಳೀಯ ಆಹಾರ, ಶಾಂತಿಯುತ ಪರಿಸರ ಹೇಗಿತ್ತು ಎಂದು ಹಂಚಿಕೊಳ್ಳಿ...",
      reviewSubmit: "ವಿಮರ್ಶೆ ಸಲ್ಲಿಸಿ",
      reviewSubmitting: "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...",
      reviewSuccess: "ನಿಮ್ಮ ಅನುಭವವನ್ನು ಹಂಚಿಕೊಂಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ವಿಮರ್ಶೆ ಪ್ರಕಟವಾಗಿದೆ.",
      close: "ಮುಚ್ಚಿ"
    },
    voucherPage: {
      backLink: "ನನ್ನ ಬುಕಿಂಗ್‌ಗಳು",
      printPass: "ಪ್ರವಾಸ ಪಾಸ್ ಪ್ರಿಂಟ್ ಮಾಡಿ",
      retrieving: "ಪರಿಶೀಲಿಸಿದ ಟ್ರಾವೆಲ್ ವೋಚರ್ ಪಡೆಯಲಾಗುತ್ತಿದೆ...",
      notFoundTitle: "ವೋಚರ್ ಕಂಡುಬಂದಿಲ್ಲ",
      notFoundDesc: "ಈ ಬುಕಿಂಗ್ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
      viewAllButton: "ಎಲ್ಲಾ ಬುಕಿಂಗ್‌ಗಳನ್ನು ನೋಡಿ",
      badge: "ಪರಿಶೀಲಿಸಿದ ಪ್ರವಾಸ ವಿವರ & ಟ್ರಾವೆಲ್ ವೋಚರ್",
      title: "ಅಧಿಕೃತ ವಾಸ್ತವ್ಯ ಕಾಯ್ದಿರಿಸುವಿಕೆ ಪಾಸ್",
      refLabel: "ಬುಕಿಂಗ್ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ",
      statusLabel: "ಸ್ಥಿತಿ",
      primaryGuest: "ಮುಖ್ಯ ಅತಿಥಿ",
      phone: "ಮೊಬೈಲ್",
      email: "ಇಮೇಲ್",
      stayDates: "ವಾಸ್ತವ್ಯದ ದಿನಾಂಕಗಳು",
      checkIn: "ಚೆಕ್-ಇನ್",
      checkOut: "ಚೆಕ್-ಔಟ್",
      duration: (nights: number) => `${toKannadaDigits(nights)} ರಾತ್ರಿಗಳು`,
      unitReserved: "ಕಾಯ್ದಿರಿಸಿದ ಕೊಠಡಿ",
      totalPaid: "ಒಟ್ಟು ಪಾವತಿಸಿದ ಮೊತ್ತ",
      guarantee: "೧೦೦% ನೇರ ಆತಿಥೇಯ ದರ ಖಾತರಿ — ಆವೋರಾ ಸುರಕ್ಷಿತ ಗೇಟ್‌ವೇ ಮೂಲಕ ಪಾವತಿಸಲಾಗಿದೆ",
      hostContact: "ಆತಿಥೇಯರು & ತಾಣದ ವಿವರಗಳು",
      advisoryTitle: "ಪ್ರಮುಖ ಆಗಮನ ಸಲಹೆ",
      advisoryText: "ಜೋಯಿಡಾ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ದಟ್ಟಾರಣ್ಯ ವಲಯವಾಗಿರುವುದರಿಂದ, ಕಾಡಿನ ರಸ್ತೆಗಳಲ್ಲಿ ಮೊಬೈಲ್ ನೆಟ್‌ವರ್ಕ್ (BSNL/Jio) ಅಸ್ಥಿರವಾಗಿರಬಹುದು. ಕಣಿವೆಗೆ ಪ್ರವೇಶಿಸುವ ಮೊದಲು ಈ ವೋಚರ್ ಅನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಅಥವಾ ಪ್ರಿಂಟ್ ಮಾಡಲು ನಾವು ಶಿಫಾರಸು ಮಾಡುತ್ತೇವೆ."
    },
    aboutPage: {
      badge: "ನಮ್ಮ ಕಥೆ & ಪರಂಪರೆ",
      heroTitle: "ಜೋಯಿಡಾದ ಮಳೆಕಾಡುಗಳಲ್ಲಿ ನೆಲೆಗೊಂಡಿದೆ. ಪ್ರಕೃತಿ ಪ್ರೇಮಿಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.",
      heroSubtitle: "ಆವೋರಾ ಒಂದು ಸರಳ ನಂಬಿಕೆಯಿಂದ ಪ್ರಾರಂಭವಾಯಿತು: ಪ್ರಯಾಣವು ನಿಮ್ಮ ಮನಸ್ಸನ್ನು ಪುನರುಜ್ಜೀವನಗೊಳಿಸಬೇಕು, ಸ್ಥಳೀಯ ಸಮುದಾಯಗಳನ್ನು ಗೌರವಿಸಬೇಕು ಮತ್ತು ಸ್ವಂತ ಮನೆಯಂತೆಯೇ ಭಾಸವಾಗಬೇಕು.",
      whyJoidaTitle: "ನಾವು ಉತ್ತರ ಕನ್ನಡದ ಜೋಯಿಡಾದಲ್ಲಿ ಏಕೆ ಪ್ರಾರಂಭಿಸಿದೆವು?",
      whyJoidaSubtitle: "ಕರ್ನಾಟಕದಾದ್ಯಂತ ವಿಸ್ತರಿಸುವ ಮೊದಲು, ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಅತ್ಯಂತ ಹಸಿರಾದ, ಜೀವವೈವಿಧ್ಯಮಯ ತಾಲೂಕುಗಳಲ್ಲಿ ಒಂದಾದ ಜೋಯಿಡಾವನ್ನು ನಮ್ಮ ತಳಹದಿಯನ್ನಾಗಿ ಆರಿಸಿಕೊಂಡೆವು.",
      pillar1Title: "ಪರಿಸರ ಸಂರಕ್ಷಣೆಗೆ ಮೊದಲ ಆದ್ಯತೆ",
      pillar1Desc: "ಪರಿಸರ ಕಾಳಜಿ, ಮಳೆನೀರು ಕೊಯ್ಲು, ಸೌರಶಕ್ತಿ ಮತ್ತು ಹಿತ್ತಲ ತೋಟದ ಸಾವಯವ ಊಟ ನೀಡುವ ವಾಸ್ತವ್ಯಗಳೊಂದಿಗೆ ಮಾತ್ರ ನಾವು ಕೈಜೋಡಿಸುತ್ತೇವೆ.",
      pillar2Title: "ಸ್ಥಳೀಯ ಆತಿಥೇಯರ ಸಬಲೀಕರಣ",
      pillar2Desc: "ಕುಟುಂಬ ನಡೆಸುವ ಹೋಮ್‌ಸ್ಟೇಗಳಿಗೆ ಆಧುನಿಕ ಬುಕಿಂಗ್ ತಂತ್ರಜ್ಞಾನ ಒದಗಿಸುವ ಮೂಲಕ, ಕೊಠಡಿ ಬಾಡಿಗೆಯ ೧೦೦% ಹಣ ಸ್ಥಳೀಯ ಆರ್ಥಿಕತೆಯಲ್ಲೇ ಉಳಿಯುತ್ತದೆ.",
      pillar3Title: "ಶೂನ್ಯ ನಕಲಿ ವಾಸ್ತವ್ಯಗಳು",
      pillar3Desc: "ಪ್ರತಿಯೊಂದು ತಾಣವನ್ನು ಖುದ್ದಾಗಿ ಭೇಟಿ ನೀಡಿ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಮಧ್ಯವರ್ತಿಗಳ ದುಬಾರಿ ಶುಲ್ಕಗಳು ಅಥವಾ ನಕಲಿ ವಿಮರ್ಶೆಗಳಿಗೆ ಇಲ್ಲಿ ಅವಕಾಶವಿಲ್ಲ.",
      quote: "ನಾವು ಕೇವಲ ಕೊಠಡಿಗಳನ್ನು ಬುಕ್ ಮಾಡುವುದಿಲ್ಲ. ಮಂಜು ಕವಿದ ಮುಂಜಾನೆಗಳು, ಬೆಟ್ಟದ ತೊರೆಗಳು ಮತ್ತು ಅಡಿಕೆ ತೋಟಗಳ ನಡುವಿನ ಬೆಚ್ಚಗಿನ ಮನೆಯೂಟದೊಂದಿಗೆ ನಿಮ್ಮನ್ನು ಬೆಸೆಯುತ್ತೇವೆ.",
      exploreButton: "ನಮ್ಮ ವಾಸ್ತವ್ಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ"
    },
    contactPage: {
      badge: "ಸಹಾಯ & ಕನ್ಸಿಯರ್ಜ್",
      heroTitle: "ನಾವು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ಇಲ್ಲಿದ್ದೇವೆ",
      heroSubtitle: "ಬುಕಿಂಗ್ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ, ನಿಮ್ಮ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಮಾರ್ಗವನ್ನು ಯೋಜಿಸುತ್ತಿದ್ದೀರಾ ಅಥವಾ ನಿಮ್ಮ ಹೋಮ್‌ಸ್ಟೇ ನೋಂದಾಯಿಸಲು ಬಯಸುವಿರಾ? ನಮ್ಮ ಸ್ಥಳೀಯ ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      deskTitle: "ಸ್ಥಳೀಯ ಕಾರ್ಯನಿರ್ವಹಣಾ ಕಚೇರಿ",
      regionalOfficeTitle: "ಪ್ರಾದೇಶಿಕ ಕಚೇರಿ",
      regionalOfficeAddress: "ಕಾಳಿ ಕಣಿವೆ ರಸ್ತೆ, ಜೋಯಿಡಾ ಪಟ್ಟಣ, ಉತ್ತರ ಕನ್ನಡ, ಕರ್ನಾಟಕ — ೫೮೧೧೮೬",
      helplineTitle: "ಪ್ರಯಾಣಿಕರ ಸಹಾಯವಾಣಿ",
      helplineHours: "+91 (08283) 244 890 (ಬೆಳಿಗ್ಗೆ ೯ ರಿಂದ ರಾತ್ರಿ ೮ IST)",
      supportEmailTitle: "ಬೆಂಬಲ & ವಿಚಾರಣೆಗಳು",
      supportEmail: "support@aavora.in",
      hostPartnershipsTitle: "ಆತಿಥೇಯರ ಪಾಲುದಾರಿಕೆ",
      hostPartnershipsEmail: "hosts@aavora.in",
      guaranteeTitle: "ತ್ವರಿತ ಪ್ರತಿಕ್ರಿಯೆ ಖಾತರಿ",
      guaranteeDesc: "ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಮೂಲಕ ಕಳುಹಿಸಲಾದ ನೇರ ವಿಚಾರಣೆಗಳು ತಕ್ಷಣವೇ ಆತಿಥೇಯರಿಗೆ ತಲುಪುತ್ತವೆ.",
      formReceivedTitle: "ಸಂದೇಶ ಸ್ವೀಕರಿಸಲಾಗಿದೆ",
      formReceivedDesc: (name: string, email: string) => `ಸಂಪರ್ಕಿಸಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು, ${name}. ನಮ್ಮ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ತಂಡವು ೪ ಗಂಟೆಗಳ ಒಳಗೆ ${email} ಗೆ ಉತ್ತರಿಸುತ್ತದೆ.`,
      sendAnother: "ಮತ್ತೊಂದು ಸಂದೇಶ ಕಳುಹಿಸಿ",
      fullNameLabel: "ಪೂರ್ಣ ಹೆಸರು",
      emailLabel: "ಇಮೇಲ್ ವಿಳಾಸ",
      topicLabel: "ವಿಷಯ",
      topicTravelerSupport: "ಪ್ರಯಾಣಿಕ & ಬುಕಿಂಗ್ ಬೆಂಬಲ",
      topicHostListing: "ಹೋಮ್‌ಸ್ಟೇ ನೋಂದಣಿ & ಪರಿಶೀಲನೆ",
      topicPartnership: "ಪಶ್ಚಿಮ ಘಟ್ಟ ಪ್ರವಾಸೋದ್ಯಮ ಪಾಲುದಾರಿಕೆ",
      topicOther: "ಸಾಮಾನ್ಯ ಸಲಹೆ",
      messageLabel: "ನಿಮ್ಮ ಸಂದೇಶ",
      messagePlaceholder: "ನಿಮ್ಮ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಪ್ರವಾಸಕ್ಕೆ ನಾವು ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು ಎಂದು ತಿಳಿಸಿ...",
      sendMessageButton: "ಸಂದೇಶ ಕಳುಹಿಸಿ"
    },
    destinationDetail: {
      exploreAllDestinations: "ಎಲ್ಲಾ ತಾಣಗಳನ್ನು ಅನ್ವೇಷಿಸಿ",
      bestTimeToVisit: "ಭೇಟಿ ನೀಡಲು ಸೂಕ್ತ ಸಮಯ",
      geographyAltitude: "ಭೌಗೋಳಿಕತೆ & ಎತ್ತರ",
      ecoTourismStatus: "ಪರಿಸರ ಪ್ರವಾಸೋದ್ಯಮ ಸ್ಥಿತಿ",
      protectedBelt: "ರಕ್ಷಿತ ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ವಲಯ",
      aboutPrefix: "ಪರಿಚಯ:",
      topAttractions: "ಪ್ರಮುಖ ಆಕರ್ಷಣೆಗಳು ಮತ್ತು ನೈಸರ್ಗಿಕ ತಾಣಗಳು",
      placesToStayIn: (name: string) => `${name}ನಲ್ಲಿ ವಾಸ್ತವ್ಯದ ಸ್ಥಳಗಳು`,
      placesSubtitle: "ಆಯ್ದ, ಸ್ಥಳದಲ್ಲೇ ಪರಿಶೀಲಿಸಿದ ಹೋಮ್‌ಸ್ಟೇಗಳು, ನಿಸರ್ಗ ತಾಣಗಳು ಮತ್ತು ನದಿತೀರದ ಕಾಟೇಜ್‌ಗಳು.",
      filterCheckDates: (name: string) => `${name}ನಲ್ಲಿ ದಿನಾಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ`,
      noStaysTitle: "ಇನ್ನೂ ಯಾವುದೇ ವಾಸ್ತವ್ಯಗಳು ಪ್ರಕಟವಾಗಿಲ್ಲ",
      noStaysDesc: (name: string) => `ನಾವು ${name}ನಲ್ಲಿ ಹೊಸ ವಾಸ್ತವ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇವೆ. ಶೀಘ್ರದಲ್ಲೇ ಪರಿಶೀಲಿಸಿ ಅಥವಾ ನಿಮ್ಮ ಆಸ್ತಿಯನ್ನು ನೋಂದಾಯಿಸಿ.`
    },
    savedPage: {
      loadingWishlist: "ನಿಮ್ಮ ಇಷ್ಟಪಟ್ಟ ವಾಸ್ತವ್ಯಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
      loginTitle: "ಉಳಿಸಿದ ವಾಸ್ತವ್ಯಗಳ ಪಟ್ಟಿ",
      loginDesc: "ಕರ್ನಾಟಕದಾದ್ಯಂತ ನಿಮ್ಮ ನೆಚ್ಚಿನ ಹೋಮ್‌ಸ್ಟೇಗಳನ್ನು ಉಳಿಸಲು ಮತ್ತು ಹೋಲಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      signInBtn: "ಸೈನ್ ಇನ್",
      title: "ಉಳಿಸಿದ ವಾಸ್ತವ್ಯಗಳು",
      countSubtitle: (count: number) => `ನಿಮ್ಮ ಪಟ್ಟಿಯಲ್ಲಿ ${toKannadaDigits(count)} ವಾಸ್ತವ್ಯಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.`,
      emptyTitle: "ನಿಮ್ಮ ಪಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ",
      emptyDesc: "ನದಿತೀರದ ಕಾಟೇಜ್‌ಗಳು ಮತ್ತು ಅರಣ್ಯ ತಾಣಗಳನ್ನು ಅನ್ವೇಷಿಸಿ, ನಿಮ್ಮ ಮೆಚ್ಚಿನವುಗಳನ್ನು ಉಳಿಸಲು ಹೃದಯದ ಐಕಾನ್ ಒತ್ತಿರಿ.",
      exploreBtn: "ಈಗಲೇ ವಾಸ್ತವ್ಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ"
    }
  }
};

/**
 * Universal dynamic translation helpers for database entities and runtime values
 */
export function translateCategory(name: string | undefined | null, lang: Language): string {
  if (!name) return "";
  if (lang !== "kn") return name;
  const map: Record<string, string> = {
    "homestays": "ಹೋಮ್‌ಸ್ಟೇಗಳು",
    "homestay": "ಹೋಮ್‌ಸ್ಟೇ",
    "resorts": "ರೆಸಾರ್ಟ್‌ಗಳು",
    "resort": "ರೆಸಾರ್ಟ್",
    "cottages": "ಕಾಟೇಜ್‌ಗಳು",
    "cottage": "ಕಾಟೇಜ್",
    "nature stays": "ನಿಸರ್ಗ ವಾಸ್ತವ್ಯಗಳು",
    "nature stay": "ನಿಸರ್ಗ ವಾಸ್ತವ್ಯ",
    "nature-stays": "ನಿಸರ್ಗ ವಾಸ್ತವ್ಯಗಳು",
    "camps & tents": "ಕ್ಯಾಂಪ್ & ಟೆಂಟ್ ವಾಸ್ತವ್ಯಗಳು",
    "camps-tents": "ಕ್ಯಾಂಪ್ & ಟೆಂಟ್ ವಾಸ್ತವ್ಯಗಳು",
    "glamping": "ಅರಣ್ಯ ಗ್ಲ್ಯಾಂಪಿಂಗ್",
    "lodges": "ಲಾಡ್ಜ್‌ಗಳು",
    "lodge": "ಲಾಡ್ಜ್",
  };
  return map[name.toLowerCase().trim()] || name;
}

export function translateDestination(name: string | undefined | null, lang: Language): string {
  if (!name) return "";
  if (lang !== "kn") return name;
  const map: Record<string, string> = {
    "joida": "ಜೋಯಿಡಾ",
    "dandeli": "ದಾಂಡೇಲಿ",
    "gokarna": "ಗೋಕರ್ಣ",
    "karwar": "ಕಾರವಾರ",
    "uttara kannada": "ಉತ್ತರ ಕನ್ನಡ",
    "karnataka": "ಕರ್ನಾಟಕ",
    "india": "ಭಾರತ",
    "western ghats": "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು",
    "western ghats region": "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ವಲಯ",
  };
  return map[name.toLowerCase().trim()] || name;
}

export function translatePropertyName(name: string | undefined | null, lang: Language): string {
  if (!name) return "";
  if (lang !== "kn") return name;
  const clean = name.replace(/\s*\(Demonstration\)/i, '').trim();
  const map: Record<string, string> = {
  "River Mist Homestay (Demonstration)": "ರಿವರ್ ಮಿಸ್ಟ್ ನದಿತೀರದ ಹೋಮ್‌ಸ್ಟೇ",
  "Kali Canopy Nature Retreat (Demonstration)": "ಕಾಳಿ ಕೆನೋಪಿ ನಿಸರ್ಗ ರೆಟ್ರೀಟ್",
  "Hornbill Riverside Cottage (Demonstration)": "ಹಾರ್ನ್‌ಬಿಲ್ ನದಿತೀರದ ಕಾಟೇಜ್",
  "Supaa Valley Camps & Glamping (Demonstration)": "ಸೂಪಾ ಕಣಿವೆ ಕ್ಯಾಂಪ್ & ಗ್ಲ್ಯಾಂಪಿಂಗ್",
  "Malnad Spices Plantation Homestay (Demonstration)": "ಮಲೆನಾಡು ಸಾಂಬಾರ ತೋಟದ ಹೋಮ್‌ಸ್ಟೇ",
  "Kali Riverbend Homestay & Farm (Demonstration)": "ಕಾಳಿ ರಿವರ್‌ಬೆಂಡ್ ಹೋಮ್‌ಸ್ಟೇ & ಫಾರ್ಮ್",
  "Wildwoods Canopy Treehouse Sanctuary (Demonstration)": "ವೈಲ್ಡ್‌ವುಡ್ಸ್ ಕೆನೋಪಿ ಮರಮನೆ ನಿಸರ್ಗಧಾಮ",
  "Supa Backwaters Timber Eco-Cottage (Demonstration)": "ಸೂಪಾ ಹಿನ್ನೀರು ಮರದ ಪರಿಸರ ಕಾಟೇಜ್",
  "Anshi Rainforest Heritage Homestay (Demonstration)": "ಅಣಶಿ ಮಳೆಕಾಡು ಹೆರಿಟೇಜ್ ಹೋಮ್‌ಸ್ಟೇ",
  "Dudh Sagar Foothills Forest Lodge (Demonstration)": "ದೂದ್ ಸಾಗರ್ ತಪ್ಪಲಿನ ಅರಣ್ಯ ಲಾಡ್ಜ್",
  "Syntheri Gorge Eco-Resort & Cottages (Demonstration)": "ಸಿಂಥೇರಿ ರಾಕ್ ಪರಿಸರ ರೆಸಾರ್ಟ್ & ಕಾಟೇಜ್‌ಗಳು",
  "Nagzari Valley Glamping & Safari Camp (Demonstration)": "ನಾಗಝರಿ ಕಣಿವೆ ಗ್ಲ್ಯಾಂಪಿಂಗ್ & ಸಫಾರಿ ಕ್ಯಾಂಪ್",
  "Wild Honey Areca Grove Homestay (Demonstration)": "ವೈಲ್ಡ್ ಹನಿ ಅಡಿಕೆ ತೋಟದ ಹೋಮ್‌ಸ್ಟೇ",
  "Kali Rapid View Rafting Camp & Resort (Demonstration)": "ಕಾಳಿ ರ‍್ಯಾಪಿಡ್ಸ್ ರಾಫ್ಟಿಂಗ್ ಕ್ಯಾಂಪ್ & ರೆಸಾರ್ಟ್",
  "Hornbill Trail Wilderness Lodge (Demonstration)": "ಹಾರ್ನ್‌ಬಿಲ್ ಟ್ರಯಲ್ ಅರಣ್ಯ ಲಾಡ್ಜ್",
  "Bison River Safari Resort & Cottages (Demonstration)": "ಬೈಸನ್ ನದಿ ಸಫಾರಿ ರೆಸಾರ್ಟ್ & ಕಾಟೇಜ್‌ಗಳು",
  "Shiroli Peak Panorama Homestay (Demonstration)": "ಶಿರೋಲಿ ಶಿಖರ ಪನೋರಮಾ ಹೋಮ್‌ಸ್ಟೇ",
  "Kulgi Forest Canopy Camp & Tents (Demonstration)": "ಕುಲಗಿ ಅರಣ್ಯ ಕೆನೋಪಿ ಕ್ಯಾಂಪ್ & ಟೆಂಟ್‌ಗಳು",
  "Moulangi River Echo Eco-Cottages (Demonstration)": "ಮೌಲಂಗಿ ನದಿ ಪರಿಸರ ಕಾಟೇಜ್‌ಗಳು",
  "Kavala Ancient Caves Heritage Homestay (Demonstration)": "ಕವಲಾ ಪ್ರಾಚೀನ ಗುಹೆ ಹೆರಿಟೇಜ್ ಹೋಮ್‌ಸ್ಟೇ",
  "Crocodile Sanctuary Waterfront Retreat (Demonstration)": "ಮೊಸಳೆ ಸಂರಕ್ಷಣಾ ತಾಣ ವಾಟರ್‌ಫ್ರಂಟ್ ರೆಟ್ರೀಟ್",
  "Teak Heritage Plantation Homestay (Demonstration)": "ತೇಗದ ತೋಟದ ಹೆರಿಟೇಜ್ ಹೋಮ್‌ಸ್ಟೇ",
  "Kali Adventure Jungle Camp & Glamping (Demonstration)": "ಕಾಳಿ ಅಡ್ವೆಂಚರ್ ಜಂಗಲ್ ಕ್ಯಾಂಪ್ & ಗ್ಲ್ಯಾಂಪಿಂಗ್",
  "Om Beach Cliffside Ocean Villa & Yoga Sanctuary (Demonstration)": "ಓಂ ಬೀಚ್ ಸಾಗರ ವಿಲ್ಲಾ & ಯೋಗ ನಿಸರ್ಗಧಾಮ",
  "Kudle Beach Bohemian Surf Shack & Cottages (Demonstration)": "ಕುಡ್ಲೆ ಬೀಚ್ ಬೋಹೀಮಿಯನ್ ಸರ್ಫ್ ಶಾಕ್ & ಕಾಟೇಜ್‌ಗಳು",
  "Paradise Beach Secluded Eco-Glamping & Tents (Demonstration)": "ಪ್ಯಾರಡೈಸ್ ಬೀಚ್ ಪರಿಸರ ಗ್ಲ್ಯಾಂಪಿಂಗ್ & ಟೆಂಟ್ಸ್",
  "Nirvana Bioluminescent Beach Retreat (Demonstration)": "ನಿರ್ವಾಣ ಬಯೋಲುಮಿನಿಸೆಂಟ್ ಬೀಚ್ ಕಾಟೇಜ್",
  "Half Moon Bay Private Timber Cottages (Demonstration)": "ಹಾಫ್ ಮೂನ್ ಬೇ ಖಾಸಗಿ ಮರದ ಕಾಟೇಜ್‌ಗಳು",
  "Kotitirtha Sacred Lake Heritage Homestay (Demonstration)": "ಕೋಟಿತೀರ್ಥ ಪವಿತ್ರ ಸರೋವರ ಹೆರಿಟೇಜ್ ಹೋಮ್‌ಸ್ಟೇ",
  "Main Beach Oceanfront Surf & Backpacker Lodge (Demonstration)": "ಮೇನ್ ಬೀಚ್ ಸಾಗರಮುಖಿ ಸರ್ಫ್ & ಬ್ಯಾಕ್‌ಪ್ಯಾಕರ್ ಲಾಡ್ಜ್",
  "Mirjan Estuary Coconut Grove Homestay (Demonstration)": "ಮಿರ್ಜಾನ್ ಹಿನ್ನೀರು ತೆಂಗಿನತೋಟದ ಹೋಮ್‌ಸ್ಟೇ",
  "Belekan Sunset Cove Eco-Resort & Scuba Villa (Demonstration)": "ಬೆಳೇಕಾನ್ ಸೂರ್ಯಾಸ್ತ ಕೊಲ್ಲಿ ಸ್ಕೂಬಾ ವಿಲ್ಲಾ",
  "Gokarna Cliffside Yoga & Ayurveda Sanctuary (Demonstration)": "ಗೋಕರ್ಣ ಕಡಿದಾದ ಬೆಟ್ಟದ ಯೋಗ & ಆಯುರ್ವೇದ ತಾಣ",
  "Devbagh Island Eco-Cottage & Water Sports Sanctuary (Demonstration)": "ದೇವಬಾಗ್ ದ್ವೀಪ ಪರಿಸರ ಕಾಟೇಜ್ & ವಾಟರ್ ಸ್ಪೋರ್ಟ್ಸ್",
  "Rabindranath Tagore Beach Heritage Surf & Coastal Resort (Demonstration)": "ರವೀಂದ್ರನಾಥ ಟ್ಯಾಗೋರ್ ಬೀಚ್ ಹೆರಿಟೇಜ್ & ಕರಾವಳಿ ರೆಸಾರ್ಟ್",
  "Kurumgad Tortoise Island Snorkeling & Ocean Villa (Demonstration)": "ಕೂರ್ಮಗಡ ಆಮೆ ದ್ವೀಪ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ & ಸಾಗರ ವಿಲ್ಲಾ",
  "Sadashivgad Fort Hilltop Confluence Retreat (Demonstration)": "ಸದಾಶಿವಗಡ ಕೋಟೆ ಬೆಟ್ಟದ ತುದಿಯ ನಿಸರ್ಗಧಾಮ",
  "Majali Black Sand & Tilmati Beach Eco-Camp (Demonstration)": "ಮಾಜಾಳಿ ಕಪ್ಪು ಮರಳು & ತಿಳಮತಿ ಬೀಚ್ ಪರಿಸರ ಕ್ಯಾಂಪ್",
  "Kali River Mangrove & Oyster Estuary Homestay (Demonstration)": "ಕಾಳಿ ನದಿ ಕಾಂಡ್ಲಾವನ & ಆಯ್ಸ್ಟರ್ ಹಿನ್ನೀರು ಹೋಮ್‌ಸ್ಟೇ",
  "Oyster Rock Maritime Lighthouse Heritage Lodge (Demonstration)": "ಆಯ್ಸ್ಟರ್ ರಾಕ್ ಲೈಟ್‌ಹೌಸ್ ಹೆರಿಟೇಜ್ ಲಾಡ್ಜ್",
  "Binaga Crescent Beach Oceanfront Villa (Demonstration)": "ಬಿನಗಾ ಅರ್ಧಚಂದ್ರಾಕಾರದ ಬೀಚ್ ಸಾಗರಮುಖಿ ವಿಲ್ಲಾ",
  "Kadra Valley Rainforest & Dam Foothills Retreat (Demonstration)": "ಕದ್ರಾ ಕಣಿವೆ ಮಳೆಕಾಡು & ಅಣೆಕಟ್ಟು ತಪ್ಪಲಿನ ತಾಣ",
  "Baithkol Traditional Harbor & Fishermen Homestay (Demonstration)": "ಬೈತ್‌ಖೋಲ್ ಸಾಂಪ್ರದಾಯಿಕ ಬಂದರು & ಮೀನುಗಾರರ ಹೋಮ್‌ಸ್ಟೇ",
  "River Mist Homestay": "ರಿವರ್ ಮಿಸ್ಟ್ ನದಿತೀರದ ಹೋಮ್‌ಸ್ಟೇ",
  "Kali Canopy Nature Retreat": "ಕಾಳಿ ಕೆನೋಪಿ ನಿಸರ್ಗ ರೆಟ್ರೀಟ್",
  "Hornbill Riverside Cottage": "ಹಾರ್ನ್‌ಬಿಲ್ ನದಿತೀರದ ಕಾಟೇಜ್",
  "Supaa Valley Camps & Glamping": "ಸೂಪಾ ಕಣಿವೆ ಕ್ಯಾಂಪ್ & ಗ್ಲ್ಯಾಂಪಿಂಗ್",
  "Malnad Spices Plantation Homestay": "ಮಲೆನಾಡು ಸಾಂಬಾರ ತೋಟದ ಹೋಮ್‌ಸ್ಟೇ",
  "Kali Riverbend Homestay & Farm": "ಕಾಳಿ ರಿವರ್‌ಬೆಂಡ್ ಹೋಮ್‌ಸ್ಟೇ & ಫಾರ್ಮ್",
  "Wildwoods Canopy Treehouse Sanctuary": "ವೈಲ್ಡ್‌ವುಡ್ಸ್ ಕೆನೋಪಿ ಮರಮನೆ ನಿಸರ್ಗಧಾಮ",
  "Supa Backwaters Timber Eco-Cottage": "ಸೂಪಾ ಹಿನ್ನೀರು ಮರದ ಪರಿಸರ ಕಾಟೇಜ್",
  "Anshi Rainforest Heritage Homestay": "ಅಣಶಿ ಮಳೆಕಾಡು ಹೆರಿಟೇಜ್ ಹೋಮ್‌ಸ್ಟೇ",
  "Dudh Sagar Foothills Forest Lodge": "ದೂದ್ ಸಾಗರ್ ತಪ್ಪಲಿನ ಅರಣ್ಯ ಲಾಡ್ಜ್",
  "Syntheri Gorge Eco-Resort & Cottages": "ಸಿಂಥೇರಿ ರಾಕ್ ಪರಿಸರ ರೆಸಾರ್ಟ್ & ಕಾಟೇಜ್‌ಗಳು",
  "Nagzari Valley Glamping & Safari Camp": "ನಾಗಝರಿ ಕಣಿವೆ ಗ್ಲ್ಯಾಂಪಿಂಗ್ & ಸಫಾರಿ ಕ್ಯಾಂಪ್",
  "Wild Honey Areca Grove Homestay": "ವೈಲ್ಡ್ ಹನಿ ಅಡಿಕೆ ತೋಟದ ಹೋಮ್‌ಸ್ಟೇ",
  "Kali Rapid View Rafting Camp & Resort": "ಕಾಳಿ ರ‍್ಯಾಪಿಡ್ಸ್ ರಾಫ್ಟಿಂಗ್ ಕ್ಯಾಂಪ್ & ರೆಸಾರ್ಟ್",
  "Hornbill Trail Wilderness Lodge": "ಹಾರ್ನ್‌ಬಿಲ್ ಟ್ರಯಲ್ ಅರಣ್ಯ ಲಾಡ್ಜ್",
  "Bison River Safari Resort & Cottages": "ಬೈಸನ್ ನದಿ ಸಫಾರಿ ರೆಸಾರ್ಟ್ & ಕಾಟೇಜ್‌ಗಳು",
  "Shiroli Peak Panorama Homestay": "ಶಿರೋಲಿ ಶಿಖರ ಪನೋರಮಾ ಹೋಮ್‌ಸ್ಟೇ",
  "Kulgi Forest Canopy Camp & Tents": "ಕುಲಗಿ ಅರಣ್ಯ ಕೆನೋಪಿ ಕ್ಯಾಂಪ್ & ಟೆಂಟ್‌ಗಳು",
  "Moulangi River Echo Eco-Cottages": "ಮೌಲಂಗಿ ನದಿ ಪರಿಸರ ಕಾಟೇಜ್‌ಗಳು",
  "Kavala Ancient Caves Heritage Homestay": "ಕವಲಾ ಪ್ರಾಚೀನ ಗುಹೆ ಹೆರಿಟೇಜ್ ಹೋಮ್‌ಸ್ಟೇ",
  "Crocodile Sanctuary Waterfront Retreat": "ಮೊಸಳೆ ಸಂರಕ್ಷಣಾ ತಾಣ ವಾಟರ್‌ಫ್ರಂಟ್ ರೆಟ್ರೀಟ್",
  "Teak Heritage Plantation Homestay": "ತೇಗದ ತೋಟದ ಹೆರಿಟೇಜ್ ಹೋಮ್‌ಸ್ಟೇ",
  "Kali Adventure Jungle Camp & Glamping": "ಕಾಳಿ ಅಡ್ವೆಂಚರ್ ಜಂಗಲ್ ಕ್ಯಾಂಪ್ & ಗ್ಲ್ಯಾಂಪಿಂಗ್",
  "Om Beach Cliffside Ocean Villa & Yoga Sanctuary": "ಓಂ ಬೀಚ್ ಸಾಗರ ವಿಲ್ಲಾ & ಯೋಗ ನಿಸರ್ಗಧಾಮ",
  "Kudle Beach Bohemian Surf Shack & Cottages": "ಕುಡ್ಲೆ ಬೀಚ್ ಬೋಹೀಮಿಯನ್ ಸರ್ಫ್ ಶಾಕ್ & ಕಾಟೇಜ್‌ಗಳು",
  "Paradise Beach Secluded Eco-Glamping & Tents": "ಪ್ಯಾರಡೈಸ್ ಬೀಚ್ ಪರಿಸರ ಗ್ಲ್ಯಾಂಪಿಂಗ್ & ಟೆಂಟ್ಸ್",
  "Nirvana Bioluminescent Beach Retreat": "ನಿರ್ವಾಣ ಬಯೋಲುಮಿನಿಸೆಂಟ್ ಬೀಚ್ ಕಾಟೇಜ್",
  "Half Moon Bay Private Timber Cottages": "ಹಾಫ್ ಮೂನ್ ಬೇ ಖಾಸಗಿ ಮರದ ಕಾಟೇಜ್‌ಗಳು",
  "Kotitirtha Sacred Lake Heritage Homestay": "ಕೋಟಿತೀರ್ಥ ಪವಿತ್ರ ಸರೋವರ ಹೆರಿಟೇಜ್ ಹೋಮ್‌ಸ್ಟೇ",
  "Main Beach Oceanfront Surf & Backpacker Lodge": "ಮೇನ್ ಬೀಚ್ ಸಾಗರಮುಖಿ ಸರ್ಫ್ & ಬ್ಯಾಕ್‌ಪ್ಯಾಕರ್ ಲಾಡ್ಜ್",
  "Mirjan Estuary Coconut Grove Homestay": "ಮಿರ್ಜಾನ್ ಹಿನ್ನೀರು ತೆಂಗಿನತೋಟದ ಹೋಮ್‌ಸ್ಟೇ",
  "Belekan Sunset Cove Eco-Resort & Scuba Villa": "ಬೆಳೇಕಾನ್ ಸೂರ್ಯಾಸ್ತ ಕೊಲ್ಲಿ ಸ್ಕೂಬಾ ವಿಲ್ಲಾ",
  "Gokarna Cliffside Yoga & Ayurveda Sanctuary": "ಗೋಕರ್ಣ ಕಡಿದಾದ ಬೆಟ್ಟದ ಯೋಗ & ಆಯುರ್ವೇದ ತಾಣ",
  "Devbagh Island Eco-Cottage & Water Sports Sanctuary": "ದೇವಬಾಗ್ ದ್ವೀಪ ಪರಿಸರ ಕಾಟೇಜ್ & ವಾಟರ್ ಸ್ಪೋರ್ಟ್ಸ್",
  "Rabindranath Tagore Beach Heritage Surf & Coastal Resort": "ರವೀಂದ್ರನಾಥ ಟ್ಯಾಗೋರ್ ಬೀಚ್ ಹೆರಿಟೇಜ್ & ಕರಾವಳಿ ರೆಸಾರ್ಟ್",
  "Kurumgad Tortoise Island Snorkeling & Ocean Villa": "ಕೂರ್ಮಗಡ ಆಮೆ ದ್ವೀಪ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ & ಸಾಗರ ವಿಲ್ಲಾ",
  "Sadashivgad Fort Hilltop Confluence Retreat": "ಸದಾಶಿವಗಡ ಕೋಟೆ ಬೆಟ್ಟದ ತುದಿಯ ನಿಸರ್ಗಧಾಮ",
  "Majali Black Sand & Tilmati Beach Eco-Camp": "ಮಾಜಾಳಿ ಕಪ್ಪು ಮರಳು & ತಿಳಮತಿ ಬೀಚ್ ಪರಿಸರ ಕ್ಯಾಂಪ್",
  "Kali River Mangrove & Oyster Estuary Homestay": "ಕಾಳಿ ನದಿ ಕಾಂಡ್ಲಾವನ & ಆಯ್ಸ್ಟರ್ ಹಿನ್ನೀರು ಹೋಮ್‌ಸ್ಟೇ",
  "Oyster Rock Maritime Lighthouse Heritage Lodge": "ಆಯ್ಸ್ಟರ್ ರಾಕ್ ಲೈಟ್‌ಹೌಸ್ ಹೆರಿಟೇಜ್ ಲಾಡ್ಜ್",
  "Binaga Crescent Beach Oceanfront Villa": "ಬಿನಗಾ ಅರ್ಧಚಂದ್ರಾಕಾರದ ಬೀಚ್ ಸಾಗರಮುಖಿ ವಿಲ್ಲಾ",
  "Kadra Valley Rainforest & Dam Foothills Retreat": "ಕದ್ರಾ ಕಣಿವೆ ಮಳೆಕಾಡು & ಅಣೆಕಟ್ಟು ತಪ್ಪಲಿನ ತಾಣ",
  "Baithkol Traditional Harbor & Fishermen Homestay": "ಬೈತ್‌ಖೋಲ್ ಸಾಂಪ್ರದಾಯಿಕ ಬಂದರು & ಮೀನುಗಾರರ ಹೋಮ್‌ಸ್ಟೇ"
};
  return map[name] || map[clean] || name;
}

export function translatePropertyTagline(tagline: string | undefined | null, lang: Language): string {
  if (!tagline) return "";
  if (lang !== "kn") return tagline;
  const map: Record<string, string> = {
  "Wake up to misty river breezes and authentic Uttara Kannada homecooked cuisine.": "ಮಂಜು ಮುಸುಕಿದ ನದಿ ತಂಗಾಳಿ ಮತ್ತು ಅಧಿಕೃತ ಉತ್ತರ ಕನ್ನಡ ಮನೆಯೂಟದೊಂದಿಗೆ ಮುಂಜಾನೆ ಸ್ವಾಗತಿಸಿ.",
  "Immerse yourself inside the pristine evergreen canopy of Joida's Kali reserve.": "ಜೋಯಿಡಾದ ಕಾಳಿ ನಿಸರ್ಗಧಾಮದ ನಿತ್ಯಹರಿದ್ವರ್ಣ ಅರಣ್ಯದ ಸೊಬಗಿನಲ್ಲಿ ಮುಳುಗಿರಿ.",
  "Charming timber cottages right on the riverbank where great hornbills fly overhead.": "ಗ್ರೇಟ್ ಹಾರ್ನ್‌ಬಿಲ್‌ಗಳು ಹಾರಾಡುವ ನದಿಯ ದಂಡೆಯ ಮೇಲಿನ ಸುಂದರ ಮರದ ಕಾಟೇಜ್‌ಗಳು.",
  "Comfortable luxury dome glamping under the starry skies of the Western Ghats.": "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ನಕ್ಷತ್ರ ಖಚಿತ ಆಕಾಶದ ಅಡಿಯಲ್ಲಿ ಐಷಾರಾಮಿ ಡೋಮ್ ಗ್ಲ್ಯಾಂಪಿಂಗ್.",
  "Stay amidst organic cardamom and pepper groves with warm family hospitality.": "ಏಲಕ್ಕಿ ಮತ್ತು ಮೆಣಸಿನ ತೋಟಗಳ ನಡುವೆ ಆತ್ಮೀಯ ಕುಟುಂಬ ಆತಿಥ್ಯದೊಂದಿಗೆ ತಂಗಿರಿ.",
  "Traditional earthen tiled homestay perched right on the pristine Kali riverbank.": "ಪವಿತ್ರ ಕಾಳಿ ನದಿಯ ದಂಡೆಯಲ್ಲಿರುವ ಸಾಂಪ್ರದಾಯಿಕ ಹೆಂಚಿನ ಮನೆಯ ಹೋಮ್‌ಸ್ಟೇ.",
  "Handcrafted starlit treehouses suspended 30 feet above the Western Ghats rainforest floor.": "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಮಳೆಕಾಡಿನಲ್ಲಿ 30 ಅಡಿ ಎತ್ತರದಲ್ಲಿರುವ ಅದ್ಭುತ ಮರಮನೆ ನಿಸರ್ಗಧಾಮ.",
  "Teak timber cottage facing the shimmering calm waters of Supa reservoir.": "ಸೂಪಾ ಜಲಾಶಯದ ಶಾಂತ ನೀರಿನ ಸೌಂದರ್ಯಕ್ಕೆ ಮುಖಮಾಡಿರುವ ತೇಗದ ಮರದ ಕಾಟೇಜ್.",
  "Ancestral courtyard home enveloped by the bio-rich wilderness of Anshi National Park.": "ಅಣಶಿ ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನವನದ ಸಮೃದ್ಧ ನಿಸರ್ಗದ ನಡುವಿನ ಪುರಾತನ ತೊಟ್ಟಿಮನೆ.",
  "Rustic stone lodge located at the border foothills where pristine waterfalls plunge.": "ಮನಮೋಹಕ ಜಲಪಾತಗಳು ಹರಿಯುವ ಅರಣ್ಯ ತಪ್ಪಲಿನ ಸುಂದರ ಕಲ್ಲಿನ ಲಾಡ್ಜ್.",
  "Eco-luxury stone villas nestled near the volcanic monoliths and gushing ravines.": "ಜ್ವಾಲಾಮುಖಿ ಶಿಲೆಗಳು ಮತ್ತು ಕಣಿವೆಗಳ ಬಳಿ ಇರುವ ಪರಿಸರಸ್ನೇಹಿ ಕಲ್ಲಿನ ವಿಲ್ಲಾಗಳು.",
  "Safari bell tents amidst teak forests with night campfires and barbecue feasts.": "ತೇಗದ ಕಾಡಿನ ನಡುವೆ ರಾತ್ರಿಯ ಕ್ಯಾಂಪ್‌ಫೈರ್ ಮತ್ತು ಸಫಾರಿ ಬೆಲ್ ಟೆಂಟ್‌ಗಳು.",
  "Pure farm retreat surrounded by betel nut palms, wild bee hives, and spring streams.": "ಅಡಿಕೆ ತೋಟಗಳು ಮತ್ತು ನೈಸರ್ಗಿಕ ತೊರೆಗಳ ನಡುವಿನ ನೈಸರ್ಗಿಕ ತೋಟದ ತಾಣ.",
  "Adrenaline-fueled riverside resort with direct Kali white-water rafting launch and natural river jacuzzi.": "ಕಾಳಿ ನದಿ ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್ ಮತ್ತು ನೈಸರ್ಗಿಕ ರಿವರ್ ಜಕೂಜಿ ಹೊಂದಿರುವ ಸಾಹಸ ರೆಸಾರ್ಟ್.",
  "Wake to the resonant calls of the Great Indian Hornbill amidst dense teak canopies.": "ದಟ್ಟ ತೇಗದ ಕಾಡಿನಲ್ಲಿ ಗ್ರೇಟ್ ಇಂಡಿಯನ್ ಹಾರ್ನ್‌ಬಿಲ್ ಹಕ್ಕಿಗಳ ಇಂಚರದೊಂದಿಗೆ ನಸುಕಿನಲ್ಲಿ ಎಚ್ಚರಗೊಳ್ಳಿ.",
  "Luxury riverside cottages overlooking wildlife drinking corridors along the Kali.": "ಕಾಳಿ ನದಿಯ ಉದ್ದಕ್ಕೂ ವನ್ಯಜೀವಿಗಳ ಸಂಚಾರ ಮಾರ್ಗವನ್ನು ವೀಕ್ಷಿಸುವ ಐಷಾರಾಮಿ ನದಿತೀರದ ಕಾಟೇಜ್‌ಗಳು.",
  "Hilltop plantation homestay offering endless sunset vistas across the misty Sahyadri valleys.": "ಮಂಜು ಮುಸುಕಿದ ಸಹ್ಯಾದ್ರಿ ಕಣಿವೆಗಳ ಸೂರ್ಯಾಸ್ತದ ವಿಹಂಗಮ ನೋಟ ನೀಡುವ ಗಿರಿಶಿಖರದ ಹೋಮ್‌ಸ್ಟೇ.",
  "Authentic forest department border glamping under century-old teak trees.": "ನೂರು ವರ್ಷಗಳಷ್ಟು ಹಳೆಯ ತೇಗದ ಮರಗಳ ನೆರಳಿನಲ್ಲಿ ಅರಣ್ಯ ಗ್ಲ್ಯಾಂಪಿಂಗ್ ಅನುಭವ.",
  "Peaceful bamboo-shaded cottages beside steep granite cliffs and crystal river eddies.": "ಕಡಿದಾದ ಗ್ರಾನೈಟ್ ಬಂಡೆಗಳು ಮತ್ತು ತಿಳಿ ನದಿಯ ಬದಿಯ ಬಿದಿರಿನ ಶಾಂತ ಕಾಟೇಜ್‌ಗಳು.",
  "Traditional village farmstay at the threshold of the mysterious subterranean Kavala limestone caves.": "ಪ್ರಾಚೀನ ಕವಲಾ ಸುಣ್ಣದ ಕಲ್ಲಿನ ಗುಹೆಗಳ ಸಮೀಪದ ಸಾಂಪ್ರದಾಯಿಕ ಗ್ರಾಮದ ಫಾರ್ಮ್‌ಸ್ಟೇ.",
  "Historic tortoise-shaped island sanctuary with coral reef snorkeling, cliffside cabanas, and ancient shrine trails.": "ಹವಳದ ದಿಬ್ಬಗಳ ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಮತ್ತು ಕಡಿದಾದ ಬಂಡೆಗಳ ಕ್ಯಾಬನಾಗಳೊಂದಿಗೆ ಐತಿಹಾಸಿಕ ಆಮೆ ಆಕಾರದ ದ್ವೀಪ ನಿಸರ್ಗಧಾಮ.",
  "Inspired by Tagore's poetic memoirs with oceanfront infinity pool, sea breeze gazebo, and Warship museum proximity.": "ರವೀಂದ್ರನಾಥ ಟ್ಯಾಗೋರರ ಕಾವ್ಯ ನೆನಪುಗಳಿಂದ ಪ್ರೇರಿತವಾದ ಸಾಗರಮುಖಿ ಇನ್ಫಿನಿಟಿ ಪೂಲ್ ಮತ್ತು ಕಡಲತೀರದ ವಿಲ್ಲಾ.",
  "Boat-in private casuarina island paradise with dolphin cruises, water sports, and beachside Karwar seafood.": "ದೋಣಿ ಪ್ರಯಾಣದ ಖಾಸಗಿ ಕ್ಯಾಸುರಿನಾ ದ್ವೀಪ ಸ್ವರ್ಗ, ಡಾಲ್ಫಿನ್ ವೀಕ್ಷಣೆ ಮತ್ತು ಕಾರವಾರದ ರುಚಿಕರ ಸೀಫುಡ್.",
  "Rejuvenating coastal wellness retreat with cliffside open-air yoga shala, herbal therapies, and secluded sunset cove.": "ತೆರೆದ ಗಾಳಿಯ ಯೋಗ ಶಾಲಾ, ಗಿಡಮೂಲಿಕೆ ಚಿಕಿತ್ಸೆಗಳು ಮತ್ತು ಸೂರ್ಯಾಸ್ತದ ಕೊಲ್ಲಿಯ ಕರಾವಳಿ ಕ್ಷೇಮ ತಾಣ.",
  "Centuries-old heritage agrahara homestay overlooking the sacred temple lake with Satvik home meals and priest escort.": "ಪವಿತ್ರ ಸರೋವರವನ್ನು ವೀಕ್ಷಿಸುವ ಶತಮಾನಗಳ ಪುರಾತನ ಅಗ್ರಹಾರ ಹೋಮ್‌ಸ್ಟೇ ಮತ್ತು ಸಾತ್ವಿಕ ಭೋಜನ.",
  "Tucked inside a private turquoise ocean cove accessible by foot trail or fishing boat, crafted completely with raw timber.": "ಕಾಲ್ನಡಿಗೆ ಅಥವಾ ಮೀನುಗಾರರ ದೋಣಿಯ ಮೂಲಕ ತಲುಪಬಹುದಾದ ನೀಲಿ ಸಾಗರ ಕೊಲ್ಲಿಯ ಶುದ್ಧ ಮರದ ಕಾಟೇಜ್‌ಗಳು.",
  "Long stretch of undisturbed white sands with bioluminescence night walks and rustic thatched roof palm cabanas.": "ರಾತ್ರಿ ಹೊಳೆಯುವ ಬಯೋಲುಮಿನಿಸೆಂಟ್ ಕಡಲತೀರ ಮತ್ತು ತಾಳೆಗರಿ ಚಾವಣಿಯ ಪರಿಸರ ಕಾಟೇಜ್‌ಗಳು."
};
  return map[tagline.trim()] || tagline;
}

export function translateUnitName(name: string | undefined | null, lang: Language): string {
  if (!name) return "";
  if (lang !== "kn") return name;
  const map: Record<string, string> = {
  "heritage betel grove room": "ಹೆರಿಟೇಜ್ ಅಡಿಕೆ ತೋಟದ ಕೋಣೆ",
  "riverside family suite": "ನದಿತೀರದ ಫ್ಯಾಮಿಲಿ ಸೂಟ್",
  "canopy deluxe villa": "ಕೆನೋಪಿ ಡಿಲಕ್ಸ್ ವಿಲ್ಲಾ",
  "waterfront wooden cottage": "ವಾಟರ್‌ಫ್ರಂಟ್ ಮರದ ಕಾಟೇಜ್",
  "lakeview glamping dome": "ಲೇಕ್‌ವ್ಯೂ ಗ್ಲ್ಯಾಂಪಿಂಗ್ ಡೋಮ್",
  "cardamom heritage room": "ಏಲಕ್ಕಿ ಹೆರಿಟೇಜ್ ಕೋಣೆ",
  "pepper grove family suite": "ಮೆಣಸಿನ ತೋಟದ ಫ್ಯಾಮಿಲಿ ಸೂಟ್",
  "riverbank courtyard room": "ನದಿದಂಡೆಯ ಅಂಗಳದ ಕೋಣೆ",
  "riverside loft suite": "ನದಿತೀರದ ಲಾಫ್ಟ್ ಸೂಟ್",
  "starlit canopy chalet": "ನಕ್ಷತ್ರಲೋಕದ ಕೆನೋಪಿ ಚಾಲೆಟ್",
  "high forest family treehouse": "ದಟ್ಟ ಅರಣ್ಯದ ಫ್ಯಾಮಿಲಿ ಮರಮನೆ",
  "backwaters family cottage": "ಹಿನ್ನೀರು ಫ್ಯಾಮಿಲಿ ಕಾಟೇಜ್",
  "heritage thotti mane room": "ಪುರಾತನ ತೊಟ್ಟಿಮನೆ ಕೋಣೆ",
  "rainforest verandah suite": "ಮಳೆಕಾಡು ಜಗುಲಿ ಸೂಟ್",
  "trekker lodge room": "ಟ್ರೆಕ್ಕರ್ ಲಾಡ್ಜ್ ಕೋಣೆ",
  "valley crest chalet": "ವ್ಯಾಲಿ ಕ್ರೆಸ್ಟ್ ಚಾಲೆಟ್",
  "gorge view stone villa": "ಕಣಿವೆ ವೀಕ್ಷಣೆಯ ಕಲ್ಲಿನ ವಿಲ್ಲಾ",
  "deluxe room": "ಡಿಲಕ್ಸ್ ಕೋಣೆ",
  "standard room": "ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಕೋಣೆ",
  "luxury tent": "ಐಷಾರಾಮಿ ಟೆಂಟ್",
  "wooden cottage": "ಮರದ ಕಾಟೇಜ್",
  "treehouse": "ಮರಮನೆ",
  "riverfront cottage": "ನದಿತೀರದ ಕಾಟೇಜ್",
  "ocean villa": "ಸಾಗರ ವಿಲ್ಲಾ",
  "beach cottage": "ಬೀಚ್ ಕಾಟೇಜ್"
};
  return map[name.toLowerCase().trim()] || name;
}

export function translateAmenity(name: string | undefined | null, lang: Language): string {
  if (!name) return "";
  if (lang !== "kn") return name;
  const map: Record<string, string> = {
  "ac": "ಹವಾನಿಯಂತ್ರಣ",
  "air conditioning": "ಹವಾನಿಯಂತ್ರಣ",
  "all meals": "ಎಲ್ಲ ಊಟಗಳು ಸೇರಿವೆ",
  "all meals available": "ಎಲ್ಲ ಊಟಗಳು ಲಭ್ಯ",
  "all meals included": "ಎಲ್ಲ ಊಟಗಳು ಸೇರಿವೆ",
  "all organic meals included": "ಸಾವಯವ ಊಟಗಳು ಸೇರಿವೆ",
  "all satvik meals": "ಶುದ್ಧ ಸಾತ್ವಿಕ ಭೋಜನ",
  "attached bath": "ಲಗತ್ತಿಸಲಾದ ಸ್ನಾನಗೃಹ",
  "attached bathroom": "ಲಗತ್ತಿಸಲಾದ ಸ್ನಾನಗೃಹ",
  "attached shower": "ಲಗತ್ತಿಸಲಾದ ಶವರ್",
  "attached washrooms": "ಲಗತ್ತಿಸಲಾದ ಸ್ನಾನಗೃಹ",
  "ayurvedic treatments": "ಆಯುರ್ವೇದ ಚಿಕಿತ್ಸೆಗಳು",
  "bbq facility": "ಬಿಬಿಕ್ಯು ಸೌಲಭ್ಯ",
  "balcony": "ಬಾಲ್ಕನಿ",
  "bathtub": "ಬಾತ್‌ಟಬ್",
  "beach access": "ಬೀಚ್ ಪ್ರವೇಶ",
  "beach cafe": "ಬೀಚ್ ಕೆಫೆ",
  "beach campfire": "ಬೀಚ್ ಕ್ಯಾಂಪ್‌ಫೈರ್",
  "beach domes": "ಬೀಚ್ ಡೋಮ್ಸ್",
  "beach volleyball": "ಬೀಚ್ ವಾಲಿಬಾಲ್",
  "beachfront deck": "ಬೀಚ್ ಮುಂಭಾಗದ ಡೆಕ್",
  "bioluminescence walk": "ಬಯೋಲುಮಿನಿಸೆಂಟ್ ವಾಕ್",
  "birding telescope": "ಪಕ್ಷಿ ವೀಕ್ಷಣಾ ಟೆಲಿಸ್ಕೋಪ್",
  "birdwatching": "ಪಕ್ಷಿ ವೀಕ್ಷಣೆ",
  "birdwatching deck": "ಪಕ್ಷಿ ವೀಕ್ಷಣಾ ಡೆಕ್",
  "black sand beach trek": "ಕಪ್ಪು ಮರಳು ತೀರದ ಟ್ರೆಕ್",
  "boat cruise discount": "ದೋಣಿ ವಿಹಾರ ರಿಯಾಯಿತಿ",
  "boat transfer included": "ದೋಣಿ ಪ್ರಯಾಣ ಸೇರಿದೆ",
  "bonfire": "ಕ್ಯಾಂಪ್‌ಫೈರ್",
  "breakfast & activity pass": "ಉಪಹಾರ & ಚಟುವಟಿಕೆ ಪಾಸ್",
  "breakfast & bbq": "ಉಪಹಾರ & ಬಿಬಿಕ್ಯು",
  "breakfast & high tea": "ಉಪಹಾರ & ಹೈ-ಟೀ",
  "breakfast & trek included": "ಉಪಹಾರ & ಟ್ರೆಕ್ ಸೇರಿದೆ",
  "breakfast included": "ಉಚಿತ ಉಪಹಾರ",
  "buffet breakfast": "ಬುಫೆ ಉಪಹಾರ",
  "butler service": "ಬಟ್ಲರ್ ಸೇವೆ",
  "campfire": "ಕ್ಯಾಂಪ್‌ಫೈರ್",
  "campfire access": "ಕ್ಯಾಂಪ್‌ಫೈರ್ ವ್ಯವಸ್ಥೆ",
  "campfire included": "ಕ್ಯಾಂಪ್‌ಫೈರ್ ಸೇರಿದೆ",
  "canopy deck": "ಕೆನೋಪಿ ಡೆಕ್",
  "cave trekking guide": "ಗುಹೆ ಟ್ರೆಕ್ಕಿಂಗ್ ಗೈಡ್",
  "cliff panorama": "ಕಡಿದಾದ ಬೆಟ್ಟದ ವಿಹಂಗಮ ನೋಟ",
  "cooking masterclass": "ಅಡುಗೆ ತರಬೇತಿ",
  "coracle rides": "ತೆಪ್ಪ ಸವಾರಿ",
  "courtyard view": "ಅಂಗಳದ ವೀಕ್ಷಣೆ",
  "cove view": "ಸಾಗರ ಕೊಲ್ಲಿ ನೋಟ",
  "daily yoga classes": "ದೈನಂದಿನ ಯೋಗ ತರಗತಿಗಳು",
  "dam water view": "ಅಣೆಕಟ್ಟು ನೀರಾವರಿ ನೋಟ",
  "dinner included": "ರಾತ್ರಿಯ ಊಟ ಸೇರಿದೆ",
  "direct beach access": "ನೇರ ಬೀಚ್ ಪ್ರವೇಶ",
  "direct beach gate": "ನೇರ ಬೀಚ್ ಗೇಟ್",
  "direct cliff view": "ನೇರ ಕ್ಲಿಫ್ ವೀಕ್ಷಣೆ",
  "direct sea view": "ನೇರ ಸಾಗರ ವೀಕ್ಷಣೆ",
  "dolphin cruises": "ಡಾಲ್ಫಿನ್ ಕ್ರೂಸ್",
  "dolphin watching": "ಡಾಲ್ಫಿನ್ ವೀಕ್ಷಣೆ",
  "double balcony": "ಡಬಲ್ ಬಾಲ್ಕನಿ",
  "en-suite bath": "ಲಗತ್ತಿಸಲಾದ ಸ್ನಾನಗೃಹ",
  "fan": "ಫ್ಯಾನ್",
  "farm tour": "ತೋಟದ ಪ್ರವಾಸ",
  "farm view": "ತೋಟದ ವೀಕ್ಷಣೆ",
  "fireplace": "ಅಗ್ಗಿಸ್ಟಿಕೆ",
  "forest view": "ಕಾಡಿನ ವೀಕ್ಷಣೆ",
  "fort & river view": "ಕೋಟೆ & ನದಿ ವೀಕ್ಷಣೆ",
  "fort guided walk": "ಕೋಟೆ ಮಾರ್ಗದರ್ಶಿ ನಡಿಗೆ",
  "free breakfast": "ಉಚಿತ ಉಪಹಾರ",
  "free parking": "ಉಚಿತ ಪಾರ್ಕಿಂಗ್",
  "free wifi": "ಉಚಿತ ವೈ-ಫೈ",
  "fresh seafood bbq": "ತಾಜಾ ಸೀಫುಡ್ ಬಿಬಿಕ್ಯು",
  "full board included": "ಎಲ್ಲ ಊಟಗಳು ಸೇರಿವೆ",
  "garden view": "ತೋಟದ ವೀಕ್ಷಣೆ",
  "guide included": "ಮಾರ್ಗದರ್ಶಕರು ಸೇರಿದ್ದಾರೆ",
  "guided trek": "ಮಾರ್ಗದರ್ಶಿ ಟ್ರೆಕ್",
  "guided walk": "ಮಾರ್ಗದರ್ಶಿ ನಡಿಗೆ",
  "hammock": "ತೂಗುಮಂಚ",
  "harbor view": "ಬಂದರು ವೀಕ್ಷಣೆ",
  "herbal steam bath": "ಗಿಡಮೂಲಿಕೆ ಹಬೆ ಸ್ನಾನ",
  "hiking guide": "ಹೈಕಿಂಗ್ ಗೈಡ್",
  "homecooked breakfast": "ಮನೆಯ ಶೈಲಿಯ ತಿಂಡಿ",
  "homecooked meals": "ಮನೆಯೂಟ",
  "homecooked meals included": "ಮನೆಯೂಟ ಸೇರಿದೆ",
  "homecooked seafood meals": "ಮನೆಯ ಸೀಫುಡ್ ಊಟ",
  "hot shower": "ಬಿಸಿ ಶವರ್",
  "hot water": "ಬಿಸಿ ನೀರು",
  "individual lockers": "ವೈಯಕ್ತಿಕ ಲಾಕರ್‌ಗಳು",
  "infinity pool": "ಇನ್ಫಿನಿಟಿ ಪೂಲ್",
  "island snorkeling": "ದ್ವೀಪ ಸ್ನಾರ್ಕ್ಲಿಂಗ್",
  "island trekking": "ದ್ವೀಪ ಟ್ರೆಕ್ಕಿಂಗ್",
  "kayak access": "ಕಯಾಕಿಂಗ್ ಪ್ರವೇಶ",
  "kayak included": "ಕಯಾಕಿಂಗ್ ಸೇರಿದೆ",
  "kayak pass": "ಕಯಾಕ್ ಪಾಸ್",
  "kayak rental": "ಕಯಾಕ್ ಬಾಡಿಗೆ",
  "kitchenette": "ಅಡುಗೆ ಮನೆ",
  "lake view": "ಸರೋವರ ವೀಕ್ಷಣೆ",
  "lighthouse boat excursion": "ಲೈಟ್‌ಹೌಸ್ ದೋಣಿ ವಿಹಾರ",
  "living area": "ಲಿವಿಂಗ್ ರೂಮ್",
  "living lounge": "ಲಿವಿಂಗ್ ಲೌಂಜ್",
  "living room": "ಲಿವಿಂಗ್ ರೂಮ್",
  "mangrove boat cruise": "ಕಾಂಡ್ಲಾವನ ದೋಣಿ ವಿಹಾರ",
  "meals included": "ಊಟ ಸೇರಿದೆ",
  "meditation deck": "ಧ್ಯಾನ ಡೆಕ್",
  "meditation mat": "ಧ್ಯಾನ ಮ್ಯಾಟ್",
  "mini bar": "ಮಿನಿ ಬಾರ್",
  "mini fridge": "ಮಿನಿ ಫ್ರಿಡ್ಜ್",
  "minibar": "ಮಿನಿ ಬಾರ್",
  "mountain view": "ಪರ್ವತ ವೀಕ್ಷಣೆ",
  "naturalist guides": "ನಿಸರ್ಗ ಮಾರ್ಗದರ್ಶಕರು",
  "nature trails": "ಪ್ರಕೃತಿ ಹಾದಿಗಳು",
  "night walk guide": "ರಾತ್ರಿ ನಿಸರ್ಗ ನಡಿಗೆ",
  "ocean balcony": "ಸಾಗರ ಬಾಲ್ಕನಿ",
  "ocean breeze": "ತಂಪಾದ ಕಡಲ ಗಾಳಿ",
  "ocean view": "ಸಾಗರ ವೀಕ್ಷಣೆ",
  "organic breakfast": "ಸಾವಯವ ಉಪಹಾರ",
  "organic garden": "ಸಾವಯವ ತೋಟ",
  "organic meals included": "ಸಾವಯವ ಭೋಜನ ಸೇರಿದೆ",
  "paddleboarding": "ಪ್ಯಾಡಲ್‌ಬೋರ್ಡಿಂಗ್",
  "panoramic deck": "ವಿಹಂಗಮ ಡೆಕ್",
  "panoramic sea deck": "ಸಾಗರ ವೀಕ್ಷಣಾ ಡೆಕ್",
  "panoramic sea view": "ವಿಹಂಗಮ ಸಾಗರ ನೋಟ",
  "panoramic view": "ವಿಹಂಗಮ ನೋಟ",
  "panoramic vista": "ವಿಹಂಗಮ ಪ್ರಕೃತಿ ನೋಟ",
  "plantation view": "ತೋಟದ ವೀಕ್ಷಣೆ",
  "private balcony": "ಖಾಸಗಿ ಬಾಲ್ಕನಿ",
  "private bath": "ಖಾಸಗಿ ಸ್ನಾನಗೃಹ",
  "private bathroom": "ಖಾಸಗಿ ಸ್ನಾನಗೃಹ",
  "private deck": "ಖಾಸಗಿ ಡೆಕ್",
  "private island access": "ಖಾಸಗಿ ದ್ವೀಪ ಪ್ರವೇಶ",
  "private jacuzzi": "ಖಾಸಗಿ ಜಕೂಜಿ",
  "private patio": "ಖಾಸಗಿ ಪ್ಯಾಟಿಯೋ",
  "private plunge pool": "ಖಾಸಗಿ ಪ್ಲಂಜ್ ಪೂಲ್",
  "private pool": "ಖಾಸಗಿ ಈಜುಗೊಳ",
  "private porch": "ಖಾಸಗಿ ಮುಂಭಾಗ",
  "private sundeck": "ಖಾಸಗಿ ಸನ್‌ಡೆಕ್",
  "private terrace": "ಖಾಸಗಿ ತಾರಸಿ",
  "private verandah": "ಖಾಸಗಿ ಜಗುಲಿ",
  "pure vegetarian meals": "ಶುದ್ಧ ಸಸ್ಯಾಹಾರಿ ಊಟ",
  "rapid view deck": "ರ‍್ಯಾಪಿಡ್ಸ್ ವೀಕ್ಷಣಾ ಡೆಕ್",
  "reservoir view": "ಜಲಾಶಯ ವೀಕ್ಷಣೆ",
  "restaurant": "ರೆಸ್ಟೋರೆಂಟ್",
  "river & ocean confluence view": "ನದಿಸಂಗಮ & ಸಾಗರ ನೋಟ",
  "river access": "ನದಿಯ ಪ್ರವೇಶ",
  "river jacuzzi": "ನದಿ ಜಕೂಜಿ",
  "river panorama": "ನದಿ ವಿಹಂಗಮ ನೋಟ",
  "river view": "ನದಿ ವೀಕ್ಷಣೆ",
  "riverfront deck": "ನದಿತೀರದ ಡೆಕ್",
  "safari included": "ಸಫಾರಿ ಸೇರಿದೆ",
  "satvik breakfast": "ಸಾತ್ವಿಕ ಉಪಹಾರ",
  "scuba diving excursions": "ಸ್ಕೂಬಾ ಡೈವಿಂಗ್ ಪ್ರವಾಸ",
  "sea & pool view": "ಸಾಗರ & ಪೂಲ್ ನೋಟ",
  "sea kayaking": "ಸಾಗರ ಕಯಾಕಿಂಗ್",
  "sea view": "ಸಾಗರ ವೀಕ್ಷಣೆ",
  "sea view balcony": "ಸಾಗರ ವೀಕ್ಷಣೆ ಬಾಲ್ಕನಿ",
  "seafood dining": "ಸೀಫುಡ್ ಊಟ",
  "snorkel gear pass": "ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಗೇರ್ ಪಾಸ್",
  "snorkeling gear": "ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಗೇರ್",
  "snorkeling kit": "ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಕಿಟ್",
  "snorkeling pass": "ಸ್ನಾರ್ಕ್ಲಿಂಗ್ ಪಾಸ್",
  "solar hot water": "ಸೌರ ಬಿಸಿ ನೀರು",
  "solar lamp": "ಸೌರ ದೀಪ",
  "solar power": "ಸೌರ ಶಕ್ತಿ",
  "solar water": "ಸೌರ ಬಿಸಿ ನೀರು",
  "spa & wellness": "ಸ್ಪಾ & ಆರೋಗ್ಯ ಕೇಂದ್ರ",
  "spacious deck": "ವಿಶಾಲವಾದ ಡೆಕ್",
  "spacious verandah": "ವಿಶಾಲವಾದ ಜಗುಲಿ",
  "spice tour": "ಸಾಂಬಾರ ತೋಟದ ನಡಿಗೆ",
  "stargazing": "ತಾರಾವೀಕ್ಷಣೆ",
  "stargazing setup": "ತಾರಾವೀಕ್ಷಣೆ ವ್ಯವಸ್ಥೆ",
  "stargazing telescope": "ತಾರಾವೀಕ್ಷಣೆ ಟೆಲಿಸ್ಕೋಪ್",
  "stream trek": "ತೊರೆ ನಡಿಗೆ",
  "sunset meditation deck": "ಸೂರ್ಯಾಸ್ತ ಧ್ಯಾನ ಡೆಕ್",
  "surf board rental": "ಸರ್ಫ್ ಬೋರ್ಡ್ ಬಾಡಿಗೆ",
  "surf lesson discount": "ಸರ್ಫಿಂಗ್ ತರಗತಿ ರಿಯಾಯಿತಿ",
  "surf lessons": "ಸರ್ಫಿಂಗ್ ತರಬೇತಿ",
  "surfboard included": "ಸರ್ಫ್ ಬೋರ್ಡ್ ಸೇರಿದೆ",
  "swimming pool": "ಈಜುಗೊಳ",
  "tagore gazebo": "ಟ್ಯಾಗೋರ್ ಗಜೀಬೋ",
  "tea maker": "ಟೀ ಮೇಕರ್",
  "telescope": "ಟೆಲಿಸ್ಕೋಪ್",
  "telescope access": "ಟೆಲಿಸ್ಕೋಪ್ ವ್ಯವಸ್ಥೆ",
  "temple darshan assistance": "ದೇವಾಲಯ ದರ್ಶನ ನೆರವು",
  "temple guide": "ದೇವಾಲಯ ಮಾರ್ಗದರ್ಶಿ",
  "traditional courtyard": "ಸಾಂಪ್ರದಾಯಿಕ ಅಂಗಳ",
  "valley view": "ಕಣಿವೆ ವೀಕ್ಷಣೆ",
  "verandah": "ಜಗುಲಿ",
  "water sports": "ವಾಟರ್ ಸ್ಪೋರ್ಟ್ಸ್",
  "water view": "ಜಲಾಶಯ ನೋಟ",
  "white water rafting": "ವೈಟ್ ವಾಟರ್ ರಾಫ್ಟಿಂಗ್",
  "wifi": "ವೈ-ಫೈ",
  "wildlife safari": "ವನ್ಯಜೀವಿ ಸಫಾರಿ",
  "yoga & organic breakfast": "ಯೋಗ & ಸಾವಯವ ತಿಂಡಿ",
  "yoga sessions": "ಯೋಗ ತರಗತಿಗಳು",
  "yoga shala": "ಯೋಗ ಶಾಲಾ",
  "zipline access": "ಜಿಪ್‌ಲೈನ್ ಪ್ರವೇಶ"
};
  return map[name.toLowerCase().trim()] || name;
}
