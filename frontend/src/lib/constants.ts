export interface College {
  name: string;
  lat: number;
  lng: number;
}

export interface CityHub {
  name: string;
  colleges: College[];
}

export const CITIES_AND_COLLEGES: CityHub[] = [
  {
    name: 'Delhi',
    colleges: [
      { name: 'Delhi University', lat: 28.6912, lng: 77.2065 },
      { name: 'IIT Delhi', lat: 28.5457, lng: 77.1928 },
      { name: 'JNU', lat: 28.5398, lng: 77.1678 },
    ],
  },
  {
    name: 'Mumbai',
    colleges: [
      { name: 'IIT Bombay', lat: 19.1254, lng: 72.9166 },
      { name: 'St. Xavier\'s College', lat: 18.9438, lng: 72.8315 },
      { name: 'NMIMS', lat: 19.1036, lng: 72.8376 },
    ],
  },
  {
    name: 'Pune',
    colleges: [
      { name: 'COEP Technological University', lat: 18.5293, lng: 73.8565 },
      { name: 'Symbiosis International University', lat: 18.5477, lng: 73.7295 },
      { name: 'Fergusson College', lat: 18.5226, lng: 73.8398 },
    ],
  },
  {
    name: 'Bengaluru',
    colleges: [
      { name: 'IISc Bangalore', lat: 13.0184, lng: 77.5684 },
      { name: 'RV College of Engineering', lat: 12.9237, lng: 77.4987 },
      { name: 'Christ University', lat: 12.9362, lng: 77.6058 },
    ],
  },
  {
    name: 'Chennai',
    colleges: [
      { name: 'IIT Madras', lat: 12.9915, lng: 80.2336 },
      { name: 'Anna University', lat: 13.0131, lng: 80.2364 },
      { name: 'Loyola College', lat: 13.0626, lng: 80.2354 },
    ],
  },
  {
    name: 'Kota',
    colleges: [
      { name: 'Career Point University', lat: 25.0441, lng: 75.8340 },
      { name: 'Rajasthan Technical University', lat: 25.1384, lng: 75.8049 },
    ],
  },
  {
    name: 'Jalandhar',
    colleges: [
      { name: 'LPU', lat: 31.2536, lng: 75.7037 },
    ],
  },
];
