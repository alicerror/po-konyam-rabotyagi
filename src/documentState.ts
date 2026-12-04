export type DocumentState = {
  ticketsAvailable: boolean; hotelCancelled: boolean; housingSelected: boolean; submitted: boolean;
  ticketsDeclined?: boolean; housingDeclined?: boolean; ticketsSelected?: boolean;
};
export function documentSubtitles(state: DocumentState) {
  return [
    state.ticketsAvailable ? 'Оформлены' : state.ticketsDeclined ? 'Билеты не потребуются' : state.ticketsSelected ? 'Появится после оформления' : 'Билеты не выбраны',
    state.hotelCancelled ? 'Отель отменён' : state.housingSelected ? 'Появится после оформления' : state.housingDeclined ? 'Жилье не потребуется' : 'Проживание не выбрано',
    state.submitted ? 'Готовится' : 'После отправки заявки',
    'Добавьте по приезде',
  ];
}
export function documentActions(state: DocumentState) {
  return [
    state.ticketsAvailable ? 'view' : state.ticketsDeclined ? 'trip' : state.ticketsSelected ? 'none' : 'tickets',
    state.hotelCancelled ? 'trip' : state.housingSelected ? 'none' : state.housingDeclined ? 'trip' : 'hotels',
    'unavailable', 'unavailable',
  ] as const;
}
