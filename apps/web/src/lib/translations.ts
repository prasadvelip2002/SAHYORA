export type Language = "en" | "kn";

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
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
    getStarted: string;
    skip: string;
  };
  footer: {
    aboutText: string;
    quickLinks: string;
    contact: string;
    copyright: string;
    joidaFocus: string;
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
      notifications: "Notifications"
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
      step1Title: "1. Discover Stays",
      step1Desc: "Browse verified homestays, cottages, and retreats in Joida and surrounding regions.",
      step2Title: "2. Compare Amenities & Prices",
      step2Desc: "Clear rates with no hidden fees, verified photos, and genuine guest reviews.",
      step3Title: "3. Enquire or Book",
      step3Desc: "Instant reservation or direct communication with welcoming local hosts.",
      step4Title: "4. Track Your Reservation",
      step4Desc: "Access your booking vouchers, check-in details, and stay updates anytime on mobile or desktop.",
      getStarted: "Start Exploring",
      skip: "Skip Tour"
    },
    footer: {
      aboutText: "AAVORA is an accommodation discovery and booking management platform rooted in Karnataka. We connect mindful travelers with verified homestays, riverside cottages, and wilderness retreats.",
      quickLinks: "Quick Links",
      contact: "Support & Contact",
      copyright: `© ${new Date().getFullYear()} AAVORA. Find your place. Feel at home. All rights reserved.`,
      joidaFocus: "Initial Launch Destination: Joida Taluk, Uttara Kannada District, Karnataka, India."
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
      notifications: "ಸೂಚನೆಗಳು"
    },
    hero: {
      title: "ನಿಮ್ಮ ತಾಣವನ್ನು ಕಂಡುಕೊಳ್ಳಿ. ಮನೆಯಂತೆಯೇ ಅನುಭವಿಸಿ.",
      subtitle: "ಜೋಯಿಡಾ ಮತ್ತು ಉತ್ತರ ಕನ್ನಡದ ನದಿ ತೀರದ ಕಾಟೇಜ್‌ಗಳು, ಹೋಮ್‌ಸ್ಟೇಗಳು ಮತ್ತು ನೈಸರ್ಗಿಕ ತಾಣಗಳು.",
      destinationPlaceholder: "ನೀವು ಎಲ್ಲಿ ಉಳಿಯಲು ಬಯಸುತ್ತೀರಿ? (ಉದಾ: ಜೋಯಿಡಾ)",
      checkIn: "ಆಗಮನ ದಿನಾಂಕ",
      checkOut: "ನಿರ್ಗಮನ ದಿನಾಂಕ",
      guests: "ಅತಿಥಿಗಳು",
      searchButton: "ವಾಸ್ತವ್ಯ ಹುಡುಕಿ",
      guestCount: (count) => `${count} ಅತಿಥಿ`
    },
    destinations: {
      title: "ಪ್ರಮುಖ ತಾಣಗಳು",
      subtitle: "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ದಟ್ಟ ಹಸಿರು ಕಾನನ ಮತ್ತು ನದಿ ಕಣಿವೆಗಳ ಸೌಂದರ್ಯ.",
      staysAvailable: (count) => `${count} ಪರಿಶೀಲಿಸಿದ ವಾಸ್ತವ್ಯಗಳು`,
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
      reviewsCount: (count) => `(${count} ವಿಮರ್ಶೆಗಳು)`,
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
      taxes: "ಜಿಎಸ್‌ಟಿ ತೆರಿಗೆಗಳು (12%)",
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
      step1Title: "೧. ವಾಸ್ತವ್ಯ ಹುಡುಕಿ",
      step1Desc: "ಜೋಯಿಡಾ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಹೋಮ್‌ಸ್ಟೇಗಳು ಮತ್ತು ಕಾಟೇಜ್‌ಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",
      step2Title: "೨. ಸೌಲಭ್ಯಗಳು ಮತ್ತು ದರಗಳನ್ನು ಹೋಲಿಸಿ",
      step2Desc: "ಸ್ಪಷ್ಟ ದರಗಳು, ಯಾವುದೇ ಮರೆಮಾಚಿದ ಶುಲ್ಕವಿಲ್ಲ, ನೈಜ ಛಾಯಾಚಿತ್ರಗಳು.",
      step3Title: "೩. ವಿಚಾರಿಸಿ ಅಥವಾ ಬುಕ್ ಮಾಡಿ",
      step3Desc: "ತಕ್ಷಣ ಕಾಯ್ದಿರಿಸಿ ಅಥವಾ ಸ್ಥಳೀಯ ಮಾಲೀಕರೊಂದಿಗೆ ನೇರ ಸಂಪರ್ಕ ಸಾಧಿಸಿ.",
      step4Title: "೪. ನಿಮ್ಮ ಕಾಯ್ದಿರಿಸುವಿಕೆಯನ್ನು ನಿರ್ವಹಿಸಿ",
      step4Desc: "ನಿಮ್ಮ ಬುಕಿಂಗ್ ಮಾಹಿತಿ ಮತ್ತು ವಿವರಗಳನ್ನು ಮೊಬೈಲ್‌ನಲ್ಲಿ ಸುಲಭವಾಗಿ ಪಡೆಯಿರಿ.",
      getStarted: "ಪ್ರಾರಂಭಿಸಿ",
      skip: "ಮುಂದೂಡಿ"
    },
    footer: {
      aboutText: "ಆವೋರಾ (AAVORA) ಕರ್ನಾಟಕದ ನೈಸರ್ಗಿಕ ಪ್ರವಾಸೋದ್ಯಮ ಮತ್ತು ಹೋಮ್‌ಸ್ಟೇ ವಾಸ್ತವ್ಯಗಳನ್ನು ಒಗ್ಗೂಡಿಸುವ ಸುಧಾರಿತ ವೇದಿಕೆಯಾಗಿದೆ.",
      quickLinks: "ಮುಖ್ಯ ಲಿಂಕ್‌ಗಳು",
      contact: "ಸಂಪರ್ಕ ಮತ್ತು ಬೆಂಬಲ",
      copyright: `© ${new Date().getFullYear()} ಆವೋರಾ (AAVORA). ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.`,
      joidaFocus: "ಪ್ರಾರಂಭಿಕ ಹಂತ: ಜೋಯಿಡಾ ತಾಲೂಕು, ಉತ್ತರ ಕನ್ನಡ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ."
    }
  }
};
