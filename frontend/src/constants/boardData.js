export const STARTING_CASH = 1500;
export const START_REWARD = 200;
export const MAX_PLAYERS = 6;
export const MIN_PLAYERS = 2;

export const PLAYER_TOKENS = [
  { id: 'scottiedog', name: 'Scottie Dog', emoji: '🐕', color: '#ef4444', bg: 'bg-red-500', ring: 'ring-red-400' },
  { id: 'car', name: 'Race Car', emoji: '🏎️', color: '#3b82f6', bg: 'bg-blue-500', ring: 'ring-blue-400' },
  { id: 'hat', name: 'Top Hat', emoji: '🎩', color: '#10b981', bg: 'bg-emerald-500', ring: 'ring-emerald-400' },
  { id: 'ship', name: 'Battleship', emoji: '🚢', color: '#f59e0b', bg: 'bg-amber-500', ring: 'ring-amber-400' },
  { id: 'robot', name: 'CMU Robot', emoji: '🤖', color: '#a855f7', bg: 'bg-purple-500', ring: 'ring-purple-400' },
  { id: 'rocket', name: 'Rocket', emoji: '🚀', color: '#ec4899', bg: 'bg-pink-500', ring: 'ring-pink-400' },
];

export const GROUP_COLORS = {
  brown: { bar: 'bg-amber-900', text: 'text-amber-300', border: 'border-amber-800', label: 'Brown' },
  lightblue: { bar: 'bg-sky-400', text: 'text-sky-300', border: 'border-sky-400', label: 'Light Blue' },
  pink: { bar: 'bg-pink-500', text: 'text-pink-300', border: 'border-pink-500', label: 'Pink' },
  orange: { bar: 'bg-orange-500', text: 'text-orange-300', border: 'border-orange-500', label: 'Orange' },
  red: { bar: 'bg-red-600', text: 'text-red-300', border: 'border-red-500', label: 'Red' },
  yellow: { bar: 'bg-yellow-400', text: 'text-yellow-300', border: 'border-yellow-400', label: 'Yellow' },
  green: { bar: 'bg-emerald-600', text: 'text-emerald-300', border: 'border-emerald-500', label: 'Green' },
  darkblue: { bar: 'bg-indigo-700', text: 'text-indigo-300', border: 'border-indigo-500', label: 'Dark Blue' },
  infra: { bar: 'bg-slate-500', text: 'text-slate-300', border: 'border-slate-500', label: 'Campus Infra' },
};

/**
 * 40-tile CMU Monopoly board matching monopoly/core/board.py
 */
export const BOARD_TILES = [
  { id: 0, name: 'Start', type: 'start', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 1, name: 'Warner Hall', type: 'property', price: 60, rent: 10, houseCost: 50, group: 'brown' },
  { id: 2, name: 'Chance', type: 'chance', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 3, name: 'UC', type: 'property', price: 60, rent: 12, houseCost: 50, group: 'brown' },
  { id: 4, name: 'Union Grill', type: 'infra', price: 150, rent: 25, houseCost: 0, group: 'infra' },
  { id: 5, name: 'AB Route', type: 'infra', price: 200, rent: 35, houseCost: 0, group: 'infra' },
  { id: 6, name: 'College of Fine Art', type: 'property', price: 100, rent: 18, houseCost: 50, group: 'lightblue' },
  { id: 7, name: 'Chance', type: 'chance', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 8, name: 'Posner Hall', type: 'property', price: 100, rent: 18, houseCost: 50, group: 'lightblue' },
  { id: 9, name: 'Hunt Library', type: 'property', price: 120, rent: 22, houseCost: 50, group: 'lightblue' },
  { id: 10, name: 'AIV Jail', type: 'jail', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 11, name: 'Doherty Hall', type: 'property', price: 140, rent: 26, houseCost: 100, group: 'pink' },
  { id: 12, name: 'Entropy+', type: 'infra', price: 150, rent: 25, houseCost: 0, group: 'infra' },
  { id: 13, name: 'Gesling Stadium', type: 'property', price: 140, rent: 26, houseCost: 100, group: 'pink' },
  { id: 14, name: 'Margaret Morrison', type: 'property', price: 160, rent: 30, houseCost: 100, group: 'pink' },
  { id: 15, name: 'Escort', type: 'infra', price: 200, rent: 35, houseCost: 0, group: 'infra' },
  { id: 16, name: 'Hamerschlag Hall', type: 'property', price: 180, rent: 34, houseCost: 100, group: 'orange' },
  { id: 17, name: 'Chance', type: 'chance', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 18, name: 'Roberts Hall', type: 'property', price: 180, rent: 34, houseCost: 100, group: 'orange' },
  { id: 19, name: 'Porter Hall', type: 'property', price: 200, rent: 38, houseCost: 100, group: 'orange' },
  { id: 20, name: 'Free Parking', type: 'parking', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 21, name: 'Gates Center', type: 'property', price: 220, rent: 42, houseCost: 150, group: 'red' },
  { id: 22, name: 'Chance', type: 'chance', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 23, name: 'Newell-Simon Hall', type: 'property', price: 220, rent: 42, houseCost: 150, group: 'red' },
  { id: 24, name: 'Wean Hall', type: 'property', price: 240, rent: 46, houseCost: 150, group: 'red' },
  { id: 25, name: 'PTC', type: 'infra', price: 200, rent: 35, houseCost: 0, group: 'infra' },
  { id: 26, name: 'Baker Hall', type: 'property', price: 260, rent: 50, houseCost: 150, group: 'yellow' },
  { id: 27, name: 'The Fence', type: 'property', price: 260, rent: 50, houseCost: 150, group: 'yellow' },
  { id: 28, name: 'iNoodle', type: 'infra', price: 150, rent: 25, houseCost: 0, group: 'infra' },
  { id: 29, name: 'Purnell Center', type: 'property', price: 280, rent: 54, houseCost: 150, group: 'yellow' },
  { id: 30, name: 'Go To AIV Jail', type: 'gotojail', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 31, name: 'Hamburg Hall', type: 'property', price: 300, rent: 58, houseCost: 200, group: 'green' },
  { id: 32, name: 'CIC', type: 'property', price: 300, rent: 58, houseCost: 200, group: 'green' },
  { id: 33, name: 'Chance', type: 'chance', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 34, name: 'Cyert Hall', type: 'property', price: 320, rent: 64, houseCost: 200, group: 'green' },
  { id: 35, name: 'Monorail', type: 'infra', price: 200, rent: 35, houseCost: 0, group: 'infra' },
  { id: 36, name: 'Chance', type: 'chance', price: 0, rent: 0, houseCost: 0, group: null },
  { id: 37, name: 'INI Building', type: 'property', price: 350, rent: 70, houseCost: 200, group: 'darkblue' },
  { id: 38, name: 'Pasta Villaggio', type: 'infra', price: 150, rent: 25, houseCost: 0, group: 'infra' },
  { id: 39, name: 'Mellon Institute', type: 'property', price: 400, rent: 80, houseCost: 200, group: 'darkblue' },
];

export const CHANCE_CARDS = [
  { id: 'scholarship', text: 'Dean’s List Scholarship! Collect $150.', type: 'cash', amount: 150 },
  { id: 'textbooks', text: 'Bought brand new textbooks at the bookstore. Pay $100.', type: 'cash', amount: -100 },
  { id: 'carnival', text: 'Spring Carnival Booth profits! Collect $200.', type: 'cash', amount: 200 },
  { id: 'coffee', text: 'Late-night La Prima espresso run for your study group. Pay $50.', type: 'cash', amount: -50 },
  { id: 'advance_start', text: 'Sprint to Start! Advance to Start and collect $200.', type: 'move', target: 0 },
  { id: 'hackathon', text: 'Won TartanHacks Grand Prize! Collect $250.', type: 'cash', amount: 250 },
  { id: 'parking_ticket', text: 'Campus parking citation. Pay $75.', type: 'cash', amount: -75 },
  { id: 'goto_jail', text: 'Caught sleeping in Hunt Library after hours! Go to AIV Jail.', type: 'jail' },
];
