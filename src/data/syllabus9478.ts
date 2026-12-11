export interface SyllabusChapter {
  number: string;
  title: string;
  section: string;
  sectionRoman: string;
  live: boolean;
  summary: string;
  tags?: string[];
}

export const SYLLABUS_SECTIONS = [
  'All',
  'I Foundations of Physics',
  'II Mechanics',
  'III Waves',
  'IV Thermal Physics',
  'V Electricity & Magnetism',
  'VI Modern Physics',
] as const;

export const SYLLABUS_CHAPTERS: SyllabusChapter[] = [
  {
    number: '01',
    title: 'Quantities & Measurement',
    section: 'I Foundations of Physics',
    sectionRoman: 'I',
    live: false,
    summary: 'Physical quantities, SI base units, uncertainties, scalars and vectors.',
  },
  {
    number: '02',
    title: 'Forces & Moments',
    section: 'I Foundations of Physics',
    sectionRoman: 'I',
    live: true,
    summary:
      'Types of forces, Hooke’s law, moments, couples, centre of gravity, equilibrium and vector triangles.',
    tags: ['8 Question Types', '17 Definitions', '105+ Marks'],
  },
  {
    number: '03',
    title: 'Motion & Forces',
    section: 'I Foundations of Physics',
    sectionRoman: 'I',
    live: false,
    summary: '1-D kinematics, motion graphs, SUVAT equations, and Newton’s laws of motion.',
  },
  {
    number: '04',
    title: 'Energy & Fields',
    section: 'I Foundations of Physics',
    sectionRoman: 'I',
    live: false,
    summary: 'Work, energy, power, unified gravitational & electric fields, work done = -ΔU.',
  },
  {
    number: '05',
    title: 'Projectile Motion',
    section: 'II Mechanics',
    sectionRoman: 'II',
    live: false,
    summary: '2-D projectile motion, independence of axes, and qualitative air resistance.',
  },
  {
    number: '06',
    title: 'Collisions',
    section: 'II Mechanics',
    sectionRoman: 'II',
    live: false,
    summary: 'Linear momentum, impulse, elastic and inelastic collisions.',
  },
  {
    number: '07',
    title: 'Circular Motion',
    section: 'II Mechanics',
    sectionRoman: 'II',
    live: false,
    summary: 'Angular velocity, centripetal acceleration and centripetal force.',
  },
  {
    number: '08',
    title: 'Gravitational Fields',
    section: 'II Mechanics',
    sectionRoman: 'II',
    live: false,
    summary: 'Newton’s law of gravitation, orbits, gravitational potential and escape velocity.',
  },
  {
    number: '09',
    title: 'Oscillations',
    section: 'II Mechanics',
    sectionRoman: 'II',
    live: false,
    summary: 'Simple harmonic motion, energy in SHM, damping and resonance.',
  },
  {
    number: '10',
    title: 'Wave Motion',
    section: 'III Waves',
    sectionRoman: 'III',
    live: false,
    summary: 'Progressive waves, transverse & longitudinal waves, intensity and polarisation.',
  },
  {
    number: '11',
    title: 'Superposition',
    section: 'III Waves',
    sectionRoman: 'III',
    live: false,
    summary: 'Stationary waves, diffraction, two-source interference and diffraction gratings.',
  },
  {
    number: '12',
    title: 'Temperature & Ideal Gases',
    section: 'IV Thermal Physics',
    sectionRoman: 'IV',
    live: false,
    summary: 'Zeroth law, thermal equilibrium, pV = NkT and kinetic theory of gases.',
  },
  {
    number: '13',
    title: 'Thermodynamic Systems',
    section: 'IV Thermal Physics',
    sectionRoman: 'IV',
    live: false,
    summary: 'Internal energy, work done by gas, specific heat/latent heat and the first law.',
  },
  {
    number: '14',
    title: 'Electric Fields & Capacitance',
    section: 'V Electricity & Magnetism',
    sectionRoman: 'V',
    live: false,
    summary: 'Coulomb’s law, electric potential, capacitors, energy storage and combinations.',
  },
  {
    number: '15',
    title: 'Currents',
    section: 'V Electricity & Magnetism',
    sectionRoman: 'V',
    live: false,
    summary: 'Charge carriers, drift velocity, AC values and half-wave rectification.',
  },
  {
    number: '16',
    title: 'Circuits & RC Systems',
    section: 'V Electricity & Magnetism',
    sectionRoman: 'V',
    live: false,
    summary: 'I–V characteristics, potential dividers, Kirchhoff’s laws and RC charging/discharging.',
  },
  {
    number: '17',
    title: 'Electromagnetic Forces',
    section: 'V Electricity & Magnetism',
    sectionRoman: 'V',
    live: false,
    summary: 'Magnetic flux density, forces on currents & moving charges, velocity selector.',
  },
  {
    number: '18',
    title: 'Electromagnetic Induction',
    section: 'V Electricity & Magnetism',
    sectionRoman: 'V',
    live: false,
    summary: 'Magnetic flux, Faraday’s & Lenz’s laws, eddy currents and ideal transformers.',
  },
  {
    number: '19',
    title: 'Quantum Physics',
    section: 'VI Modern Physics',
    sectionRoman: 'VI',
    live: false,
    summary: 'Photoelectric effect, photon momentum, wavefunctions, and 1-D infinite potential well.',
  },
  {
    number: '20',
    title: 'Nuclear Physics',
    section: 'VI Modern Physics',
    sectionRoman: 'VI',
    live: false,
    summary: 'Mass defect, binding energy, nuclear reactions, radioactive decay and antineutrinos.',
  },
];
