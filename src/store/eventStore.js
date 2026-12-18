import { create } from 'zustand'

export const useEventStore = create((set, get) => ({
  selectedFunction: null,
  guests: 100,
  date: null,
  venue: null,
  decor: null,
  menuItems: [],
  services: [],
  card: null,
  theme: 'traditional',

  setFunction: (fn) => set({ selectedFunction: fn, theme: fn.theme }),
  setGuests: (guests) => set({ guests: Math.max(1, Number(guests) || 1) }),
  setDate: (date) => set({ date }),
  setVenue: (venue) => set({ venue }),
  setDecor: (decor) => set({ decor }),
  setTheme: (theme) => set({ theme }),
  setCard: (card) => set({ card }),

  toggleMenuItem: (item) =>
    set((s) => ({
      menuItems: s.menuItems.some((m) => m.id === item.id)
        ? s.menuItems.filter((m) => m.id !== item.id)
        : [...s.menuItems, item],
    })),

  toggleService: (service) =>
    set((s) => ({
      services: s.services.some((x) => x.id === service.id)
        ? s.services.filter((x) => x.id !== service.id)
        : [...s.services, service],
    })),

  getTotal: () => {
    const { venue, decor, menuItems, services, guests, card } = get()
    const food = menuItems.reduce((sum, m) => sum + m.pricePerPlate, 0) * guests
    const svc = services.reduce((sum, x) => sum + x.price, 0)
    return (venue?.price || 0) + (decor?.price || 0) + food + svc + (card?.price || 0)
  },

  reset: () =>
    set({ selectedFunction: null, guests: 100, date: null, venue: null, decor: null,
          menuItems: [], services: [], card: null, theme: 'traditional' }),
}))