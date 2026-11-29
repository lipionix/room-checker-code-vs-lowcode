export default {
  NOW: 540,           // fixed current time 09:00 (minutes after midnight)
  MAX_DURATION: 120,
  ROOM: "Room A101",
  bookings: [{ start: "10:00", end: "11:00" }],  // fixed fictional data, read-only

  toMinutes(text) {
    const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(text || "").trim());
    return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
  },

  fmt(minutes) {
    return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
  },

  check(startText, durationText, blocked) {
    const fail = (reasonCode, message) => ({ available: false, reasonCode, message });
    const start = this.toMinutes(startText);
    if (Number.isNaN(start)) return fail("INVALID_START", "Enter the start time as HH:MM (24-hour).");
    if (start < this.NOW) return fail("PAST_START", "Start time cannot be before the current time (" + this.fmt(this.NOW) + ").");
    const d = String(durationText || "").trim();
    const minutes = Number(d);
    if (!/^\d+$/.test(d) || minutes < 1 || minutes > this.MAX_DURATION)
      return fail("INVALID_DURATION", "Duration must be a whole number from 1 to " + this.MAX_DURATION + " minutes.");
    const end = start + minutes;
    if (end > 1440) return fail("ENDS_AFTER_MIDNIGHT", "The booking must end by 24:00.");
    if (blocked) return fail("ROOM_BLOCKED", this.ROOM + " is blocked.");
    const conflict = this.bookings.find(b => start < this.toMinutes(b.end) && this.toMinutes(b.start) < end);
    if (conflict) return fail("OVERLAP", "Overlaps an existing booking from " + conflict.start + " to " + conflict.end + ".");
    return { available: true, reasonCode: "AVAILABLE", message: this.ROOM + " is available from " + this.fmt(start) + " to " + this.fmt(end) + "." };
  },

  title(r) {
    if (!r) return "";
    if (["INVALID_START", "PAST_START", "INVALID_DURATION", "ENDS_AFTER_MIDNIGHT"].includes(r.reasonCode)) return "Invalid input";
    return r.available ? "Available" : "Unavailable";
  },

  run() {
    const r = this.check(inStart.text, inDuration.text, selStatus.selectedOptionValue === "blocked");
    return storeValue("result", r, false);
  },
};
