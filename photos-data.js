/* Photography page data.
   To add a photo: put a 1600px .webp plus a 640px "-sm.webp" in Photography/personal/,
   then add a line to PHOTOS. Order here is the order on the page. */

const LIGHTLINE = {
  site:      "https://lightlinelk.vercel.app/",
  facebook:  "https://www.facebook.com/lightlinelk/",
  instagram: "https://www.instagram.com/lightlinelk/",
  albums:    "https://www.facebook.com/lightlinelk/photos_albums",
  services:  ["Concerts", "Corporate events", "Ceremonies", "Celebrations", "Portraits", "Videography"]
};

/* Event albums I photographed for LightLineLK (credited on each album) */
const ALBUMS = [
  {
    title: "Romesh turns 20",
    titleSi: "රොමේෂ්ට 20යි",
    kind: "Birthday celebration",
    note: "Sole photographer",
    items: 159,
    url: "https://www.facebook.com/media/set/?set=a.336120826118544&type=3",
    photos: ["alb-romesh-1", "alb-romesh-2", "alb-romesh-3"],
    alt: "Performers on stage under orange beams at a birthday celebration"
  },
  {
    title: "Samanala Sankalana '26",
    kind: "Cultural show",
    note: "3 sessions · team of 3",
    items: 2021,
    url: "https://www.facebook.com/media/set/?set=a.1105755799155039&type=3",
    photos: ["alb-samanala-1", "alb-samanala-2", "alb-samanala-3"],
    alt: "Traditional dancers in red costumes on a lit stage"
  },
  {
    title: "ROAR '26 — Opening & Closing Ceremonies",
    kind: "School ceremony",
    note: "2 albums · team of 3",
    items: 975,
    url: "https://www.facebook.com/media/set/?set=a.1047624221634864&type=3",
    photos: ["alb-roar-1", "alb-roar-2", "alb-roar-3"],
    alt: "Prefect ceremony: a decorated entrance, students gathering and a prefect's badge"
  }
];

/* Events I covered on my own (not through LightLineLK). Files in Photography/events/;
   the first three photos form the card's stack, all of them open in the viewer. */
const EVENTS = [
  {
    title: "Tanishi's 18th",
    kind: "Birthday",
    year: "2023",
    photos: [
      ["tanishi-038", 1600, 1066, "Birthday girl between gold 1 and 8 balloons in front of a red backdrop"],
      ["tanishi-111", 1600, 1066, "Portrait beside the cake and red balloon arch"],
      ["tanishi-112", 1600, 1066, "Light-up 18 letters and cake table decor"],
      ["tanishi-103", 1067, 1600, "Birthday cake with flowers against a red wall"],
      ["tanishi-015", 1600, 1066, "Group photo of friends with the gold 18 balloons"],
      ["tanishi-133", 1600, 1066, "Sharing the first slice of cake with a friend"],
      ["tanishi-075", 1067, 1600, "Full-length portrait in a sequinned dress"],
      ["tanishi-090", 1600, 1066, "Friends laughing on a balcony"]
    ]
  },
  {
    title: "Amashi's 21st",
    kind: "Birthday",
    year: "2023",
    photos: [
      ["amashi-002", 1067, 1600, "Portrait in a velvet gown beside a gold balloon arch and a 21 sign"],
      ["amashi-075", 1600, 1066, "Feeding cake to a guest at the balloon arch"],
      ["amashi-012", 1067, 1600, "Three-tier white cake with red roses"],
      ["amashi-013", 1600, 1066, "Banquet hall set with white tables and rose centrepieces"],
      ["amashi-052", 1600, 1066, "Group photo of guests on the dance floor"],
      ["amashi-115", 1600, 1066, "Dancing under coloured party lights"],
      ["amashi-136", 1600, 1066, "Black-and-white shot of the crowd on the dance floor"],
      ["amashi-144", 1600, 1066, "Guests dancing in red light"]
    ]
  }
];

/* Personal work — birds first, then landscape, nature and wildlife */
const PHOTOS = [
  { id: "1315558763019707", cat: "birds",     w: 838,  h: 1257, alt: "Green bee-eater perched on a branch, close-up" },
  { id: "1315558779686372", cat: "birds",     w: 804,  h: 1206, alt: "Green bee-eater turning its head, detail of feathers" },
  { id: "781274189781503",  cat: "birds",     w: 1572, h: 1572, alt: "Oriental magpie-robin facing the camera with its tail raised" },
  { id: "781274223114833",  cat: "birds",     w: 1600, h: 1600, alt: "Oriental magpie-robin perched below bright green leaves" },
  { id: "605352044923355",  cat: "birds",     w: 1066, h: 1600, alt: "Purple-rumped sunbird on a twig against soft green leaves" },
  { id: "605352088256684",  cat: "birds",     w: 1600, h: 1066, alt: "Sunbird silhouette on a branch in muted tones" },
  { id: "605352304923329",  cat: "birds",     w: 1600, h: 1066, alt: "Sunbird on a branch with a bright, blurred background" },
  { id: "605352451589981",  cat: "birds",     w: 1066, h: 1600, alt: "Small bird hidden among leaves and branches" },
  { id: "605351954923364",  cat: "birds",     w: 1600, h: 1066, alt: "Sunbird perched in a tangle of sunlit branches" },

  { id: "1063874404854812", cat: "landscape", w: 1600, h: 1067, alt: "Mountain ranges fading into a hazy sunrise above tea country" },
  { id: "1065900201318899", cat: "landscape", w: 1600, h: 1067, alt: "Mist rolling over a dark pine forest" },
  { id: "1276756900233227", cat: "landscape", w: 1067, h: 1600, alt: "Cloud rolling over a forested green ridge" },
  { id: "1276756910233226", cat: "landscape", w: 1067, h: 1600, alt: "Lone trees fading into blue mist on a hillside" },
  { id: "1276756960233221", cat: "landscape", w: 1067, h: 1600, alt: "Steep grassy slope with two small trees against white fog" },
  { id: "1177279133514338", cat: "landscape", w: 1600, h: 900,  alt: "Mountain peak over green tea estates under a pale sky" },
  { id: "806094493966139",  cat: "landscape", w: 1600, h: 1066, alt: "Hill-country town spread below a distant mountain" },
  { id: "806094780632777",  cat: "landscape", w: 1600, h: 1066, alt: "Wind turbines on rolling green hills" },
  { id: "579671987491361",  cat: "landscape", w: 1600, h: 609,  alt: "Panorama strip: wind turbines, flowers, leaves and a dragonfly" },

  { id: "242404264551470",  cat: "nature",    w: 960,  h: 640,  alt: "Ant silhouetted on a twig against glowing yellow light" },
  { id: "242404221218141",  cat: "nature",    w: 960,  h: 640,  alt: "Ant climbing a branch, backlit in gold" },
  { id: "1143890460186539", cat: "nature",    w: 1200, h: 900,  alt: "Triptych of ants on branches and backlit leaves" },
  { id: "1146714676570784", cat: "nature",    w: 1200, h: 900,  alt: "Triptych of leaves and a hanging water droplet" },
  { id: "579675634157663",  cat: "nature",    w: 1600, h: 1422, alt: "Layered panels of small flowers and leaves in low light" },
  { id: "604880361637190",  cat: "nature",    w: 1600, h: 1000, alt: "Triptych of leaves and tiny pink flowers in shadow" },
  { id: "782012519707670",  cat: "nature",    w: 1600, h: 1333, alt: "White flower lit against a dark, red-toned background" },

  { id: "5291766037530045", cat: "wildlife",  w: 960,  h: 645,  alt: "Leopard walking through dry grassland" },
  { id: "5291765607530088", cat: "wildlife",  w: 640,  h: 960,  alt: "Toque macaque looking up, bright background" },
  { id: "5291765837530065", cat: "wildlife",  w: 641,  h: 960,  alt: "Macaque mother holding her baby on a rock" },
  { id: "5291766264196689", cat: "wildlife",  w: 641,  h: 960,  alt: "Macaque and infant resting in a tree" },
  { id: "583415913783635",  cat: "wildlife",  w: 1600, h: 1066, alt: "Two palm squirrels facing each other on a wall" }
];
