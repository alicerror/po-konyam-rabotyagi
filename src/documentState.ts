export function documentSubtitles(state: {ticketsAvailable: boolean; hotelCancelled: boolean; housingSelected: boolean; submitted: boolean}) {
  return [
    state.ticketsAvailable ? 'Оформлены' : 'Билеты не выбраны',
    state.hotelCancelled ? 'Отель отменён' : state.housingSelected ? 'После подтверждения бронирования' : 'Проживание не выбрано',
    state.submitted ? 'Готовится' : 'После отправки заявки',
    'Добавьте по приезде',
  ];
}
