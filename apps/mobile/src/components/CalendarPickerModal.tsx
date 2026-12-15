import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react-native";
import { Theme } from "../constants/theme";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function pad2(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function parseIsoDate(iso?: string | null): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return null;
  dt.setHours(0, 0, 0, 0);
  return dt;
}

export function diffDaysIso(startIso: string, endIso: string): number {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  if (!s || !e) return 1;
  return Math.round((e.getTime() - s.getTime()) / 86400000);
}

interface CalendarPickerModalProps {
  visible: boolean;
  mode: "single" | "range";
  title?: string;
  initialStartDate?: string;
  initialEndDate?: string;
  minDate?: string;
  onClose: () => void;
  onSelectSingle?: (dateIso: string) => void;
  onSelectRange?: (startIso: string, endIso: string, nights: number) => void;
}

export function CalendarPickerModal({
  visible,
  mode,
  title,
  initialStartDate,
  initialEndDate,
  minDate,
  onClose,
  onSelectSingle,
  onSelectRange,
}: CalendarPickerModalProps) {
  const todayIso = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return toIsoDate(now);
  }, []);

  const effectiveMinIso = minDate || todayIso;

  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [startIso, setStartIso] = useState<string>(initialStartDate || todayIso);
  const [endIso, setEndIso] = useState<string | null>(initialEndDate || null);

  useEffect(() => {
    if (!visible) return;
    const parsedStart = parseIsoDate(initialStartDate);
    const base = parsedStart || new Date();
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
    setStartIso(parsedStart ? toIsoDate(parsedStart) : todayIso);
    if (mode === "range") {
      const parsedEnd = parseIsoDate(initialEndDate);
      setEndIso(parsedEnd ? toIsoDate(parsedEnd) : null);
    } else {
      setEndIso(null);
    }
  }, [visible, initialStartDate, initialEndDate, mode, todayIso]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number } | null> = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(viewYear, viewMonth, d);
      cells.push({ iso: toIsoDate(dt), day: d });
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayPress = (iso: string) => {
    if (iso < effectiveMinIso) return;

    if (mode === "single") {
      setStartIso(iso);
      onSelectSingle?.(iso);
      onClose();
      return;
    }

    // Range selection
    if (!startIso || (startIso && endIso)) {
      setStartIso(iso);
      setEndIso(null);
      return;
    }

    if (iso <= startIso) {
      setStartIso(iso);
      setEndIso(null);
      return;
    }

    setEndIso(iso);
  };

  const selectedNights = useMemo(() => {
    if (mode !== "range" || !startIso || !endIso) return 0;
    return Math.max(1, diffDaysIso(startIso, endIso));
  }, [mode, startIso, endIso]);

  const formatShort = (iso?: string | null) => {
    const d = parseIsoDate(iso);
    if (!d) return "Select date";
    return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`;
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <CalendarIcon size={18} color={Theme.colors.forestDeep} />
              <Text style={styles.titleText}>
                {title || (mode === "range" ? "Select Check-in & Check-out" : "Choose Activity Date")}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <X size={18} color={Theme.colors.charcoal} />
            </Pressable>
          </View>

          {mode === "range" && (
            <View style={styles.rangeSummary}>
              <View style={styles.rangeBox}>
                <Text style={styles.rangeLabel}>CHECK-IN</Text>
                <Text style={styles.rangeVal}>{formatShort(startIso)}</Text>
              </View>
              <View style={styles.rangeArrow}>
                <Text style={styles.nightsText}>
                  {selectedNights > 0 ? `${selectedNights} night${selectedNights > 1 ? "s" : ""}` : "Pick Check-out"}
                </Text>
              </View>
              <View style={styles.rangeBox}>
                <Text style={styles.rangeLabel}>CHECK-OUT</Text>
                <Text style={styles.rangeVal}>{formatShort(endIso)}</Text>
              </View>
            </View>
          )}

          {/* Month Switcher */}
          <View style={styles.monthHeader}>
            <Pressable onPress={goPrevMonth} style={styles.navBtn} hitSlop={8}>
              <ChevronLeft size={18} color={Theme.colors.forestDeep} />
            </Pressable>
            <Text style={styles.monthLabel}>
              {MONTHS[viewMonth]} {viewYear}
            </Text>
            <Pressable onPress={goNextMonth} style={styles.navBtn} hitSlop={8}>
              <ChevronRight size={18} color={Theme.colors.forestDeep} />
            </Pressable>
          </View>

          {/* Weekday Headers */}
          <View style={styles.weekRow}>
            {WEEKDAYS.map((w) => (
              <View key={w} style={styles.weekCell}>
                <Text style={styles.weekText}>{w}</Text>
              </View>
            ))}
          </View>

          {/* Days Grid */}
          <View style={styles.daysGrid}>
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <View key={`empty-${idx}`} style={styles.dayCell} />;
              }

              const disabled = cell.iso < effectiveMinIso;
              const isStart = cell.iso === startIso;
              const isEnd = mode === "range" && endIso != null && cell.iso === endIso;
              const inRange =
                mode === "range" &&
                endIso != null &&
                cell.iso > startIso &&
                cell.iso < endIso;
              const isToday = cell.iso === todayIso;

              return (
                <Pressable
                  key={cell.iso}
                  disabled={disabled}
                  onPress={() => handleDayPress(cell.iso)}
                  style={[
                    styles.dayCell,
                    inRange && styles.dayInRange,
                    (isStart || isEnd) && styles.daySelected,
                    isToday && !isStart && !isEnd && styles.dayToday,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      disabled && styles.dayTextDisabled,
                      inRange && styles.dayTextInRange,
                      (isStart || isEnd) && styles.dayTextSelected,
                    ]}
                  >
                    {cell.day}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {mode === "range" && (
            <View style={styles.footerRow}>
              <Text style={styles.hintText}>
                {endIso
                  ? `${formatShort(startIso)} → ${formatShort(endIso)} (${selectedNights}n)`
                  : "Tap check-out date on the calendar"}
              </Text>
              <Pressable
                disabled={!startIso || !endIso}
                onPress={() => {
                  if (startIso && endIso) {
                    onSelectRange?.(startIso, endIso, Math.max(1, diffDaysIso(startIso, endIso)));
                    onClose();
                  }
                }}
                style={[styles.confirmBtn, (!startIso || !endIso) && { opacity: 0.45 }]}
              >
                <Text style={styles.confirmBtnText}>Apply Dates</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 26, 20, 0.58)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  sheet: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Theme.colors.white,
    borderRadius: 22,
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  titleText: {
    fontFamily: Theme.fonts.serif,
    fontSize: 17,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Theme.colors.warmIvory,
    alignItems: "center",
    justifyContent: "center",
  },
  rangeSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.warmIvory,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
  },
  rangeBox: {
    flex: 1,
    gap: 2,
  },
  rangeLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    color: Theme.colors.slateMuted,
    letterSpacing: 0.6,
  },
  rangeVal: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  rangeArrow: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#E5F4EC",
  },
  nightsText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  monthLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: Theme.colors.charcoal,
  },
  weekRow: {
    flexDirection: "row",
  },
  weekCell: {
    width: "14.285%",
    alignItems: "center",
    paddingVertical: 4,
  },
  weekText: {
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.285%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  dayToday: {
    borderWidth: 1,
    borderColor: Theme.colors.forestEvergreen,
  },
  dayInRange: {
    backgroundColor: "#E5F4EC",
    borderRadius: 0,
  },
  daySelected: {
    backgroundColor: Theme.colors.forestDeep,
  },
  dayText: {
    fontSize: 13.5,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  dayTextDisabled: {
    color: "#C4CCC7",
    fontWeight: "500",
  },
  dayTextInRange: {
    color: Theme.colors.forestDeep,
  },
  dayTextSelected: {
    color: Theme.colors.white,
    fontWeight: "800",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sageBorder,
  },
  hintText: {
    flex: 1,
    fontSize: 11.5,
    color: Theme.colors.slateMuted,
    fontWeight: "600",
  },
  confirmBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  confirmBtnText: {
    fontSize: 12.5,
    fontWeight: "800",
    color: Theme.colors.white,
  },
});
