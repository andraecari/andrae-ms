import type { Destination } from "../types/portfolio";

import torontoImage from "../assets/destinations/toronto.webp";
import montrealImage from "../assets/destinations/montreal.webp";
import calgaryImage from "../assets/destinations/banff.webp";
import nycImage from "../assets/destinations/nyc.webp";
import caboImage from "../assets/destinations/cabo.webp";
import cancunImage from "../assets/destinations/cancun.webp";
import puntaCanaImage from "../assets/destinations/dr.webp";
import boracayImage from "../assets/destinations/boracay.webp";
import taipeiImage from "../assets/destinations/taiwan.webp";
import japanImage from "../assets/destinations/japan.webp";
import seoulImage from "../assets/destinations/korea.webp";
import baliImage from "../assets/destinations/bali.webp";
import sfImage from "../assets/destinations/sf.webp";
import vegasImage from "../assets/destinations/vegas.webp";

export const destinations: Destination[] = [
  {
    id: "toronto",
    name: "Toronto, Canada",
    country: "",
    region: "Canada",
    x: 23.3,
    y: 40.5,
    image: torontoImage,
    description: "Home❤️",
  },
  {
    id: "montreal",
    name: "Montreal, Canada",
    country: "",
    region: "Canada",
    x: 25.5,
    y: 38.5,
    image: montrealImage,
    description: "ORANGE JULEP. We couldn't do the duo pose.",
  },
  {
    id: "calgary",
    name: "Calgary, Canada",
    country: "",
    region: "Canada",
    x: 14.2,
    y: 34.5,
    image: calgaryImage,
    description: "Never felt closer to nature than I did at Lake Louise.",
  },
  {
    id: "new-york-city",
    name: "New York City, USA",
    country: "",
    region: "United States",
    x: 25,
    y: 42.7,
    image: nycImage,
    description: "NYC + Richard Marquez (he's the one taking the photograph)",
  },
  {
    id: "cabo-san-lucas",
    name: "Cabo San Lucas, Mexico",
    country: "",
    region: "Mexico & Caribbean",
    x: 13.7,
    y: 51.5,
    image: caboImage,
    description: "First day of Third-Year (in Cabo)! Also, why did I get the small horse??",
  },
  {
    id: "cancun",
    name: "Cancún, Mexico",
    country: "",
    region: "Mexico & Caribbean",
    x: 20.5,
    y: 53,
    image: cancunImage,
    description: "Finally used my boating license (larping)! I'll be back! (I have no choice)"
  },
  {
    id: "punta-cana",
    name: "Punta Cana, Dominican Republic",
    country: "",
    region: "Mexico & Caribbean",
    x: 25.9,
    y: 55.2,
    image: puntaCanaImage,
    description: "Punta Cana was a movie. Beyonce, I will never forget you... (IYKYK)",
  },
  {
    id: "boracay",
    name: "Boracay, Philippines",
    country: "",
    region: "Asia",
    x: 81.9,
    y: 59.6,
    image: boracayImage,
    description: "My brother got scammed here (IYKYK)",
  },
  {
    id: "taipei",
    name: "Taipei, Taiwan",
    country: "",
    region: "Asia",
    x: 82.1,
    y: 53.1,
    image: taipeiImage,
    description: "ME PULLING MY TAIWANESE LEG... I was trying to be aesthetic!",
  },
  {
    id: "japan",
    name: "Japan",
    country: "",
    region: "Asia",
    x: 88,
    y: 46.2,
    image: japanImage,
    description: "Visiting twice wasn't enough. See you again Japan! (Not now, sometime in the future)",
  },
  {
    id: "seoul",
    name: "Seoul, South Korea",
    country: "",
    region: "Asia",
    x: 83.9,
    y: 46,
    image: seoulImage,
    description: "Just me and my Seoulmates... and my HANBOK! I will be back... and I will buy everything.",
  },
  {
    id: "bali",
    name: "Bali, Indonesia",
    country: "",
    region: "Asia",
    x: 79.7,
    y: 73.4,
    image: baliImage,
    description: "BALI LARP MAX (except we weren't larping... we actually living it. this is my yacht)",
  },
  {
    id: "sf",
    name: "San Francisco, USA",
    country: "",
    region: "United States",
    x: 10.8,
    y: 43,
    image: sfImage,
    description: "Vivian and Norman's Ice Cream is here.",
  },
  {
    id: "vegas",
    name: "Las Vegas, USA",
    country: "",
    region: "United States",
    x: 12.6,
    y: 44,
    image: vegasImage,
    description: "Vegas was fun. Coming back with more money next time.",
  },
];