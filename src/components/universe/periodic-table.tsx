'use client'

import React, { useState, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, X, Atom, Thermometer, Zap, Droplets, ArrowRight, ChevronRight } from 'lucide-react'
import { useIsMobile } from '@/hooks/use-mobile'

// ─── Types ───────────────────────────────────────────────────────────────────

type Category =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide'
  | 'unknown'

interface ElementData {
  n: number
  sym: string
  name: string
  mass: number
  cat: Category
  row: number
  col: number
  mp: number | null
  bp: number | null
  density: number | null
  en: number | null
  desc: string
}

// ─── Category Colors ─────────────────────────────────────────────────────────

const CAT_COLORS: Record<Category, string> = {
  'alkali-metal': '#ff6b35',
  'alkaline-earth': '#f59e0b',
  'transition-metal': '#8b5cf6',
  'post-transition': '#10b981',
  'metalloid': '#34d399',
  'nonmetal': '#00d4ff',
  'halogen': '#ec4899',
  'noble-gas': '#a855f7',
  'lanthanide': '#f472b6',
  'actinide': '#ef4444',
  'unknown': '#6b7280',
}

const CAT_LABELS: Record<Category, string> = {
  'alkali-metal': 'Alkali Metal',
  'alkaline-earth': 'Alkaline Earth',
  'transition-metal': 'Transition Metal',
  'post-transition': 'Post-transition',
  'metalloid': 'Metalloid',
  'nonmetal': 'Nonmetal',
  'halogen': 'Halogen',
  'noble-gas': 'Noble Gas',
  'lanthanide': 'Lanthanide',
  'actinide': 'Actinide',
  'unknown': 'Unknown',
}

// ─── All 118 Elements ────────────────────────────────────────────────────────

const ELEMENTS: ElementData[] = [
  { n:1,   sym:'H',  name:'Hydrogen',    mass:1.008,    cat:'nonmetal',         row:1,  col:1,  mp:14,      bp:20,       density:0.00009,   en:2.20, desc:'The lightest and most abundant element in the universe' },
  { n:2,   sym:'He', name:'Helium',      mass:4.003,    cat:'noble-gas',        row:1,  col:18, mp:0.95,    bp:4.22,     density:0.000179,  en:null, desc:'An inert noble gas used in balloons and cryogenics' },
  { n:3,   sym:'Li', name:'Lithium',     mass:6.941,    cat:'alkali-metal',     row:2,  col:1,  mp:454,     bp:1615,     density:0.534,     en:0.98, desc:'The lightest metal, used in rechargeable batteries' },
  { n:4,   sym:'Be', name:'Beryllium',   mass:9.012,    cat:'alkaline-earth',   row:2,  col:2,  mp:1560,    bp:2742,     density:1.85,      en:1.57, desc:'A lightweight metal used in aerospace components' },
  { n:5,   sym:'B',  name:'Boron',       mass:10.81,    cat:'metalloid',        row:2,  col:13, mp:2349,    bp:4200,     density:2.34,      en:2.04, desc:'A metalloid essential for plant growth and borosilicate glass' },
  { n:6,   sym:'C',  name:'Carbon',      mass:12.011,   cat:'nonmetal',         row:2,  col:14, mp:3823,    bp:4098,     density:2.267,     en:2.55, desc:'The basis of all known organic life and chemistry' },
  { n:7,   sym:'N',  name:'Nitrogen',    mass:14.007,   cat:'nonmetal',         row:2,  col:15, mp:63,      bp:77,       density:0.0012506, en:3.04, desc:'Makes up 78% of Earth\'s atmosphere and is essential for life' },
  { n:8,   sym:'O',  name:'Oxygen',      mass:15.999,   cat:'nonmetal',         row:2,  col:16, mp:54,      bp:90,       density:0.001429,  en:3.44, desc:'Essential for respiration and the third most abundant element' },
  { n:9,   sym:'F',  name:'Fluorine',    mass:18.998,   cat:'halogen',          row:2,  col:17, mp:53,      bp:85,       density:0.001696,  en:3.98, desc:'The most electronegative and reactive of all elements' },
  { n:10,  sym:'Ne', name:'Neon',        mass:20.180,   cat:'noble-gas',        row:2,  col:18, mp:25,      bp:27,       density:0.0009,    en:null, desc:'A noble gas known for its use in bright neon signs' },
  { n:11,  sym:'Na', name:'Sodium',      mass:22.990,   cat:'alkali-metal',     row:3,  col:1,  mp:371,     bp:1156,     density:0.971,     en:0.93, desc:'A highly reactive alkali metal essential for nerve function' },
  { n:12,  sym:'Mg', name:'Magnesium',   mass:24.305,   cat:'alkaline-earth',   row:3,  col:2,  mp:923,     bp:1363,     density:1.738,     en:1.31, desc:'A lightweight metal crucial for chlorophyll and alloys' },
  { n:13,  sym:'Al', name:'Aluminium',   mass:26.982,   cat:'post-transition',  row:3,  col:13, mp:933,     bp:2792,     density:2.698,     en:1.61, desc:'The most abundant metal in Earth\'s crust, used widely in industry' },
  { n:14,  sym:'Si', name:'Silicon',     mass:28.086,   cat:'metalloid',        row:3,  col:14, mp:1687,    bp:3538,     density:2.3296,    en:1.90, desc:'The backbone of semiconductor electronics and computing' },
  { n:15,  sym:'P',  name:'Phosphorus',  mass:30.974,   cat:'nonmetal',         row:3,  col:15, mp:317,     bp:554,      density:1.82,      en:2.19, desc:'Essential for DNA, bones, and ATP energy transfer in cells' },
  { n:16,  sym:'S',  name:'Sulfur',      mass:32.065,   cat:'nonmetal',         row:3,  col:16, mp:388,     bp:718,      density:2.067,     en:2.58, desc:'Known since antiquity, vital for proteins and industrial chemistry' },
  { n:17,  sym:'Cl', name:'Chlorine',    mass:35.453,   cat:'halogen',          row:3,  col:17, mp:172,     bp:239,      density:0.0032,    en:3.16, desc:'A disinfectant used in water treatment and PVC production' },
  { n:18,  sym:'Ar', name:'Argon',       mass:39.948,   cat:'noble-gas',        row:3,  col:18, mp:84,      bp:87,       density:0.0018,    en:null, desc:'The third most abundant gas in Earth\'s atmosphere' },
  { n:19,  sym:'K',  name:'Potassium',   mass:39.098,   cat:'alkali-metal',     row:4,  col:1,  mp:337,     bp:1032,     density:0.862,     en:0.82, desc:'Essential for heart function and plant growth as fertilizer' },
  { n:20,  sym:'Ca', name:'Calcium',     mass:40.078,   cat:'alkaline-earth',   row:4,  col:2,  mp:1115,    bp:1757,     density:1.54,      en:1.00, desc:'The fifth most abundant element, vital for bones and teeth' },
  { n:21,  sym:'Sc', name:'Scandium',    mass:44.956,   cat:'transition-metal', row:4,  col:3,  mp:1814,    bp:3109,     density:2.989,     en:1.36, desc:'A rare transition metal used in aerospace alloys' },
  { n:22,  sym:'Ti', name:'Titanium',    mass:47.867,   cat:'transition-metal', row:4,  col:4,  mp:1941,    bp:3560,     density:4.54,      en:1.54, desc:'A strong, lightweight metal used in aerospace and medical implants' },
  { n:23,  sym:'V',  name:'Vanadium',    mass:50.942,   cat:'transition-metal', row:4,  col:5,  mp:2183,    bp:3680,     density:6.11,      en:1.63, desc:'Used to strengthen steel alloys and in vanadium redox batteries' },
  { n:24,  sym:'Cr', name:'Chromium',    mass:51.996,   cat:'transition-metal', row:4,  col:6,  mp:2180,    bp:2944,     density:7.15,      en:1.66, desc:'Gives stainless steel its corrosion resistance and colorful compounds' },
  { n:25,  sym:'Mn', name:'Manganese',   mass:54.938,   cat:'transition-metal', row:4,  col:7,  mp:1519,    bp:2334,     density:7.44,      en:1.55, desc:'Essential for steel production and biological enzyme function' },
  { n:26,  sym:'Fe', name:'Iron',        mass:55.845,   cat:'transition-metal', row:4,  col:8,  mp:1811,    bp:3134,     density:7.874,     en:1.83, desc:'The most used metal on Earth, core component of steel and hemoglobin' },
  { n:27,  sym:'Co', name:'Cobalt',      mass:58.933,   cat:'transition-metal', row:4,  col:9,  mp:1768,    bp:3200,     density:8.86,      en:1.88, desc:'Used in lithium-ion batteries and vitamin B12' },
  { n:28,  sym:'Ni', name:'Nickel',      mass:58.693,   cat:'transition-metal', row:4,  col:10, mp:1728,    bp:3186,     density:8.912,     en:1.91, desc:'Key ingredient in stainless steel and rechargeable batteries' },
  { n:29,  sym:'Cu', name:'Copper',      mass:63.546,   cat:'transition-metal', row:4,  col:11, mp:1358,    bp:2835,     density:8.96,      en:1.90, desc:'One of the first metals used by humans, excellent conductor' },
  { n:30,  sym:'Zn', name:'Zinc',        mass:65.38,    cat:'transition-metal', row:4,  col:12, mp:693,     bp:1180,     density:7.134,     en:1.65, desc:'Essential trace element used for galvanizing steel' },
  { n:31,  sym:'Ga', name:'Gallium',     mass:69.723,   cat:'post-transition',  row:4,  col:13, mp:303,     bp:2477,     density:5.907,     en:1.81, desc:'Melts in your hand, used in semiconductors and LEDs' },
  { n:32,  sym:'Ge', name:'Germanium',   mass:72.630,   cat:'metalloid',        row:4,  col:14, mp:1211,    bp:3106,     density:5.323,     en:2.01, desc:'A semiconductor used in fiber optics and infrared optics' },
  { n:33,  sym:'As', name:'Arsenic',     mass:74.922,   cat:'metalloid',        row:4,  col:15, mp:1090,    bp:887,      density:5.776,     en:2.18, desc:'A notorious poison also used in semiconductors and wood preservatives' },
  { n:34,  sym:'Se', name:'Selenium',    mass:78.971,   cat:'nonmetal',         row:4,  col:16, mp:494,     bp:958,      density:4.809,     en:2.55, desc:'An essential trace element and semiconductor used in solar cells' },
  { n:35,  sym:'Br', name:'Bromine',     mass:79.904,   cat:'halogen',          row:4,  col:17, mp:266,     bp:332,      density:3.122,     en:2.96, desc:'One of only two liquid elements at room temperature' },
  { n:36,  sym:'Kr', name:'Krypton',     mass:83.798,   cat:'noble-gas',        row:4,  col:18, mp:116,     bp:120,      density:0.00375,   en:3.00, desc:'A noble gas used in specialized lighting and photography flash' },
  { n:37,  sym:'Rb', name:'Rubidium',    mass:85.468,   cat:'alkali-metal',     row:5,  col:1,  mp:312,     bp:961,      density:1.532,     en:0.82, desc:'Used in atomic clocks and specialty glass' },
  { n:38,  sym:'Sr', name:'Strontium',   mass:87.62,    cat:'alkaline-earth',   row:5,  col:2,  mp:1050,    bp:1655,     density:2.64,      en:0.95, desc:'Gives fireworks their bright red color' },
  { n:39,  sym:'Y',  name:'Yttrium',     mass:88.906,   cat:'transition-metal', row:5,  col:3,  mp:1799,    bp:3609,     density:4.469,     en:1.22, desc:'Used in LEDs, lasers, and superconductors' },
  { n:40,  sym:'Zr', name:'Zirconium',   mass:91.224,   cat:'transition-metal', row:5,  col:4,  mp:2128,    bp:4682,     density:6.506,     en:1.33, desc:'Used in nuclear reactor cladding and ceramic applications' },
  { n:41,  sym:'Nb', name:'Niobium',     mass:92.906,   cat:'transition-metal', row:5,  col:5,  mp:2750,    bp:5017,     density:8.57,      en:1.60, desc:'Used in superconducting magnets for MRI machines' },
  { n:42,  sym:'Mo', name:'Molybdenum',  mass:95.95,    cat:'transition-metal', row:5,  col:6,  mp:2896,    bp:4912,     density:10.22,     en:2.16, desc:'Essential for steel alloys and biological enzymes' },
  { n:43,  sym:'Tc', name:'Technetium',  mass:98,       cat:'transition-metal', row:5,  col:7,  mp:2430,    bp:4538,     density:11.5,      en:1.90, desc:'The first artificially produced element, used in medical imaging' },
  { n:44,  sym:'Ru', name:'Ruthenium',   mass:101.07,   cat:'transition-metal', row:5,  col:8,  mp:2607,    bp:4423,     density:12.37,     en:2.20, desc:'Used to harden platinum and in electronic components' },
  { n:45,  sym:'Rh', name:'Rhodium',     mass:102.906,  cat:'transition-metal', row:5,  col:9,  mp:2237,    bp:3968,     density:12.41,     en:2.28, desc:'One of the rarest and most valuable precious metals' },
  { n:46,  sym:'Pd', name:'Palladium',   mass:106.42,   cat:'transition-metal', row:5,  col:10, mp:1828,    bp:3236,     density:12.02,     en:2.20, desc:'Critical for catalytic converters and hydrogen purification' },
  { n:47,  sym:'Ag', name:'Silver',      mass:107.868,  cat:'transition-metal', row:5,  col:11, mp:1235,    bp:2435,     density:10.501,    en:1.93, desc:'The best electrical conductor, prized for jewelry and electronics' },
  { n:48,  sym:'Cd', name:'Cadmium',     mass:112.414,  cat:'transition-metal', row:5,  col:12, mp:594,     bp:1040,     density:8.69,      en:1.69, desc:'Used in rechargeable batteries and pigment production' },
  { n:49,  sym:'In', name:'Indium',      mass:114.818,  cat:'post-transition',  row:5,  col:13, mp:430,     bp:2345,     density:7.31,      en:1.78, desc:'Used in touchscreens via indium tin oxide coatings' },
  { n:50,  sym:'Sn', name:'Tin',         mass:118.710,  cat:'post-transition',  row:5,  col:14, mp:505,     bp:2875,     density:7.287,     en:1.96, desc:'Used since the Bronze Age for solder and tin plating' },
  { n:51,  sym:'Sb', name:'Antimony',    mass:121.760,  cat:'metalloid',        row:5,  col:15, mp:904,     bp:1860,     density:6.685,     en:2.05, desc:'Used in flame retardants and semiconductor devices' },
  { n:52,  sym:'Te', name:'Tellurium',   mass:127.60,   cat:'metalloid',        row:5,  col:16, mp:723,     bp:1261,     density:6.232,     en:2.10, desc:'Used in solar panels and thermoelectric devices' },
  { n:53,  sym:'I',  name:'Iodine',      mass:126.904,  cat:'halogen',          row:5,  col:17, mp:387,     bp:457,      density:4.93,      en:2.66, desc:'Essential for thyroid function and used as a disinfectant' },
  { n:54,  sym:'Xe', name:'Xenon',       mass:131.293,  cat:'noble-gas',        row:5,  col:18, mp:161,     bp:165,      density:0.0059,    en:2.60, desc:'Used in ion propulsion for spacecraft and bright flash lamps' },
  { n:55,  sym:'Cs', name:'Cesium',      mass:132.905,  cat:'alkali-metal',     row:6,  col:1,  mp:302,     bp:944,      density:1.873,     en:0.79, desc:'Defines the second in atomic clocks with its vibration frequency' },
  { n:56,  sym:'Ba', name:'Barium',      mass:137.327,  cat:'alkaline-earth',   row:6,  col:2,  mp:1000,    bp:2170,     density:3.594,     en:0.89, desc:'Used in medical X-ray contrast and green fireworks' },
  { n:57,  sym:'La', name:'Lanthanum',   mass:138.905,  cat:'lanthanide',       row:9,  col:4,  mp:1193,    bp:3737,     density:6.145,     en:1.10, desc:'The first lanthanide, used in camera lenses and hybrid car batteries' },
  { n:58,  sym:'Ce', name:'Cerium',      mass:140.116,  cat:'lanthanide',       row:9,  col:5,  mp:1068,    bp:3716,     density:6.77,      en:1.12, desc:'The most abundant rare earth element, used in catalytic converters' },
  { n:59,  sym:'Pr', name:'Praseodymium',mass:140.908,  cat:'lanthanide',       row:9,  col:6,  mp:1208,    bp:3793,     density:6.773,     en:1.13, desc:'Creates a distinctive yellow-green color in glass and glazes' },
  { n:60,  sym:'Nd', name:'Neodymium',   mass:144.242,  cat:'lanthanide',       row:9,  col:7,  mp:1297,    bp:3347,     density:7.007,     en:1.14, desc:'Makes the world\'s strongest permanent magnets' },
  { n:61,  sym:'Pm', name:'Promethium',  mass:145,      cat:'lanthanide',       row:9,  col:8,  mp:1315,    bp:3273,     density:7.26,      en:1.13, desc:'The only radioactive lanthanide, used in nuclear batteries' },
  { n:62,  sym:'Sm', name:'Samarium',    mass:150.36,   cat:'lanthanide',       row:9,  col:9,  mp:1345,    bp:2067,     density:7.52,      en:1.17, desc:'Used in samarium-cobalt magnets and cancer treatment' },
  { n:63,  sym:'Eu', name:'Europium',    mass:151.964,  cat:'lanthanide',       row:9,  col:10, mp:1099,    bp:1802,     density:5.243,     en:1.20, desc:'Creates red phosphors in TV and smartphone screens' },
  { n:64,  sym:'Gd', name:'Gadolinium',  mass:157.25,   cat:'lanthanide',       row:9,  col:11, mp:1585,    bp:3546,     density:7.895,     en:1.20, desc:'Used as MRI contrast agent due to its magnetic properties' },
  { n:65,  sym:'Tb', name:'Terbium',     mass:158.925,  cat:'lanthanide',       row:9,  col:12, mp:1629,    bp:3503,     density:8.229,     en:1.20, desc:'Used in green phosphors and solid-state devices' },
  { n:66,  sym:'Dy', name:'Dysprosium',  mass:162.500,  cat:'lanthanide',       row:9,  col:13, mp:1680,    bp:2840,     density:8.55,      en:1.22, desc:'Essential additive in neodymium magnets for high-temperature use' },
  { n:67,  sym:'Ho', name:'Holmium',     mass:164.930,  cat:'lanthanide',       row:9,  col:14, mp:1734,    bp:2993,     density:8.795,     en:1.23, desc:'Has the highest magnetic moment of any naturally occurring element' },
  { n:68,  sym:'Er', name:'Erbium',      mass:167.259,  cat:'lanthanide',       row:9,  col:15, mp:1802,    bp:3141,     density:9.066,     en:1.24, desc:'Used in fiber optic amplifiers and pink glass coloring' },
  { n:69,  sym:'Tm', name:'Thulium',     mass:168.934,  cat:'lanthanide',       row:9,  col:16, mp:1818,    bp:2223,     density:9.321,     en:1.25, desc:'The rarest naturally occurring lanthanide, used in portable X-rays' },
  { n:70,  sym:'Yb', name:'Ytterbium',   mass:173.045,  cat:'lanthanide',       row:9,  col:17, mp:1097,    bp:1469,     density:6.965,     en:1.10, desc:'Used in atomic clocks and as a doping agent in fiber optics' },
  { n:71,  sym:'Lu', name:'Lutetium',    mass:174.967,  cat:'lanthanide',       row:9,  col:18, mp:1925,    bp:3675,     density:9.84,      en:1.27, desc:'The last lanthanide, used in PET scanners and petroleum refining' },
  { n:72,  sym:'Hf', name:'Hafnium',     mass:178.49,   cat:'transition-metal', row:6,  col:4,  mp:2506,    bp:4876,     density:13.31,     en:1.30, desc:'Used in nuclear reactor control rods and microchip manufacturing' },
  { n:73,  sym:'Ta', name:'Tantalum',    mass:180.948,  cat:'transition-metal', row:6,  col:5,  mp:3290,    bp:5731,     density:16.654,    en:1.50, desc:'Highly corrosion-resistant, used in capacitors and surgical implants' },
  { n:74,  sym:'W',  name:'Tungsten',    mass:183.84,   cat:'transition-metal', row:6,  col:6,  mp:3695,    bp:5828,     density:19.25,     en:2.36, desc:'Has the highest melting point of all elements, used in light bulb filaments' },
  { n:75,  sym:'Re', name:'Rhenium',     mass:186.207,  cat:'transition-metal', row:6,  col:7,  mp:3459,    bp:5869,     density:21.02,     en:1.90, desc:'One of the rarest elements in Earth\'s crust, used in jet engine alloys' },
  { n:76,  sym:'Os', name:'Osmium',      mass:190.23,   cat:'transition-metal', row:6,  col:8,  mp:3306,    bp:5285,     density:22.59,     en:2.20, desc:'The densest naturally occurring element, used in fountain pen tips' },
  { n:77,  sym:'Ir', name:'Iridium',     mass:192.217,  cat:'transition-metal', row:6,  col:9,  mp:2719,    bp:4701,     density:22.56,     en:2.20, desc:'The most corrosion-resistant metal, found in the K-T boundary layer' },
  { n:78,  sym:'Pt', name:'Platinum',    mass:195.084,  cat:'transition-metal', row:6,  col:10, mp:2041,    bp:4098,     density:21.46,     en:2.28, desc:'A precious metal crucial for catalytic converters and fuel cells' },
  { n:79,  sym:'Au', name:'Gold',        mass:196.967,  cat:'transition-metal', row:6,  col:11, mp:1337,    bp:3129,     density:19.282,    en:2.54, desc:'Prized since ancient times for jewelry and as a monetary standard' },
  { n:80,  sym:'Hg', name:'Mercury',     mass:200.592,  cat:'transition-metal', row:6,  col:12, mp:234,     bp:630,      density:13.5336,   en:2.00, desc:'The only metal that is liquid at room temperature' },
  { n:81,  sym:'Tl', name:'Thallium',    mass:204.38,   cat:'post-transition',  row:6,  col:13, mp:577,     bp:1746,     density:11.85,     en:1.62, desc:'A highly toxic metal formerly used in rat poisons' },
  { n:82,  sym:'Pb', name:'Lead',        mass:207.2,    cat:'post-transition',  row:6,  col:14, mp:600,     bp:2022,     density:11.342,    en:1.87, desc:'A dense, soft metal used in batteries and radiation shielding' },
  { n:83,  sym:'Bi', name:'Bismuth',     mass:208.980,  cat:'post-transition',  row:6,  col:15, mp:544,     bp:1837,     density:9.807,     en:2.02, desc:'Has beautiful rainbow-colored oxide crystals, used in medicine' },
  { n:84,  sym:'Po', name:'Polonium',    mass:209,      cat:'post-transition',  row:6,  col:16, mp:527,     bp:1235,     density:9.32,      en:2.00, desc:'Highly radioactive, discovered by Marie Curie and named after Poland' },
  { n:85,  sym:'At', name:'Astatine',    mass:210,      cat:'halogen',          row:6,  col:17, mp:575,     bp:610,      density:7,         en:2.20, desc:'The rarest naturally occurring element on Earth' },
  { n:86,  sym:'Rn', name:'Radon',       mass:222,      cat:'noble-gas',        row:6,  col:18, mp:202,     bp:211,      density:0.0097,    en:null, desc:'A radioactive noble gas and leading cause of lung cancer' },
  { n:87,  sym:'Fr', name:'Francium',    mass:223,      cat:'alkali-metal',     row:7,  col:1,  mp:300,     bp:950,      density:1.87,      en:0.70, desc:'The most unstable of the first 101 elements, extremely rare' },
  { n:88,  sym:'Ra', name:'Radium',      mass:226,      cat:'alkaline-earth',   row:7,  col:2,  mp:973,     bp:2010,     density:5.5,       en:0.90, desc:'Glows faintly blue, discovered by Marie and Pierre Curie' },
  { n:89,  sym:'Ac', name:'Actinium',    mass:227,      cat:'actinide',         row:10, col:4,  mp:1323,    bp:3471,     density:10.07,     en:1.10, desc:'A radioactive element that glows blue in the dark' },
  { n:90,  sym:'Th', name:'Thorium',     mass:232.038,  cat:'actinide',         row:10, col:5,  mp:2115,    bp:5061,     density:11.72,     en:1.30, desc:'A potential nuclear fuel more abundant than uranium' },
  { n:91,  sym:'Pa', name:'Protactinium',mass:231.036,  cat:'actinide',         row:10, col:6,  mp:1841,    bp:4300,     density:15.37,     en:1.50, desc:'One of the rarest and most expensive natural elements' },
  { n:92,  sym:'U',  name:'Uranium',     mass:238.029,  cat:'actinide',         row:10, col:7,  mp:1405,    bp:4404,     density:19.05,     en:1.38, desc:'Used as fuel in nuclear reactors and in nuclear weapons' },
  { n:93,  sym:'Np', name:'Neptunium',   mass:237,      cat:'actinide',         row:10, col:8,  mp:917,     bp:4273,     density:20.45,     en:1.36, desc:'The first transuranium element, named after the planet Neptune' },
  { n:94,  sym:'Pu', name:'Plutonium',   mass:244,      cat:'actinide',         row:10, col:9,  mp:912,     bp:3501,     density:19.84,     en:1.28, desc:'Used in nuclear weapons and as power source for space probes' },
  { n:95,  sym:'Am', name:'Americium',   mass:243,      cat:'actinide',         row:10, col:10, mp:1449,    bp:2880,     density:13.69,     en:1.30, desc:'Used in smoke detectors and named after the Americas' },
  { n:96,  sym:'Cm', name:'Curium',      mass:247,      cat:'actinide',         row:10, col:11, mp:1613,    bp:3383,     density:13.51,     en:1.30, desc:'Named after Marie and Pierre Curie, used in space exploration' },
  { n:97,  sym:'Bk', name:'Berkelium',   mass:247,      cat:'actinide',         row:10, col:12, mp:1259,    bp:2900,     density:14.79,     en:1.30, desc:'Named after Berkeley, California, where it was discovered' },
  { n:98,  sym:'Cf', name:'Californium', mass:251,      cat:'actinide',         row:10, col:13, mp:1173,    bp:1743,     density:15.1,      en:1.30, desc:'Used to start nuclear reactors and detect metal fatigue' },
  { n:99,  sym:'Es', name:'Einsteinium', mass:252,      cat:'actinide',         row:10, col:14, mp:1133,    bp:1269,     density:8.84,      en:1.30, desc:'Named after Albert Einstein, first identified in a hydrogen bomb test' },
  { n:100, sym:'Fm', name:'Fermium',     mass:257,      cat:'actinide',         row:10, col:15, mp:1800,    bp:null,     density:null,      en:1.30, desc:'Named after Enrico Fermi, produced in nuclear explosions' },
  { n:101, sym:'Md', name:'Mendelevium', mass:258,      cat:'actinide',         row:10, col:16, mp:1100,    bp:null,     density:null,      en:1.30, desc:'Named after Dmitri Mendeleev, creator of the periodic table' },
  { n:102, sym:'No', name:'Nobelium',    mass:259,      cat:'actinide',         row:10, col:17, mp:1100,    bp:null,     density:null,      en:1.30, desc:'Named after Alfred Nobel, inventor of dynamite' },
  { n:103, sym:'Lr', name:'Lawrencium',  mass:266,      cat:'actinide',         row:10, col:18, mp:1900,    bp:null,     density:null,      en:1.30, desc:'Named after Ernest Lawrence, inventor of the cyclotron' },
  { n:104, sym:'Rf', name:'Rutherfordium',mass:267,     cat:'transition-metal', row:7,  col:4,  mp:2400,    bp:5800,     density:23.2,      en:null, desc:'Named after Ernest Rutherford, the father of nuclear physics' },
  { n:105, sym:'Db', name:'Dubnium',     mass:268,      cat:'transition-metal', row:7,  col:5,  mp:null,    bp:null,     density:29.3,      en:null, desc:'Named after Dubna, Russia, where it was first synthesized' },
  { n:106, sym:'Sg', name:'Seaborgium',  mass:269,      cat:'transition-metal', row:7,  col:6,  mp:null,    bp:null,     density:35,        en:null, desc:'Named after Glenn Seaborg, pioneer of transuranium elements' },
  { n:107, sym:'Bh', name:'Bohrium',     mass:270,      cat:'transition-metal', row:7,  col:7,  mp:null,    bp:null,     density:37.1,      en:null, desc:'Named after Niels Bohr, pioneer of atomic structure' },
  { n:108, sym:'Hs', name:'Hassium',     mass:269,      cat:'transition-metal', row:7,  col:8,  mp:null,    bp:null,     density:40.7,      en:null, desc:'Named after the German state of Hesse where it was discovered' },
  { n:109, sym:'Mt', name:'Meitnerium',  mass:278,      cat:'unknown',          row:7,  col:9,  mp:null,    bp:null,     density:37.4,      en:null, desc:'Named after Lise Meitner, who contributed to nuclear fission discovery' },
  { n:110, sym:'Ds', name:'Darmstadtium',mass:281,      cat:'unknown',          row:7,  col:10, mp:null,    bp:null,     density:34.8,      en:null, desc:'Named after Darmstadt, Germany, city of its discovery' },
  { n:111, sym:'Rg', name:'Roentgenium', mass:282,      cat:'unknown',          row:7,  col:11, mp:null,    bp:null,     density:28.7,      en:null, desc:'Named after Wilhelm Röntgen, discoverer of X-rays' },
  { n:112, sym:'Cn', name:'Copernicium', mass:285,      cat:'transition-metal', row:7,  col:12, mp:null,    bp:null,     density:23.7,      en:null, desc:'Named after Nicolaus Copernicus, the heliocentric model astronomer' },
  { n:113, sym:'Nh', name:'Nihonium',    mass:286,      cat:'unknown',          row:7,  col:13, mp:null,    bp:null,     density:16,        en:null, desc:'Named after Japan (Nihon), where it was first synthesized' },
  { n:114, sym:'Fl', name:'Flerovium',   mass:289,      cat:'unknown',          row:7,  col:14, mp:null,    bp:null,     density:14,        en:null, desc:'Named after Flerov Laboratory of Nuclear Reactions' },
  { n:115, sym:'Mc', name:'Moscovium',   mass:290,      cat:'unknown',          row:7,  col:15, mp:null,    bp:null,     density:13.5,      en:null, desc:'Named after Moscow Oblast, where it was discovered' },
  { n:116, sym:'Lv', name:'Livermorium', mass:293,      cat:'unknown',          row:7,  col:16, mp:null,    bp:null,     density:12,        en:null, desc:'Named after Lawrence Livermore National Laboratory' },
  { n:117, sym:'Ts', name:'Tennessine',  mass:294,      cat:'unknown',          row:7,  col:17, mp:null,    bp:null,     density:7.2,       en:null, desc:'Named after Tennessee, home state of key research institutions' },
  { n:118, sym:'Og', name:'Oganesson',   mass:294,      cat:'unknown',          row:7,  col:18, mp:null,    bp:null,     density:5.0,       en:null, desc:'Named after Yuri Oganessian, pioneer of superheavy elements' },
]

// ─── Helper Functions ────────────────────────────────────────────────────────

function getElectronShells(z: number): number[] {
  const fillingOrder = [
    { n: 1, max: 2 },  // 1s
    { n: 2, max: 2 },  // 2s
    { n: 2, max: 6 },  // 2p
    { n: 3, max: 2 },  // 3s
    { n: 3, max: 6 },  // 3p
    { n: 4, max: 2 },  // 4s
    { n: 3, max: 10 }, // 3d
    { n: 4, max: 6 },  // 4p
    { n: 5, max: 2 },  // 5s
    { n: 4, max: 10 }, // 4d
    { n: 5, max: 6 },  // 5p
    { n: 6, max: 2 },  // 6s
    { n: 4, max: 14 }, // 4f
    { n: 5, max: 10 }, // 5d
    { n: 6, max: 6 },  // 6p
    { n: 7, max: 2 },  // 7s
    { n: 5, max: 14 }, // 5f
    { n: 6, max: 10 }, // 6d
    { n: 7, max: 6 },  // 7p
  ]

  const shells: number[] = []
  let remaining = z

  for (const sub of fillingOrder) {
    if (remaining <= 0) break
    const fill = Math.min(remaining, sub.max)
    while (shells.length < sub.n) shells.push(0)
    shells[sub.n - 1] += fill
    remaining -= fill
  }

  while (shells.length > 0 && shells[shells.length - 1] === 0) {
    shells.pop()
  }

  return shells
}

function getElectronConfig(z: number): string {
  const subshells = ['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d','5p','6s','4f','5d','6p','7s','5f','6d','7p']
  const maxE = [2,2,6,2,6,2,10,6,2,10,6,2,14,10,6,2,14,10,6]
  const sup = ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹','¹⁰','¹¹','¹²','¹³','¹⁴']

  let remaining = z
  const parts: string[] = []

  for (let i = 0; i < subshells.length; i++) {
    if (remaining <= 0) break
    const fill = Math.min(remaining, maxE[i])
    parts.push(`${subshells[i]}${sup[fill]}`)
    remaining -= fill
  }

  return parts.join(' ')
}

function formatTemp(k: number | null): string {
  if (k === null) return 'Unknown'
  if (k < 0) return 'Unknown'
  return `${k} K (${(k - 273.15).toFixed(0)} °C)`
}

// ─── Electron Shell Diagram ─────────────────────────────────────────────────

function ElectronShellDiagram({ shells, color }: { shells: number[]; color: string }) {
  const maxRadius = 85
  const shellCount = shells.length
  const shellSpacing = shellCount > 0 ? maxRadius / (shellCount + 0.5) : maxRadius

  return (
    <svg viewBox="-100 -100 200 200" className="w-full h-48">
      {/* Background glow */}
      <defs>
        <radialGradient id={`nucleus-${color.replace('#','')}`}>
          <stop offset="0%" stopColor={color} stopOpacity="0.6" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <filter id={`glow-${color.replace('#','')}`}>
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Nucleus glow */}
      <circle cx="0" cy="0" r="18" fill={`url(#nucleus-${color.replace('#','')})`} />

      {/* Nucleus */}
      <circle cx="0" cy="0" r="8" fill={color} opacity="0.9" />
      <text x="0" y="4" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">+</text>

      {/* Shells */}
      {shells.map((electrons, i) => {
        const radius = (i + 1) * shellSpacing + 5
        return (
          <g key={i}>
            {/* Shell orbit */}
            <circle
              cx="0" cy="0" r={radius}
              fill="none" stroke={color} strokeWidth="0.5" opacity="0.25"
              strokeDasharray="2 2"
            />
            {/* Shell label */}
            <text
              x={radius + 3} y={-3}
              fill={color} fontSize="5" opacity="0.5"
            >
              n={i + 1}
            </text>
            {/* Electrons */}
            {Array.from({ length: electrons }).map((_, j) => {
              const angle = (2 * Math.PI * j) / electrons - Math.PI / 2
              const x = radius * Math.cos(angle)
              const y = radius * Math.sin(angle)
              return (
                <circle
                  key={j} cx={x} cy={y} r="2.5"
                  fill={color} opacity="0.9"
                  filter={`url(#glow-${color.replace('#','')})`}
                />
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}

// ─── Element Cell (Desktop Grid) ────────────────────────────────────────────

function ElementCell({
  element,
  isSelected,
  isHighlighted,
  isDimmed,
  onSelect,
  gridRowOverride,
  gridColOverride,
}: {
  element: ElementData
  isSelected: boolean
  isHighlighted: boolean
  isDimmed: boolean
  onSelect: (el: ElementData) => void
  gridRowOverride?: number
  gridColOverride?: number
}) {
  const color = CAT_COLORS[element.cat]

  return (
    <motion.button
      onClick={() => onSelect(element)}
      whileHover={{ scale: 1.15, zIndex: 10 }}
      whileTap={{ scale: 0.95 }}
      className="relative flex flex-col items-center justify-center rounded-md cursor-pointer
                 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      style={{
        gridColumn: gridColOverride ?? element.col,
        gridRow: gridRowOverride ?? element.row,
        background: `linear-gradient(135deg, ${color}18, ${color}08)`,
        border: isSelected
          ? `2px solid ${color}`
          : `1px solid ${color}40`,
        boxShadow: isSelected
          ? `0 0 12px ${color}60, inset 0 0 8px ${color}15`
          : isHighlighted
          ? `0 0 8px ${color}40`
          : 'none',
        opacity: isDimmed ? 0.2 : 1,
        backdropFilter: 'blur(8px)',
        minWidth: 0,
        minHeight: 0,
        padding: '2px',
      }}
      title={`${element.name} (${element.sym})`}
    >
      {/* Atomic number */}
      <span
        className="text-[7px] font-mono leading-none w-full text-left pl-0.5"
        style={{ color: `${color}cc` }}
      >
        {element.n}
      </span>
      {/* Symbol */}
      <span
        className="text-[11px] sm:text-sm font-bold leading-tight"
        style={{ color }}
      >
        {element.sym}
      </span>
      {/* Name */}
      <span
        className="text-[5px] sm:text-[6px] leading-none truncate w-full text-center"
        style={{ color: `${color}aa` }}
      >
        {element.name}
      </span>
    </motion.button>
  )
}

// ─── Element Detail Panel ───────────────────────────────────────────────────

function ElementDetail({
  element,
  onClose,
}: {
  element: ElementData
  onClose: () => void
}) {
  const color = CAT_COLORS[element.cat]
  const shells = getElectronShells(element.n)
  const config = getElectronConfig(element.n)

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className="w-full"
    >
      <Card
        className="border-0 overflow-hidden"
        style={{
          background: `linear-gradient(160deg, rgba(15,15,30,0.95), rgba(10,10,25,0.98))`,
          borderColor: `${color}30`,
          boxShadow: `0 0 30px ${color}15, 0 0 60px ${color}08`,
        }}
      >
        <CardContent className="p-4 sm:p-5 space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-16 h-16 rounded-xl flex items-center justify-center font-bold text-2xl"
                style={{
                  background: `linear-gradient(135deg, ${color}25, ${color}10)`,
                  border: `2px solid ${color}50`,
                  color,
                  boxShadow: `0 0 20px ${color}20`,
                }}
              >
                {element.sym}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{element.name}</h3>
                <p className="text-xs text-white/50">
                  Atomic Number: {element.n} &middot; Mass: {element.mass}
                </p>
                <Badge
                  className="mt-1 text-[10px] px-2 py-0"
                  style={{
                    background: `${color}25`,
                    color,
                    border: `1px solid ${color}40`,
                  }}
                >
                  {CAT_LABELS[element.cat]}
                </Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-7 w-7 text-white/40 hover:text-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Electron Configuration */}
          <div
            className="rounded-lg p-3"
            style={{ background: `${color}08`, border: `1px solid ${color}15` }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Atom className="h-3.5 w-3.5" style={{ color }} />
              <span className="text-xs font-medium text-white/70">Electron Configuration</span>
            </div>
            <p className="text-sm font-mono" style={{ color }}>
              {config}
            </p>
          </div>

          {/* Electron Shell Diagram */}
          <div
            className="rounded-lg p-2 flex items-center justify-center"
            style={{ background: `${color}05`, border: `1px solid ${color}10` }}
          >
            <ElectronShellDiagram shells={shells} color={color} />
          </div>

          {/* Properties Grid */}
          <div className="grid grid-cols-2 gap-2">
            <PropertyTile
              icon={<Thermometer className="h-3 w-3" />}
              label="Melting Point"
              value={formatTemp(element.mp)}
              color={color}
            />
            <PropertyTile
              icon={<Zap className="h-3 w-3" />}
              label="Electronegativity"
              value={element.en !== null ? element.en.toFixed(2) : 'Unknown'}
              color={color}
            />
            <PropertyTile
              icon={<Thermometer className="h-3 w-3" />}
              label="Boiling Point"
              value={formatTemp(element.bp)}
              color={color}
            />
            <PropertyTile
              icon={<Droplets className="h-3 w-3" />}
              label="Density"
              value={element.density !== null ? `${element.density} g/cm³` : 'Unknown'}
              color={color}
            />
          </div>

          {/* Description */}
          <div
            className="rounded-lg p-3"
            style={{ background: `${color}08`, border: `1px solid ${color}12` }}
          >
            <p className="text-xs text-white/60 leading-relaxed">{element.desc}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function PropertyTile({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  color: string
}) {
  return (
    <div
      className="rounded-lg p-2.5"
      style={{ background: `${color}08`, border: `1px solid ${color}12` }}
    >
      <div className="flex items-center gap-1 mb-0.5">
        <span style={{ color: `${color}aa` }}>{icon}</span>
        <span className="text-[10px] text-white/40">{label}</span>
      </div>
      <p className="text-xs font-medium text-white/80 truncate" title={value}>
        {value}
      </p>
    </div>
  )
}

// ─── Category Legend ─────────────────────────────────────────────────────────

function CategoryLegend({
  activeCategory,
  onCategoryClick,
}: {
  activeCategory: Category | null
  onCategoryClick: (cat: Category | null) => void
}) {
  const categories = Object.keys(CAT_COLORS) as Category[]

  return (
    <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
      {categories.map((cat) => {
        const color = CAT_COLORS[cat]
        const isActive = activeCategory === cat
        return (
          <button
            key={cat}
            onClick={() => onCategoryClick(isActive ? null : cat)}
            className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] sm:text-xs
                       transition-all duration-200 cursor-pointer"
            style={{
              background: isActive ? `${color}25` : `${color}10`,
              border: `1px solid ${isActive ? color : `${color}30`}`,
              color: isActive ? color : `${color}cc`,
              boxShadow: isActive ? `0 0 8px ${color}30` : 'none',
            }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: color }}
            />
            <span>{CAT_LABELS[cat]}</span>
          </button>
        )
      })}
    </div>
  )
}

// ─── Mobile List View ────────────────────────────────────────────────────────

function MobileListView({
  elements,
  onSelect,
}: {
  elements: ElementData[]
  onSelect: (el: ElementData) => void
}) {
  return (
    <ScrollArea className="h-[60vh]">
      <div className="space-y-1 pr-2">
        {elements.map((el) => {
          const color = CAT_COLORS[el.cat]
          return (
            <motion.button
              key={el.n}
              onClick={() => onSelect(el)}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center gap-3 p-2.5 rounded-lg text-left
                         transition-colors cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${color}10, ${color}05)`,
                border: `1px solid ${color}20`,
              }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-base shrink-0"
                style={{
                  background: `${color}20`,
                  color,
                  border: `1px solid ${color}40`,
                }}
              >
                {el.sym}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white">{el.name}</span>
                  <Badge
                    className="text-[8px] px-1.5 py-0"
                    style={{
                      background: `${color}20`,
                      color,
                      border: `1px solid ${color}30`,
                    }}
                  >
                    {CAT_LABELS[el.cat]}
                  </Badge>
                </div>
                <span className="text-[10px] text-white/40">
                  #{el.n} · {el.mass} u
                </span>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0" style={{ color: `${color}60` }} />
            </motion.button>
          )
        })}
      </div>
    </ScrollArea>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────

export function PeriodicTable() {
  const isMobile = useIsMobile()
  const [selected, setSelected] = useState<ElementData | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)

  const filteredElements = useMemo(() => {
    let result = ELEMENTS

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        (el) =>
          el.name.toLowerCase().includes(q) ||
          el.sym.toLowerCase().includes(q) ||
          String(el.n).includes(q)
      )
    }

    if (activeCategory) {
      result = result.filter((el) => el.cat === activeCategory)
    }

    return result
  }, [searchQuery, activeCategory])

  const filteredNumbers = useMemo(
    () => new Set(filteredElements.map((el) => el.n)),
    [filteredElements]
  )

  const handleSelect = useCallback((el: ElementData) => {
    setSelected((prev) => (prev?.n === el.n ? null : el))
  }, [])

  const handleCloseDetail = useCallback(() => {
    setSelected(null)
  }, [])

  // Main table elements (rows 1-7)
  const mainTableElements = useMemo(
    () => ELEMENTS.filter((el) => el.row >= 1 && el.row <= 7),
    []
  )

  // Lanthanide/Actinide elements
  const lanthanideElements = useMemo(
    () => ELEMENTS.filter((el) => el.row === 9),
    []
  )
  const actinideElements = useMemo(
    () => ELEMENTS.filter((el) => el.row === 10),
    []
  )

  return (
    <section id="periodic-table" className="py-16 sm:py-24 px-4">
      <div className="max-w-[1400px] mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-10"
        >
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3"
            style={{
              background: 'linear-gradient(135deg, #00d4ff, #8b5cf6, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Periodic Table Explorer
          </h2>
          <p className="text-sm sm:text-base text-white/50 max-w-xl mx-auto">
            Explore all 118 elements with interactive details
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-md mx-auto mb-6"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <Input
              placeholder="Search elements by name, symbol, or number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-white/30
                         focus:border-cyan-500/50 focus:ring-cyan-500/20"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-white/40 hover:text-white"
                onClick={() => setSearchQuery('')}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </motion.div>

        {/* Category Legend / Filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-6"
        >
          <CategoryLegend
            activeCategory={activeCategory}
            onCategoryClick={setActiveCategory}
          />
        </motion.div>

        {/* Content Area: Table + Detail Panel */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Periodic Table / Mobile List */}
          <div className="flex-1 min-w-0">
            {isMobile ? (
              <MobileListView elements={filteredElements} onSelect={handleSelect} />
            ) : (
              <div className="overflow-x-auto">
                {/* Main Table */}
                <div
                  className="grid gap-[3px]"
                  style={{
                    gridTemplateColumns: 'repeat(18, minmax(44px, 1fr))',
                    gridTemplateRows: 'repeat(7, minmax(48px, auto))',
                  }}
                >
                  {/* Lanthanide indicator at (6,3) */}
                  <div
                    className="flex items-center justify-center rounded-md text-[7px] font-mono cursor-default"
                    style={{
                      gridColumn: 3,
                      gridRow: 6,
                      background: `${CAT_COLORS.lanthanide}12`,
                      border: `1px dashed ${CAT_COLORS.lanthanide}30`,
                      color: `${CAT_COLORS.lanthanide}88`,
                    }}
                  >
                    57-71
                    <ArrowRight className="h-2.5 w-2.5 ml-0.5" />
                  </div>
                  {/* Actinide indicator at (7,3) */}
                  <div
                    className="flex items-center justify-center rounded-md text-[7px] font-mono cursor-default"
                    style={{
                      gridColumn: 3,
                      gridRow: 7,
                      background: `${CAT_COLORS.actinide}12`,
                      border: `1px dashed ${CAT_COLORS.actinide}30`,
                      color: `${CAT_COLORS.actinide}88`,
                    }}
                  >
                    89-103
                    <ArrowRight className="h-2.5 w-2.5 ml-0.5" />
                  </div>

                  {/* Main table elements */}
                  {mainTableElements.map((el) => (
                    <ElementCell
                      key={el.n}
                      element={el}
                      isSelected={selected?.n === el.n}
                      isHighlighted={activeCategory ? el.cat === activeCategory : false}
                      isDimmed={
                        (searchQuery && !filteredNumbers.has(el.n)) ||
                        (activeCategory && el.cat !== activeCategory)
                      }
                      onSelect={handleSelect}
                    />
                  ))}
                </div>

                {/* Gap */}
                <div className="h-3" />

                {/* Lanthanide/Actinide Rows */}
                <div
                  className="grid gap-[3px]"
                  style={{
                    gridTemplateColumns: 'repeat(3, minmax(44px, 1fr)) repeat(15, minmax(44px, 1fr))',
                  }}
                >
                  {/* Lanthanide label */}
                  <div
                    className="flex items-center justify-end pr-2"
                    style={{ gridColumn: '1 / 4', gridRow: 1 }}
                  >
                    <span
                      className="text-[9px] font-medium whitespace-nowrap"
                      style={{ color: `${CAT_COLORS.lanthanide}aa` }}
                    >
                      Lanthanides
                    </span>
                  </div>
                  {lanthanideElements.map((el) => (
                    <ElementCell
                      key={el.n}
                      element={el}
                      isSelected={selected?.n === el.n}
                      isHighlighted={activeCategory ? el.cat === activeCategory : false}
                      isDimmed={
                        (searchQuery && !filteredNumbers.has(el.n)) ||
                        (activeCategory && el.cat !== activeCategory)
                      }
                      onSelect={handleSelect}
                      gridRowOverride={1}
                    />
                  ))}

                  {/* Actinide label */}
                  <div
                    className="flex items-center justify-end pr-2"
                    style={{ gridColumn: '1 / 4', gridRow: 2 }}
                  >
                    <span
                      className="text-[9px] font-medium whitespace-nowrap"
                      style={{ color: `${CAT_COLORS.actinide}aa` }}
                    >
                      Actinides
                    </span>
                  </div>
                  {actinideElements.map((el) => (
                    <ElementCell
                      key={el.n}
                      element={el}
                      isSelected={selected?.n === el.n}
                      isHighlighted={activeCategory ? el.cat === activeCategory : false}
                      isDimmed={
                        (searchQuery && !filteredNumbers.has(el.n)) ||
                        (activeCategory && el.cat !== activeCategory)
                      }
                      onSelect={handleSelect}
                      gridRowOverride={2}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Detail Panel */}
          <AnimatePresence>
            {selected && (
              <div className="lg:w-80 xl:w-96 shrink-0">
                <ElementDetail element={selected} onClose={handleCloseDetail} />
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
