// DEMO DATA — realistic sample content for the frontend demonstration.
// None of this comes from the Parkly backend. Coordinates are approximate.
const H = 3600000;
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

export const AREAS = [
  { name: "Gulberg", note: "Liberty, MM Alam Road", lat: 31.5135, lng: 74.3445 },
  { name: "Johar Town", note: "Emporium, Expo Centre", lat: 31.4697, lng: 74.2728 },
  { name: "DHA", note: "Phase 5, Y-Block", lat: 31.4705, lng: 74.4085 },
  { name: "Mall Road", note: "Fortress, Anarkali", lat: 31.5546, lng: 74.3277 },
  { name: "Walton Road", note: "Packages Mall", lat: 31.4713, lng: 74.3562 },
];

export function createDemoDb() {
  const owner = { id: "owner-demo", name: "Sana Malik", email: "owner@parkly.pk", password: "demo123", role: "owner", phone: "0300 1234567", avatar: "", vehicle: {} };
  const driver = { id: "driver-demo", name: "Alex Morgan", email: "demo@parkly.pk", password: "demo123", role: "driver", phone: "0321 7654321", avatar: "", vehicle: { plate: "LEA-2391", type: "Car", make: "Honda Civic", color: "White" } };
  const others = ["Hamza Rauf", "Ayesha Khan", "Bilal Sheikh", "Mahnoor Ali", "Usman Tariq"].map((name, i) => ({
    id: `cust-${i}`, name, email: `${name.split(" ")[0].toLowerCase()}@example.com`, password: "demo123", role: "driver",
    phone: `030${i} 55512${i}${i}`, avatar: "", vehicle: { plate: ["LEB-1182", "LEC-7731", "LED-4410", "LEE-9020", "LEF-3307"][i], type: "Car" },
  }));

  const S = (id, name, address, area, pricePerHour, rating, reviews, totalSpots, spotsLeft, distanceKm, parkingType, hours, facilities, description, lat, lng) => ({
    _id: id, name, address, area, city: "Lahore", pricePerHour, rating, reviews, totalSpots, spotsLeft, distanceKm,
    parkingType, hours, facilities, description, lat, lng, owner: owner.id, active: true, createdAt: new Date().toISOString(),
  });
  const spaces = [
    S("sp-liberty", "Liberty Market Parking", "Noor Jehan Road, Gulberg III", "Gulberg", 150, 4.7, 128, 40, 18, 0.8, "covered", "24/7", ["cctv", "247", "guard", "accessible"], "Covered basement parking right next to Liberty Market. Entry is from Noor Jehan Road, with lifts straight up to the market and guards on duty around the clock.", 31.5106, 74.3414),
    S("sp-emporium", "Emporium Mall Parking", "Abdul Haq Road, Johar Town", "Johar Town", 200, 4.8, 214, 120, 21, 2.4, "covered", "10:00 AM – 12:00 AM", ["cctv", "ev", "accessible", "guard"], "Large covered lot under Emporium Mall with EV charging bays on Level B1 and step-free access to the mall.", 31.4674, 74.2656),
    S("sp-packages", "Packages Mall Parking", "Walton Road", "Walton Road", 100, 4.6, 167, 90, 35, 3.1, "open", "11:00 AM – 11:00 PM", ["cctv", "guard"], "Open-air parking beside the main mall entrance. Wide bays and quick exit onto Walton Road.", 31.4713, 74.3562),
    S("sp-fortress", "Fortress Square Parking", "Mall Road, Lahore Cantt", "Mall Road", 150, 4.4, 96, 60, 12, 4.0, "covered", "24/7", ["cctv", "247", "ev"], "Multi-level covered parking at Fortress Square with CCTV on every level and two EV chargers.", 31.5316, 74.3614),
    S("sp-mmalam", "MM Alam Road Lot", "MM Alam Road, Gulberg II", "Gulberg", 120, 4.3, 58, 30, 4, 1.2, "open", "9:00 AM – 2:00 AM", ["cctv"], "Small open lot on MM Alam Road — handy for restaurants and cafés. Fills up quickly on weekend evenings.", 31.5167, 74.3502),
    S("sp-dha", "DHA Phase 5 Plaza Parking", "Commercial Area, DHA Phase 5", "DHA", 180, 4.5, 73, 50, 0, 6.5, "covered", "24/7", ["cctv", "247", "accessible", "washroom"], "Basement parking under the commercial plaza, with washrooms and lift access to every floor.", 31.4625, 74.4085),
    S("sp-anarkali", "Anarkali Bazaar Parking", "Lower Mall, near Anarkali", "Mall Road", 80, 4.1, 41, 70, 26, 5.2, "open", "8:00 AM – 10:00 PM", ["guard"], "Budget open-air parking a short walk from Anarkali Bazaar and the Mall Road shops.", 31.5627, 74.3125),
    S("sp-expo", "Expo Centre Parking", "Abdul Haq Road, Johar Town", "Johar Town", 100, 4.2, 66, 200, 140, 3.0, "open", "8:00 AM – 11:00 PM", ["cctv", "accessible", "washroom"], "Very large open lot used for exhibitions and events. Plenty of space outside event days.", 31.4642, 74.2741),
  ];

  const now = Date.now();
  const bookings = [];
  const mk = (user, space, daysFromNow, startHour, hours, status = "active") => {
    const d = new Date(now + daysFromNow * 24 * H);
    d.setHours(startHour, 0, 0, 0);
    const n = bookings.length + 1;
    bookings.push({
      _id: uid(), user: user.id, space: space._id, spot: `B1 - ${String.fromCharCode(65 + (n % 4))}${String(n).padStart(2, "0")}`,
      startsAt: d.toISOString(), endsAt: new Date(d.getTime() + hours * H).toISOString(),
      amount: hours * space.pricePerHour, status, method: ["card", "wallet", "gate"][n % 3],
      code: "PKY-" + (10230 + n * 37).toString(36).toUpperCase(), createdAt: new Date(d.getTime() - 2 * 24 * H).toISOString(),
    });
  };
  // Alex (demo driver)
  mk(driver, spaces[1], -150, 14, 3); mk(driver, spaces[2], -120, 17, 2); mk(driver, spaces[0], -95, 11, 4);
  mk(driver, spaces[3], -70, 19, 2, "cancelled"); mk(driver, spaces[0], -40, 12, 3); mk(driver, spaces[2], -18, 16, 5);
  mk(driver, spaces[1], -6, 13, 2); mk(driver, spaces[0], 1, 10, 3); mk(driver, spaces[4], 6, 20, 2);
  // Other customers, so the owner dashboard has history
  const pattern = [[-160, 0], [-140, 2], [-130, 1], [-110, 3], [-100, 6], [-85, 0], [-75, 1], [-60, 7], [-50, 2], [-45, 0], [-35, 3], [-28, 1], [-22, 6], [-15, 0], [-10, 2], [-7, 7], [-3, 1], [-1, 0], [0, 3], [2, 1], [4, 2]];
  pattern.forEach(([day, si], i) => mk(others[i % others.length], spaces[si], day, 9 + (i % 10), 1 + (i % 5), i % 9 === 4 ? "cancelled" : "active"));

  return { users: [owner, driver, ...others], spaces, bookings, favs: { [driver.id]: ["sp-liberty", "sp-emporium"] }, prefs: {}, session: null };
}
