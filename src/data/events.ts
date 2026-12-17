export interface AdoptionEvent {
  id: string;
  title: string;
  city: string;
  citySlug: string;
  venue: string;
  dateIso: string;
  displayDate: string;
  timeWindow: string;
  eventType: 'Adoption Camp' | 'Vaccination & ABC Drive' | 'Foster Orientation';
  organizer: string;
  whatsappPhone: string;
  summary: string;
}

export const adoptionEvents: AdoptionEvent[] = [
  {
    id: 'evt-pune-01',
    title: 'Weekend Indie Puppy & Adult Meet-and-Greet',
    city: 'Pune',
    citySlug: 'pune',
    venue: 'Kothrud Community Lawn (Confirm venue with Pune Partner NGO)',
    dateIso: '2026-12-20T10:00:00+05:30',
    displayDate: 'Sun, 20 Dec 2026',
    timeWindow: '10:00 AM to 2:00 PM',
    eventType: 'Adoption Camp',
    organizer: 'Pune Partner NGO Desk',
    whatsappPhone: '',
    summary: 'Meet vaccinated Indie pups and calm adults in person, speak with foster parents, and learn about 7-day home trials.',
  },
  {
    id: 'evt-mumbai-02',
    title: 'Bandra Kitten Adoption & Balcony Safety Clinic',
    city: 'Mumbai',
    citySlug: 'mumbai',
    venue: 'Pali Hill Pocket Garden (Confirm venue with Mumbai Partner NGO)',
    dateIso: '2026-12-26T16:30:00+05:30',
    displayDate: 'Sat, 26 Dec 2026',
    timeWindow: '4:30 PM to 7:30 PM',
    eventType: 'Adoption Camp',
    organizer: 'Mumbai Partner NGO Desk',
    whatsappPhone: '',
    summary: 'Adopt litter-trained road-born kittens and see live demos of inexpensive cat-proofing window mesh for Mumbai flats.',
  },
  {
    id: 'evt-blr-03',
    title: 'Free Anti-Rabies & Deworming Camp for Community Dogs',
    city: 'Bengaluru',
    citySlug: 'bengaluru',
    venue: 'Indiranagar 12th Main Park Gate (Confirm venue with Bengaluru Partner NGO)',
    dateIso: '2026-12-27T08:30:00+05:30',
    displayDate: 'Sun, 27 Dec 2026',
    timeWindow: '8:30 AM to 12:30 PM',
    eventType: 'Vaccination & ABC Drive',
    organizer: 'Bengaluru Partner NGO Desk',
    whatsappPhone: '',
    summary: 'Bring friendly street dogs from your lane with local feeders for free annual anti-rabies shots and ABC slot booking.',
  },
  {
    id: 'evt-del-04',
    title: '20-Minute Foster Parent Orientation (Online + Hauz Khas)',
    city: 'Delhi NCR',
    citySlug: 'delhi-ncr',
    venue: 'Hauz Khas Community Hall (Confirm venue with Delhi NCR Partner NGO)',
    dateIso: '2027-01-03T11:00:00+05:30',
    displayDate: 'Sun, 03 Jan 2027',
    timeWindow: '11:00 AM to 12:30 PM',
    eventType: 'Foster Orientation',
    organizer: 'Delhi NCR Partner NGO Desk',
    whatsappPhone: '',
    summary: 'Learn how hosting a rescued pup or kitten for 14 days saves lives while the NGO covers vet bills and food.',
  },
];
