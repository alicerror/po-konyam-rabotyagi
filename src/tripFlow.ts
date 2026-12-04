export type Housing = 'pending' | 'declined' | 'standard' | 'lux';
export type TripOptions = { tickets: boolean; housing: boolean };

export function startTrip(options: TripOptions) {
  if (!options.housing) return 'ticketsOnly' as const;
  return options.tickets ? 'tickets' as const : 'hotels' as const;
}

export function confirmNoHousing(options: TripOptions) {
  return options.tickets ? 'tickets' as const : 'withoutHotel' as const;
}

export function afterTickets(housing: Housing) {
  return ({ pending: 'trip', declined: 'withoutHotel', standard: 'reviewStandard', lux: 'reviewLux' } as const)[housing];
}

export function resumeTrip(state: { submitted: boolean; tickets: boolean; ticketsConfirmed: boolean; housing: Housing }) {
  if (state.submitted) return 'submittedTrip' as const;
  if (state.tickets && !state.ticketsConfirmed) return 'tickets' as const;
  return afterTickets(state.housing);
}
