// One fixture for the local prototype. Policy outcomes are explicit, not inferred from room names.
export const rooms = [
  { id: 'standard', title: 'Стандарт • 18 м²', subtitle: 'Базовый, вид во двор', image: 'b273c.png', policy: 'within' },
  { id: 'deluxe', title: 'Делюкс • 28 м²', subtitle: 'Комфорт, вид на город', image: 'b6855.png', policy: 'within' },
  { id: 'deluxe-plus', title: 'Делюкс Плюс • 34 м²', subtitle: 'Улучшенный, вид во двор', image: '8e4c1.png', policy: 'within' },
  { id: 'lux', title: 'Люкс • 56 м²', subtitle: 'Улучшенный, вид на город', image: 'd0505.png', policy: 'exception' },
] as const;
export type RoomId = typeof rooms[number]['id'];
export const getRoom = (id: RoomId) => rooms.find(room => room.id === id)!;
// Illustrative schedules, not live airline inventory. All times are local.
// Arrival includes at least 90 minutes for leaving the airport and reaching the office at 10:30.
export const ticketBundles = [
  {
    label: 'Самый быстрый', icon: '3f9a5.svg', tone: 'fast',
    flights: [
      { airline: 'Аэрофлот', avatar: '2d8f9.png', from: 'SVO', to: 'KZN', date: '15 декабря', departure: '07:30', arrival: '09:10', durationMinutes: 100 },
      { airline: 'Аэрофлот', avatar: '2d8f9.png', from: 'KZN', to: 'SVO', date: '17 декабря', departure: '07:30', arrival: '09:10', durationMinutes: 100 },
    ],
  },
  {
    label: 'Обратно вечером', icon: '7625c.svg', tone: 'evening',
    flights: [
      { airline: 'S7', avatar: '8c5e5.png', from: 'DME', to: 'KZN', date: '15 декабря', departure: '06:55', arrival: '08:35', durationMinutes: 100 },
      { airline: 'S7', avatar: '8c5e5.png', from: 'KZN', to: 'DME', date: '17 декабря', departure: '21:25', arrival: '23:10', durationMinutes: 105 },
    ],
  },
  {
    label: 'Только ручная кладь', icon: 'f7d9e.svg', tone: 'light',
    flights: [
      { airline: 'Победа', avatar: 'aad2c.png', from: 'VKO', to: 'KZN', date: '15 декабря', departure: '07:10', arrival: '09:00', durationMinutes: 110 },
      { airline: 'Победа', avatar: 'aad2c.png', from: 'KZN', to: 'VKO', date: '17 декабря', departure: '19:05', arrival: '20:55', durationMinutes: 110 },
    ],
  },
];
export function flightDuration(minutes: number) {
  return `${Math.floor(minutes / 60)}ч ${minutes % 60}м`;
}
