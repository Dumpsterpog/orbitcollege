// Sample events and clubs, shown only while Orbit has no real ones (a fresh
// database, or Firestore unreachable). Nothing here is written anywhere: every
// item carries `demo: true`, and the screens answer a tap on one with a note
// instead of a registration or a join. Dates are worked out when the app opens,
// so the samples are always upcoming.

const DAY = 86400e3;

function at(days, hour, minute = 0) {
  const d = new Date(Date.now() + days * DAY);
  d.setHours(hour, minute, 0, 0);
  return d;
}

// Tonight: 9pm, or two hours from now if it is already late.
function tonight() {
  const nine = at(0, 21);
  if (nine.getTime() > Date.now() + 30 * 60e3) return nine;
  const d = new Date(Date.now() + 2 * 3600e3);
  d.setMinutes(0, 0, 0);
  return d;
}

// The next given weekday (0 = Sunday), at least one day out.
function next(weekday, hour, minute = 0) {
  const d = at(1, hour, minute);
  while (d.getDay() !== weekday) d.setDate(d.getDate() + 1);
  return d;
}

const IMG = {
  liveMusic: "/landing/culture/live-music.webp",
  fest: "/landing/culture/campus-fests.webp",
  sports: "/landing/culture/campus-sports.webp",
  workshop: "/landing/culture/creative-workshops.webp",
  games: "/landing/culture/game-nights.webp",
  clubs: "/landing/culture/student-clubs.webp",
  life: "/landing/culture/student-life.webp",
  tech: "/landing/culture/tech-and-design.webp",
  cycling: "/seed/cycling.jpg",
  coffee: "/seed/coffee.jpg",
};

export const DEMO_COMMUNITIES = [
  { id: "demo-c-culture", name: "Culture Collective", category: "Music", official: true, members: 2140, cover: IMG.fest,
    desc: "The people behind the big nights: fests, concerts and the cultural calendar." },
  { id: "demo-c-sonic", name: "Sonic Society", category: "Music", official: true, members: 1236, cover: IMG.liveMusic,
    desc: "Open mics, jam rooms and the silent disco. Bring an instrument or just your ears." },
  { id: "demo-c-builders", name: "Orbit Builders", category: "Coding & Projects", official: true, members: 864, cover: IMG.tech,
    desc: "Ship something every week. Design reviews on Thursdays, demo night once a month." },
  { id: "demo-c-founders", name: "Founders Circle", category: "Networking & Social", official: true, members: 652,
    desc: "Students building companies. AMAs with alumni founders and a pitch night each term." },
  { id: "demo-c-pixel", name: "Pixel Union", category: "Art & Design", official: true, members: 541, cover: IMG.tech,
    desc: "Product, brand and motion design. Weekly critiques and design jams." },
  { id: "demo-c-shutter", name: "Shutterbugs", category: "Photography", official: true, members: 472,
    desc: "Photo walks around Jaipur, darkroom Sundays and a print show in spring." },
  { id: "demo-c-reel", name: "Reel Room", category: "Movies & TV", official: true, members: 388,
    desc: "Screenings under the stars, short-film weekends and loud arguments about endings." },
  { id: "demo-c-coffee", name: "Campus Coffee", category: "Cooking", official: false, members: 921, avatarUrl: IMG.coffee, cover: IMG.coffee,
    desc: "Where to find the good stuff on campus, and who is making it." },
  { id: "demo-c-dice", name: "Dice Den", category: "Gaming", official: false, members: 409, cover: IMG.games,
    desc: "Board games, card games and one very long Catan rivalry. Fridays in Block 3." },
  { id: "demo-c-hoopers", name: "Hoopers MUJ", category: "Sports", official: false, members: 314, cover: IMG.sports,
    desc: "Pickup basketball every evening and the inter-hostel league." },
  { id: "demo-c-pedal", name: "Pedal Pushers", category: "Fitness", official: false, members: 182, avatarUrl: IMG.cycling, cover: IMG.cycling,
    desc: "Sunrise rides, hill loops and the occasional flat tyre. All paces welcome." },
  { id: "demo-c-clay", name: "Studio Nine", category: "Art & Design", official: false, members: 151, cover: IMG.workshop,
    desc: "Clay, paint and print. Messy hands, calm minds." },
].map((c) => ({
  tags: [c.category],
  rules: [],
  lastActive: 12,
  createdAt: new Date(Date.now() - 40 * DAY),
  avatarUrl: c.avatarUrl || null,
  demo: true,
  ...c,
}));

const HOSTS = Object.fromEntries(DEMO_COMMUNITIES.map((c) => [c.id, c.name]));

const RAW_EVENTS = [
  { id: "demo-silent-disco", title: "Silent Disco on the Quad", category: "Music", hostId: "demo-c-sonic",
    startsAt: tonight(), where: "Central Quad", price: 149, going: 312, capacity: 400, image: IMG.liveMusic, featured: true,
    desc: "Three channels, three DJs, one pair of headphones. Switch between Bollywood, house and throwbacks whenever you like. Headphones handed out at the gate." },
  { id: "demo-winterfest", title: "Winterfest Night One", category: "Music", hostId: "demo-c-culture",
    startsAt: at(5, 18, 30), where: "Main Ground", price: 499, going: 1842, capacity: 3000, image: IMG.fest, featured: true,
    desc: "The first night of the winter fest: student bands from 6:30, the headline set at 9, food stalls all evening. Fest band at the gate." },
  { id: "demo-hackathon", title: "Build for Jaipur: 24h Hackathon", category: "Coding & Projects", hostId: "demo-c-builders",
    startsAt: at(9, 10), where: "Innovation Centre", price: 0, going: 214, capacity: 300, image: IMG.clubs, featured: true,
    desc: "Teams of up to four build something the city could use. Mentors through the night, meals covered, and demos to a panel of alumni founders on Sunday." },
  { id: "demo-open-mic", title: "Acoustic Open Mic", category: "Music", hostId: "demo-c-sonic",
    startsAt: at(1, 18, 30), where: "Dome Café", price: 0, going: 86, capacity: 120,
    desc: "Ten-minute slots, one mic, two guitars on stage if you forgot yours. Sign up at the door or just come to listen." },
  { id: "demo-coffee", title: "Coffee Cupping 101", category: "Cooking", hostId: "demo-c-coffee",
    startsAt: at(1, 11), where: "Campus Coffee Bar", price: 99, going: 22, capacity: 30, image: IMG.coffee,
    desc: "Taste four single origins side by side and learn what you actually like. Small group, so it fills up." },
  { id: "demo-pottery", title: "Pottery and Chai", category: "Art & Design", hostId: "demo-c-clay",
    startsAt: at(2, 17), where: "Fine Arts Block", price: 299, going: 18, capacity: 24, image: IMG.workshop,
    desc: "Two hours on the wheel with a ceramicist, clay and glaze included. Your bowl is fired and ready a week later." },
  { id: "demo-design-jam", title: "Product Design Jam", category: "Workshop", hostId: "demo-c-pixel",
    startsAt: at(3, 16), where: "Studio 4, AB2", price: 0, going: 64, capacity: 80, image: IMG.tech,
    desc: "One brief, three hours, teams of three. Sketch, prototype and pitch a fix for something annoying on campus." },
  { id: "demo-movie", title: "Movie Under the Stars", category: "Movies & TV", hostId: "demo-c-reel",
    startsAt: at(3, 20, 30), where: "Central Lawn", price: 0, going: 208, capacity: 300,
    desc: "A cult classic on the big screen, beanbags on the grass and popcorn on the house. Bring a blanket." },
  { id: "demo-hoops", title: "Inter-hostel Basketball Final", category: "Sports", hostId: "demo-c-hoopers",
    startsAt: at(4, 17, 30), where: "Sports Complex, Court 2", price: 0, going: 263, capacity: 500, image: IMG.sports,
    desc: "Block 2 against Block 5 for the cup. Drums welcome, banners encouraged." },
  { id: "demo-yoga", title: "Sunrise Yoga on the Lawn", category: "Fitness", hostId: "demo-c-pedal",
    startsAt: at(2, 6, 30), where: "Central Lawn", price: 0, going: 41, capacity: 60,
    desc: "An easy forty-five minutes to start the day. Mats provided, beginners very welcome." },
  { id: "demo-ride", title: "Sunrise Ride to Nahargarh", category: "Fitness", hostId: "demo-c-pedal",
    startsAt: next(0, 5, 30), where: "North Gate", price: 0, going: 32, capacity: 40, image: IMG.cycling,
    desc: "A 34 km loop up to the fort for the sunrise, with a chai stop at the top. Helmets are not optional." },
  { id: "demo-board-games", title: "Board Game Night", category: "Gaming", hostId: "demo-c-dice",
    startsAt: next(5, 19, 30), where: "Block 3 Commons", price: 0, going: 47, capacity: 60, image: IMG.games,
    desc: "Forty games on the shelf and people happy to teach any of them. Snacks on the table." },
  { id: "demo-photowalk", title: "Golden Hour Photo Walk", category: "Photography", hostId: "demo-c-shutter",
    startsAt: at(7, 16, 30), where: "Amer Fort", price: 50, going: 28, capacity: 40,
    desc: "A guided walk through the fort as the light turns. Any camera counts, phones included. Bus from the main gate at 3:45." },
  { id: "demo-freshers", title: "Freshers' Mixer", category: "Networking & Social", hostId: "demo-c-culture",
    startsAt: at(8, 18), where: "Student Plaza", price: 0, going: 544, capacity: 800, image: IMG.life,
    desc: "Meet every club in one evening. Stalls, music, a photo booth and far too many free stickers." },
  { id: "demo-founders", title: "Founders AMA: Dorm Room to Demo Day", category: "Networking & Social", hostId: "demo-c-founders",
    startsAt: at(11, 17), where: "Main Auditorium", price: 0, going: 181, capacity: 350,
    desc: "Three alumni who started companies in their final year answer anything. Questions taken from the floor." },
  { id: "demo-retro", title: "Retro Bollywood Night", category: "Music", hostId: "demo-c-culture",
    startsAt: at(12, 20), where: "Open Air Theatre", price: 199, going: 618, capacity: 900,
    desc: "Seventies to the noughties, all night. Dress the part and the photo wall is yours." },
];

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const whenText = (d) => {
  const hour = d.getHours() % 12 || 12;
  const minutes = d.getMinutes() ? `:${String(d.getMinutes()).padStart(2, "0")}` : "";
  return `${WEEKDAY[d.getDay()]}, ${hour}${minutes} ${d.getHours() >= 12 ? "PM" : "AM"}`;
};

export const DEMO_EVENTS = RAW_EVENTS.map((e) => ({
  ...e,
  tags: [e.category],
  when: whenText(e.startsAt),
  imageUrl: e.image || null,
  host: HOSTS[e.hostId] || "Orbit",
  linkedCommunityId: null,
  demo: true,
}));

export const isDemo = (item) => Boolean(item?.demo);
