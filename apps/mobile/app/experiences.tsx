import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ArrowDown,
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  Clock,
  Compass,
  Heart,
  Lightbulb,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  X,
} from "lucide-react-native";
import { Theme } from "../src/constants/theme";
import { useLanguage } from "../src/context/LanguageContext";
import { useAuth } from "../src/context/AuthContext";
import { useResponsiveLayout } from "../src/components/ResponsiveWrap";
import { WebTopNav } from "../src/components/WebTopNav";
import { AnimatedHoverCard } from "../src/components/AnimatedHoverCard";
import { Footer } from "../src/components/Footer";
import {
  EXPERIENCES_DATA,
  INITIAL_JOURNALS,
  type ExperienceItem,
  type TravelerJournal,
} from "../src/lib/experiencesData";

type DestFilter = "all" | "joida" | "dandeli" | "gokarna" | "karwar" | "sirsi";
type MoodFilter = "all" | "water" | "wildlife" | "coastal" | "island" | "plantation";

const CUSTOM_JOURNALS_KEY = "sahyora_custom_journals";

const DEST_OPTIONS: { id: DestFilter; label: string; labelKn: string }[] = [
  { id: "all", label: "All Hubs", labelKn: "ಎಲ್ಲಾ ತಾಣಗಳು" },
  { id: "joida", label: "Joida", labelKn: "ಜೋಯಿಡಾ" },
  { id: "dandeli", label: "Dandeli", labelKn: "ದಾಂಡೇಲಿ" },
  { id: "gokarna", label: "Gokarna", labelKn: "ಗೋಕರ್ಣ" },
  { id: "karwar", label: "Karwar", labelKn: "ಕಾರವಾರ" },
  { id: "sirsi", label: "Sirsi", labelKn: "ಶಿರಸಿ" },
];

const MOOD_OPTIONS: { id: MoodFilter; label: string; labelKn: string }[] = [
  { id: "all", label: "All Vibes", labelKn: "ಎಲ್ಲಾ ಅನುಭವಗಳು" },
  { id: "water", label: "River & Water", labelKn: "ನದಿ ಮತ್ತು ಜಲ" },
  { id: "wildlife", label: "Forest & Wildlife", labelKn: "ಅರಣ್ಯ ಮತ್ತು ವನ್ಯಜೀವಿ" },
  { id: "coastal", label: "Coastal Treks", labelKn: "ಕಡಲತೀರದ ಚಾರಣ" },
  { id: "island", label: "Island Heritage", labelKn: "ದ್ವೀಪ ಪರಂಪರೆ" },
  { id: "plantation", label: "Spice Plantations", labelKn: "ಮಸಾಲೆ ತೋಟಗಳು" },
];

const DEFAULT_POLAROIDS = [
  "https://images.unsplash.com/photo-1511497584788-876760111969?w=900&q=85",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&q=85",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=85",
  "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900&q=85",
];

export default function ExperiencesScreen() {
  const router = useRouter();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { width, isTablet, isDesktop, isWideWeb, containerStyle } =
    useResponsiveLayout();
  const isKn = language === "kn";

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [journalsOffsetY, setJournalsOffsetY] = useState(0);

  const [destFilter, setDestFilter] = useState<DestFilter>("all");
  const [moodFilter, setMoodFilter] = useState<MoodFilter>("all");

  const [customJournals, setCustomJournals] = useState<TravelerJournal[]>([]);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  // Journal composer modal state
  const [composerOpen, setComposerOpen] = useState(false);
  const [authorName, setAuthorName] = useState(user?.fullName || "");
  const [authorCity, setAuthorCity] = useState("");
  const [journalDest, setJournalDest] = useState<"joida" | "dandeli" | "gokarna" | "karwar">("joida");
  const [stayName, setStayName] = useState("");
  const [headline, setHeadline] = useState("");
  const [story, setStory] = useState("");
  const [secretTip, setSecretTip] = useState("");
  const [rating, setRating] = useState(5);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(CUSTOM_JOURNALS_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCustomJournals(parsed);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allJournals = useMemo(
    () => [...customJournals, ...INITIAL_JOURNALS],
    [customJournals]
  );

  const filteredExperiences = useMemo(() => {
    return EXPERIENCES_DATA.filter((exp) => {
      if (destFilter !== "all" && exp.destination !== destFilter) return false;
      if (moodFilter !== "all" && exp.mood !== moodFilter) return false;
      return true;
    });
  }, [destFilter, moodFilter]);

  const filteredJournals = useMemo(() => {
    if (destFilter === "all") return allJournals;
    return allJournals.filter((j) => j.destination === destFilter);
  }, [allJournals, destFilter]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToJournals = () => {
    if (journalsOffsetY > 0) {
      scrollRef.current?.scrollTo({ y: Math.max(0, journalsOffsetY - 12), animated: true });
    }
  };

  const openComposer = () => {
    if (!authorName && user?.fullName) setAuthorName(user.fullName);
    setFormError("");
    setComposerOpen(true);
  };

  const submitJournal = async () => {
    if (!authorName.trim() || !headline.trim() || !story.trim()) {
      setFormError(
        isKn
          ? "ದಯವಿಟ್ಟು ಹೆಸರು, ಶೀರ್ಷಿಕೆ ಮತ್ತು ನಿಮ್ಮ ಕಥೆಯನ್ನು ನಮೂದಿಸಿ."
          : "Please enter your name, a headline, and your field story."
      );
      return;
    }

    const destLabels: Record<string, { en: string; kn: string; stamp: string }> = {
      joida: { en: "Joida Forests", kn: "ಜೋಯಿಡಾ ಕಾನನ", stamp: "JOIDA · CANOPY" },
      dandeli: { en: "Dandeli Rapids", kn: "ದಾಂಡೇಲಿ", stamp: "DANDELI · RAPIDS" },
      gokarna: { en: "Gokarna Coast", kn: "ಗೋಕರ್ಣ", stamp: "GOKARNA · TRAILS" },
      karwar: { en: "Karwar Bays", kn: "ಕಾರವಾರ", stamp: "KARWAR · ISLANDS" },
    };
    const meta = destLabels[journalDest];
    const destIdx = ["joida", "dandeli", "gokarna", "karwar"].indexOf(journalDest);

    const newEntry: TravelerJournal = {
      id: `custom-${Date.now()}`,
      authorName: authorName.trim(),
      authorCity: authorCity.trim() || "Karnataka",
      destination: journalDest,
      destinationLabel: meta.en,
      destinationLabelKn: meta.kn,
      stayName: stayName.trim() || "KaravaliGo Partner Sanctuary",
      visitDate: "Just Recorded",
      rating,
      headline: headline.trim(),
      story: story.trim(),
      secretTip:
        secretTip.trim() ||
        "Ask your sanctuary host about sunrise mist trails before 6:30 AM.",
      polaroidImage: DEFAULT_POLAROIDS[Math.max(0, destIdx)],
      polaroidCaption: headline.trim().slice(0, 46),
      passportStamp: meta.stamp,
      likesCount: 1,
      isVerified: true,
    };

    const nextCustom = [newEntry, ...customJournals];
    setCustomJournals(nextCustom);
    try {
      await AsyncStorage.setItem(CUSTOM_JOURNALS_KEY, JSON.stringify(nextCustom));
    } catch {
      // Ignore storage write error silently
    }

    setHeadline("");
    setStory("");
    setSecretTip("");
    setStayName("");
    setComposerOpen(false);
    setTimeout(scrollToJournals, 200);
  };

  const expCols = width >= 1100 ? 3 : width >= 680 ? 2 : 1;
  const journalCols = width >= 780 ? 2 : 1;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: isKn ? "ಅನುಭವಗಳು · KaravaliGo" : "Experiences · KaravaliGo",
          headerShown: !isWideWeb,
          headerStyle: { backgroundColor: Theme.colors.forestDeep },
          headerTintColor: Theme.colors.white,
        }}
      />

      {isWideWeb && <WebTopNav />}

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. EDITORIAL HERO SECTION */}
        <View style={[containerStyle, styles.heroWrap, isWideWeb && { paddingTop: 28 }]}>
          <View style={styles.heroPill}>
            <Sparkles size={12} color={Theme.colors.amberGold} />
            <Text style={styles.heroPillText}>
              {isKn
                ? "ಕರಾವಳಿಗೋ ಯಾತ್ರೆಗಳು ಮತ್ತು ಪ್ರವಾಸಿ ದಿನಚರಿ"
                : "KARAVALIGO EXPEDITIONS & FIELD JOURNALS"}
            </Text>
          </View>

          <Text
            style={[
              styles.heroTitle,
              {
                fontFamily: isKn ? Theme.fonts.kannada : Theme.fonts.serif,
                fontSize: isKn
                  ? isDesktop
                    ? 30
                    : isTablet
                      ? 24
                      : 20
                  : isDesktop
                    ? 44
                    : isTablet
                      ? 34
                      : 26,
                lineHeight: isKn
                  ? isDesktop
                    ? 44
                    : isTablet
                      ? 36
                      : 30
                  : isDesktop
                    ? 52
                    : isTablet
                      ? 40
                      : 32,
              },
            ]}
          >
            {isKn ? "ನೆನಪುಗಳು ಪ್ರತಿಧ್ವನಿಸುವ ತಾಣ.\n" : "Where Memory Echoes.\n"}
            <Text style={styles.heroTitleItalic}>
              {isKn
                ? "ಬರೆಯದ ಪಶ್ಚಿಮ ಘಟ್ಟದ ಕಥನಗಳು."
                : "The Unwritten Western Ghats."}
            </Text>
          </Text>

          <Text style={[styles.heroSub, isTablet && { fontSize: 15.5, lineHeight: 24 }]}>
            {isKn
              ? "ನದಿಯ ಅಲೆಗಳು, ಮೌನ ದ್ವೀಪದ ದಾರಿಗಳು ಮತ್ತು ವಾಣಿಜ್ಯ ರಸ್ತೆಯಿಂದ ದೂರ ಸರಿದು ಕಾಡನ್ನು ಅನುಭವಿಸಿದ ಪ್ರವಾಸಿಗರ ನೈಜ ದಿನಚರಿ."
              : "Raw river rapids, silent island trails, and unvarnished field notes from travelers who stepped off the commercial road."}
          </Text>

          {/* Hero CTA Row */}
          <View style={styles.heroActions}>
            <Pressable onPress={openComposer} style={styles.primaryCta}>
              <Plus size={15} color={Theme.colors.white} />
              <Text style={styles.primaryCtaText}>
                {isKn ? "ನಿಮ್ಮ ಅನುಭವ ದಾಖಲಿಸಿ" : "RECORD YOUR FIELD JOURNAL"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/activities")}
              style={styles.secondaryCta}
            >
              <Compass size={15} color={Theme.colors.forestDeep} />
              <Text style={styles.secondaryCtaText}>
                {isKn
                  ? "ಚಟುವಟಿಕೆಗಳನ್ನು ನೋಡಿ"
                  : "Browse Activities (Solo, Group & Family)"}
              </Text>
            </Pressable>
          </View>

          <Pressable onPress={scrollToJournals} style={styles.jumpPill}>
            <Text style={styles.jumpPillText}>
              {isKn ? "ಪ್ರವಾಸಿಗರ ಕಥೆಗಳನ್ನು ಓದಿ" : "Explore Traveler Journals"}
            </Text>
            <ArrowDown size={13} color={Theme.colors.forestDeep} />
          </Pressable>
        </View>

        {/* 2. CANDID TRAVELER SNAPSHOTS POLAROID STRIP */}
        <View style={[containerStyle, styles.sectionWrap]}>
          <View style={styles.stripHeader}>
            <View style={styles.stripTitleRow}>
              <Camera size={14} color={Theme.colors.forestDeep} />
              <Text style={styles.stripTitle}>
                {isKn
                  ? "ಪ್ರವಾಸಿಗರ ನೈಜ ಕ್ಷಣಗಳು · ಉತ್ತರ ಕನ್ನಡ"
                  : "CANDID TRAVELER SNAPSHOTS · UTTARA KANNADA"}
              </Text>
            </View>
            <Text style={styles.stripNote}>
              {isKn ? "ಪ್ರಮಾಣೀಕೃತ ಅತಿಥಿಗಳಿಂದ" : "Hand-pinned by verified guests"}
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.polaroidTrack,
              isDesktop && { justifyContent: "center", width: "100%" },
            ]}
          >
            {allJournals.map((j, idx) => (
              <AnimatedHoverCard
                key={`pol-${j.id}`}
                onPress={scrollToJournals}
                style={styles.polaroidCard}
                hoveredStyle={styles.polaroidCardHovered}
                baseRotateDeg={isTablet ? (idx % 2 === 0 ? -1.4 : 1.4) : 0}
                hoverRotateDeg={0}
                baseTranslateY={0}
                hoverTranslateY={-9}
                baseScale={1}
                hoverScale={1.04}
                baseZIndex={2}
                hoverZIndex={25}
              >
                <View style={styles.polaroidImgWrap}>
                  <Image
                    source={{ uri: j.polaroidImage }}
                    style={styles.polaroidImg}
                    resizeMode="cover"
                  />
                  <View style={styles.polaroidDestPill}>
                    <Text style={styles.polaroidDestText}>
                      {j.destination.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.polaroidCaption} numberOfLines={2}>
                  {isKn && j.polaroidCaptionKn ? j.polaroidCaptionKn : j.polaroidCaption}
                </Text>
                <Text style={styles.polaroidAuthor} numberOfLines={1}>
                  — {isKn && j.authorNameKn ? j.authorNameKn : j.authorName},{" "}
                  {isKn && j.authorCityKn ? j.authorCityKn : j.authorCity}
                </Text>
              </AnimatedHoverCard>
            ))}
          </ScrollView>
        </View>

        {/* 3. CHOOSE BY DESTINATION OR VIBE FILTER CARD */}
        <View style={[containerStyle, styles.sectionWrap]}>
          <View style={styles.filterCard}>
            <Text style={styles.filterEyebrow}>
              {isKn
                ? "ತಾಣ ಅಥವಾ ಅನುಭವದ ಶೈಲಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ"
                : "CHOOSE BY DESTINATION OR VIBE"}
            </Text>

            <View style={styles.filterGroup}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pillsRow}
              >
                {DEST_OPTIONS.map((d) => {
                  const active = destFilter === d.id;
                  return (
                    <Pressable
                      key={d.id}
                      onPress={() => setDestFilter(d.id)}
                      style={[styles.filterPill, active && styles.filterPillActive]}
                    >
                      <MapPin
                        size={12}
                        color={active ? Theme.colors.white : Theme.colors.forestDeep}
                      />
                      <Text
                        style={[
                          styles.filterPillText,
                          active && styles.filterPillTextActive,
                        ]}
                      >
                        {isKn ? d.labelKn : d.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pillsRow}
              >
                {MOOD_OPTIONS.map((m) => {
                  const active = moodFilter === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => setMoodFilter(m.id)}
                      style={[
                        styles.vibePill,
                        active && styles.vibePillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.vibePillText,
                          active && styles.vibePillTextActive,
                        ]}
                      >
                        {isKn ? m.labelKn : m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </View>

        {/* 4. GUIDED EXPEDITIONS GRID */}
        <View style={[containerStyle, styles.sectionWrap]}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionEyebrow}>
                {isKn ? "ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನದ ಯಾತ್ರೆಗಳು" : "CURATED SANCTUARY EXPEDITIONS"}
              </Text>
              <Text
                style={[
                  styles.sectionTitle,
                  isTablet && { fontSize: 28 },
                  isKn && {
                    fontFamily: Theme.fonts.kannada,
                    fontSize: isTablet ? 21 : 17,
                    lineHeight: isTablet ? 31 : 26,
                  },
                ]}
              >
                {isKn
                  ? "ಸ್ಥಳೀಯ ಪ್ರಕೃತಿತಜ್ಞರು ಮತ್ತು ನಾವಿಕರ ಮಾರ್ಗದರ್ಶನ"
                  : "Guided by Local Naturalists & Rivermen"}
              </Text>
            </View>
            <Text style={styles.sectionCount}>
              {filteredExperiences.length}{" "}
              {isKn ? "ಯಾತ್ರೆಗಳು" : "expeditions"}
            </Text>
          </View>

          {filteredExperiences.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                {isKn
                  ? "ಈ ಫಿಲ್ಟರ್‌ಗೆ ಯಾವುದೇ ಅನುಭವ ಕಂಡುಬಂದಿಲ್ಲ"
                  : "No expeditions match this destination & vibe"}
              </Text>
              <Pressable
                onPress={() => {
                  setDestFilter("all");
                  setMoodFilter("all");
                }}
                style={styles.resetPill}
              >
                <Text style={styles.resetPillText}>
                  {isKn ? "ಎಲ್ಲಾ ಅನುಭವಗಳನ್ನು ತೋರಿಸಿ" : "Show All Expeditions"}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={[styles.grid, expCols > 1 && styles.gridMulti]}>
              {filteredExperiences.map((exp: ExperienceItem) => {
                const cardWidth =
                  expCols === 3 ? "31.8%" : expCols === 2 ? "48.4%" : "100%";

                return (
                  <View key={exp.id} style={[styles.expCard, { width: cardWidth }]}>
                    <View style={styles.expImgBox}>
                      <Image
                        source={{ uri: exp.image }}
                        style={styles.expImg}
                        resizeMode="cover"
                      />
                      <View style={styles.expOverlay} />
                      <View style={styles.expTopBadge}>
                        <Text style={styles.expTopBadgeText}>
                          {isKn ? exp.badgeKn : exp.badge}
                        </Text>
                      </View>
                      <View style={styles.expBottomOverlay}>
                        <View style={styles.expLocRow}>
                          <MapPin size={12} color={Theme.colors.mintFresh} />
                          <Text style={styles.expLocText} numberOfLines={1}>
                            {isKn ? exp.locationDetailKn : exp.locationDetail}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.expBody}>
                      <Text
                        style={[
                          styles.expTitle,
                          isKn && {
                            fontFamily: Theme.fonts.kannada,
                            fontSize: 16,
                            lineHeight: 24,
                          },
                        ]}
                        numberOfLines={2}
                      >
                        {isKn ? exp.titleKn : exp.title}
                      </Text>

                      <Text style={styles.expDesc} numberOfLines={3}>
                        {isKn ? exp.descriptionKn : exp.description}
                      </Text>

                      <View style={styles.guideBox}>
                        <UserCheck size={13} color={Theme.colors.forestDeep} />
                        <Text style={styles.guideText} numberOfLines={1}>
                          {isKn ? exp.guideInfoKn : exp.guideInfo}
                        </Text>
                      </View>

                      <View style={styles.expMetaRow}>
                        <View style={styles.expMetaPill}>
                          <Clock size={11} color={Theme.colors.forestDeep} />
                          <Text style={styles.expMetaText}>
                            {isKn ? exp.durationKn : exp.duration}
                          </Text>
                        </View>
                        <View style={styles.expMetaPill}>
                          <Award size={11} color={Theme.colors.amberGold} />
                          <Text style={styles.expMetaText}>
                            {isKn ? exp.intensityKn : exp.intensity}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.expFooter}>
                        <Text style={styles.bestTimeText} numberOfLines={1}>
                          {isKn ? exp.bestTimeKn : exp.bestTime}
                        </Text>
                        <Pressable
                          onPress={() => router.push("/activities")}
                          style={styles.bookExpBtn}
                        >
                          <Text style={styles.bookExpText}>
                            {isKn ? "ಚಟುವಟಿಕೆ ನೋಡಿ" : "Explore"}
                          </Text>
                          <ArrowRight size={13} color={Theme.colors.forestDeep} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* 5. VERIFIED TRAVELER FIELD JOURNALS */}
        <View
          onLayout={(e) => setJournalsOffsetY(e.nativeEvent.layout.y)}
          style={[containerStyle, styles.sectionWrap]}
        >
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.journalEyebrowRow}>
                <BookOpen size={13} color={Theme.colors.forestDeep} />
                <Text style={styles.sectionEyebrow}>
                  {isKn
                    ? "ಪ್ರಮಾಣೀಕೃತ ಪ್ರವಾಸಿ ಕಥನಗಳು"
                    : "VERIFIED TRAVELER FIELD JOURNALS"}
                </Text>
              </View>
              <Text style={[styles.sectionTitle, isTablet && { fontSize: 28 }]}>
                {isKn
                  ? "ಅತಿಥಿಗಳ ನೆನಪುಗಳು ಮತ್ತು ರಹಸ್ಯ ಸಲಹೆಗಳು"
                  : "Voices From the Canopy & Coast"}
              </Text>
            </View>

            <Pressable onPress={openComposer} style={styles.addJournalMini}>
              <Plus size={14} color={Theme.colors.white} />
              <Text style={styles.addJournalMiniText}>
                {isKn ? "ಕಥೆ ಬರೆಯಿರಿ" : "Add Story"}
              </Text>
            </Pressable>
          </View>

          <View style={[styles.grid, journalCols > 1 && styles.gridMulti]}>
            {filteredJournals.map((j) => {
              const liked = !!likedIds[j.id];
              const displayLikes = j.likesCount + (liked ? 1 : 0);

              return (
                <View
                  key={j.id}
                  style={[
                    styles.journalCard,
                    { width: journalCols === 2 ? "48.4%" : "100%" },
                  ]}
                >
                  <View style={styles.journalTopBar}>
                    <View style={styles.stampBadge}>
                      <Text style={styles.stampText}>
                        {isKn && j.passportStampKn ? j.passportStampKn : j.passportStamp}
                      </Text>
                    </View>
                    <View style={styles.journalStars}>
                      <Star size={12} color="#F59E0B" fill="#F59E0B" />
                      <Text style={styles.journalRatingText}>{j.rating}.0</Text>
                      {j.isVerified && (
                        <View style={styles.verifiedTag}>
                          <ShieldCheck size={11} color={Theme.colors.forestDeep} />
                          <Text style={styles.verifiedText}>
                            {isKn ? "ಪ್ರಮಾಣೀಕೃತ" : "Verified"}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <Text style={styles.journalHeadline}>
                    {isKn && j.headlineKn ? j.headlineKn : j.headline}
                  </Text>

                  <Text style={styles.journalByline}>
                    {isKn && j.authorNameKn ? j.authorNameKn : j.authorName} ·{" "}
                    {isKn && j.authorCityKn ? j.authorCityKn : j.authorCity} ·{" "}
                    {isKn && j.stayNameKn ? j.stayNameKn : j.stayName}
                  </Text>

                  <Text style={styles.journalStory}>
                    {isKn && j.storyKn ? j.storyKn : j.story}
                  </Text>

                  <View style={styles.tipBox}>
                    <Lightbulb size={15} color={Theme.colors.amberGold} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.tipLabel}>
                        {isKn ? "ಪ್ರವಾಸಿಗರ ವಿಶೇಷ ಸಲಹೆ" : "FIELD SECRET TIP"}
                      </Text>
                      <Text style={styles.tipText}>
                        {isKn && j.secretTipKn ? j.secretTipKn : j.secretTip}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.journalFooter}>
                    <Text style={styles.visitDateText}>
                      {isKn && j.visitDateKn ? j.visitDateKn : j.visitDate}
                    </Text>

                    <Pressable
                      onPress={() => toggleLike(j.id)}
                      style={[styles.likeBtn, liked && styles.likeBtnActive]}
                    >
                      <Heart
                        size={14}
                        color={liked ? "#DC2626" : Theme.colors.slateMuted}
                        fill={liked ? "#DC2626" : "transparent"}
                      />
                      <Text style={[styles.likeCount, liked && { color: "#DC2626" }]}>
                        {displayLikes}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <Footer />
      </ScrollView>

      {/* RECORD YOUR FIELD JOURNAL MODAL */}
      <Modal
        visible={composerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setComposerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, isTablet && { maxWidth: 560 }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalEyebrow}>KARAVALIGO GUESTBOOK</Text>
                  <Text style={styles.modalTitle}>
                    {isKn ? "ನಿಮ್ಮ ಪ್ರವಾಸಿ ದಿನಚರಿ ಬರೆಯಿರಿ" : "Record Your Field Journal"}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setComposerOpen(false)}
                  style={styles.modalCloseBtn}
                >
                  <X size={18} color={Theme.colors.charcoal} />
                </Pressable>
              </View>

              {formError ? <Text style={styles.errorBanner}>{formError}</Text> : null}

              <Text style={styles.inputLabel}>{isKn ? "ನಿಮ್ಮ ಹೆಸರು *" : "Your Name *"}</Text>
              <TextInput
                value={authorName}
                onChangeText={setAuthorName}
                placeholder="e.g. Meera Kulkarni"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>{isKn ? "ನಗರ" : "Home City"}</Text>
              <TextInput
                value={authorCity}
                onChangeText={setAuthorCity}
                placeholder="e.g. Bengaluru, Pune, Mysuru"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>{isKn ? "ತಾಣ ಆಯ್ಕೆ" : "Destination"}</Text>
              <View style={styles.destPickerRow}>
                {(["joida", "dandeli", "gokarna", "karwar"] as const).map((d) => (
                  <Pressable
                    key={d}
                    onPress={() => setJournalDest(d)}
                    style={[
                      styles.destPickPill,
                      journalDest === d && styles.destPickPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.destPickText,
                        journalDest === d && styles.destPickTextActive,
                      ]}
                    >
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.inputLabel}>
                {isKn ? "ವಾಸ್ತವ್ಯ / ಶಿಬಿರದ ಹೆಸರು" : "Sanctuary / Stay Name"}
              </Text>
              <TextInput
                value={stayName}
                onChangeText={setStayName}
                placeholder="e.g. Kali Wilderness Riverfront Retreat"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>
                {isKn ? "ಶೀರ್ಷಿಕೆ *" : "Journal Headline *"}
              </Text>
              <TextInput
                value={headline}
                onChangeText={setHeadline}
                placeholder="e.g. Hornbills above our morning filter coffee"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>{isKn ? "ನಿಮ್ಮ ಅನುಭವ *" : "Field Story *"}</Text>
              <TextInput
                value={story}
                onChangeText={setStory}
                placeholder="Share what surprised you, trails you walked, or meals you loved..."
                placeholderTextColor={Theme.colors.slateMuted}
                style={[styles.input, { minHeight: 90, textAlignVertical: "top" }]}
                multiline
              />

              <Text style={styles.inputLabel}>
                {isKn ? "ಪ್ರವಾಸಿಗರಿಗಾಗಿ ವಿಶೇಷ ಸಲಹೆ" : "Secret Tip for Next Travelers"}
              </Text>
              <TextInput
                value={secretTip}
                onChangeText={setSecretTip}
                placeholder="Best hour to visit, local guide tip, or hidden trail..."
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>{isKn ? "ರೇಟಿಂಗ್" : "Rating"}</Text>
              <View style={styles.starsPicker}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
                    <Star
                      size={22}
                      color={n <= rating ? "#F59E0B" : Theme.colors.sageBorder}
                      fill={n <= rating ? "#F59E0B" : "transparent"}
                    />
                  </Pressable>
                ))}
              </View>

              <View style={styles.modalActions}>
                <Pressable
                  onPress={() => setComposerOpen(false)}
                  style={styles.cancelBtn}
                >
                  <Text style={styles.cancelBtnText}>
                    {isKn ? "ರದ್ದುಮಾಡಿ" : "Cancel"}
                  </Text>
                </Pressable>
                <Pressable onPress={submitJournal} style={styles.submitBtn}>
                  <Text style={styles.submitBtnText}>
                    {isKn ? "ದಿನಚರಿ ಪ್ರಕಟಿಸಿ" : "Publish Field Journal"}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 22,
    paddingBottom: 56,
    gap: 24,
  },
  heroWrap: {
    alignItems: "center",
    paddingTop: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  heroPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.sandLight,
    borderWidth: 1,
    borderColor: Theme.colors.warmSand,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroPillText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
    letterSpacing: 1,
  },
  heroTitle: {
    fontFamily: Theme.fonts.serif,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    textAlign: "center",
  },
  heroTitleItalic: {
    color: Theme.colors.forestDeep,
  },
  heroSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: Theme.colors.slateMuted,
    textAlign: "center",
    maxWidth: 620,
  },
  heroActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    marginTop: 4,
  },
  primaryCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
  },
  primaryCtaText: {
    color: Theme.colors.white,
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  secondaryCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 999,
  },
  secondaryCtaText: {
    color: Theme.colors.forestDeep,
    fontSize: 12,
    fontWeight: "700",
  },
  jumpPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    marginTop: 2,
  },
  jumpPillText: {
    color: Theme.colors.charcoal,
    fontSize: 12,
    fontWeight: "700",
  },
  sectionWrap: {
    width: "100%",
    paddingHorizontal: 16,
    gap: 14,
  },
  stripHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  stripTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stripTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: Theme.colors.charcoal,
    letterSpacing: 0.9,
  },
  stripNote: {
    fontFamily: Theme.fonts.serif,
    fontStyle: "italic",
    fontSize: 12,
    color: Theme.colors.slateMuted,
  },
  polaroidTrack: {
    gap: 14,
    paddingVertical: 8,
    paddingHorizontal: 2,
  },
  polaroidCard: {
    width: 224,
    backgroundColor: Theme.colors.white,
    borderRadius: 12,
    padding: 9,
    borderWidth: 1,
    borderColor: "#E5DED2",
    shadowColor: "#173D32",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
    gap: 6,
  },
  polaroidCardHovered: {
    borderColor: Theme.colors.forestEvergreen,
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 8,
    zIndex: 10,
  },
  polaroidImgWrap: {
    height: 148,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
    backgroundColor: Theme.colors.sandLight,
  },
  polaroidImg: {
    width: "100%",
    height: "100%",
  },
  polaroidDestPill: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(23, 61, 50, 0.88)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  polaroidDestText: {
    color: Theme.colors.white,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  polaroidCaption: {
    fontFamily: Theme.fonts.serif,
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  polaroidAuthor: {
    fontSize: 11,
    color: Theme.colors.slateMuted,
  },
  filterCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 16,
    gap: 12,
  },
  filterEyebrow: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 1,
    color: Theme.colors.slateMuted,
  },
  filterGroup: {
    gap: 10,
  },
  pillsRow: {
    gap: 8,
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  filterPillActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  filterPillText: {
    fontSize: 12,
    lineHeight: 19,
    fontWeight: "600",
    color: Theme.colors.forestDeep,
  },
  filterPillTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  vibePill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  vibePillActive: {
    backgroundColor: Theme.colors.charcoal,
    borderColor: Theme.colors.charcoal,
  },
  vibePillText: {
    fontSize: 12,
    lineHeight: 19,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  vibePillTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 10,
  },
  journalEyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  sectionEyebrow: {
    fontSize: 10.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    letterSpacing: 1,
  },
  sectionTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 23,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  sectionCount: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
  },
  grid: {
    gap: 16,
  },
  gridMulti: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 16,
  },
  expCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    overflow: "hidden",
  },
  expImgBox: {
    height: 192,
    position: "relative",
    backgroundColor: Theme.colors.forestDeep,
  },
  expImg: {
    width: "100%",
    height: "100%",
  },
  expOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(14, 36, 26, 0.25)",
  },
  expTopBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  expTopBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  expBottomOverlay: {
    position: "absolute",
    bottom: 10,
    left: 12,
    right: 12,
  },
  expLocRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(10, 27, 20, 0.78)",
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  expLocText: {
    color: Theme.colors.white,
    fontSize: 11,
    fontWeight: "600",
  },
  expBody: {
    padding: 16,
    gap: 10,
    flex: 1,
    justifyContent: "space-between",
  },
  expTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    lineHeight: 24,
  },
  expDesc: {
    fontSize: 12.5,
    lineHeight: 19,
    color: Theme.colors.slateMuted,
  },
  guideBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  guideText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: Theme.colors.forestDeep,
    flex: 1,
  },
  expMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  expMetaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  expMetaText: {
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  expFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sageBorder,
    paddingTop: 10,
    gap: 8,
  },
  bestTimeText: {
    fontSize: 11,
    color: Theme.colors.slateMuted,
    flex: 1,
  },
  bookExpBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  bookExpText: {
    fontSize: 11.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  emptyCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 30,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  resetPill: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  resetPillText: {
    color: Theme.colors.white,
    fontWeight: "700",
    fontSize: 12,
  },
  addJournalMini: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  addJournalMiniText: {
    color: Theme.colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  journalCard: {
    backgroundColor: Theme.colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 18,
    gap: 10,
    justifyContent: "space-between",
  },
  journalTopBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  stampBadge: {
    backgroundColor: Theme.colors.sandLight,
    borderWidth: 1,
    borderColor: Theme.colors.warmSand,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  stampText: {
    fontSize: 10,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    letterSpacing: 0.7,
  },
  journalStars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  journalRatingText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  verifiedTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    marginLeft: 4,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  journalHeadline: {
    fontFamily: Theme.fonts.serif,
    fontSize: 18.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    lineHeight: 24,
  },
  journalByline: {
    fontSize: 11.5,
    fontWeight: "600",
    color: Theme.colors.forestEvergreen,
  },
  journalStory: {
    fontSize: 13.5,
    lineHeight: 21,
    color: Theme.colors.slateMuted,
  },
  tipBox: {
    flexDirection: "row",
    gap: 9,
    backgroundColor: Theme.colors.sandLight,
    borderLeftWidth: 3,
    borderLeftColor: Theme.colors.amberGold,
    borderRadius: 10,
    padding: 11,
  },
  tipLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    color: Theme.colors.amberGold,
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  tipText: {
    fontSize: 12,
    lineHeight: 17.5,
    color: Theme.colors.charcoal,
  },
  journalFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sageBorder,
    paddingTop: 10,
  },
  visitDateText: {
    fontSize: 11.5,
    color: Theme.colors.slateMuted,
    fontWeight: "600",
  },
  likeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  likeBtnActive: {
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },
  likeCount: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(14, 36, 26, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: Theme.colors.white,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalEyebrow: {
    fontSize: 10,
    fontWeight: "800",
    color: Theme.colors.forestEvergreen,
    letterSpacing: 0.9,
  },
  modalTitle: {
    fontFamily: Theme.fonts.serif,
    fontSize: 21,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Theme.colors.warmIvory,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBanner: {
    backgroundColor: "#FEF2F2",
    color: "#B91C1C",
    padding: 10,
    borderRadius: 10,
    fontSize: 12.5,
    fontWeight: "600",
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: Theme.colors.charcoal,
    fontSize: 13.5,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  destPickerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  destPickPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.warmIvory,
  },
  destPickPillActive: {
    backgroundColor: Theme.colors.forestDeep,
    borderColor: Theme.colors.forestDeep,
  },
  destPickText: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  destPickTextActive: {
    color: Theme.colors.white,
    fontWeight: "700",
  },
  starsPicker: {
    flexDirection: "row",
    gap: 8,
    marginTop: 2,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 18,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  cancelBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  submitBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  submitBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.white,
  },
});
