export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideArticle {
  slug: string;
  title: string;
  shortTitle: string;
  category: 'Adoption' | 'Health & ABC' | 'Legal Rights' | 'First 24 Hours';
  readingMinutes: number;
  reviewedBy: string;
  reviewedDate: string;
  directAnswer: string;
  summary: string;
  steps: string[];
  comparisonRows?: { topic: string; indie: string; pedigree: string }[];
  faqs: GuideFaq[];
}

export const guides: GuideArticle[] = [
  {
    slug: 'how-to-adopt-a-stray-dog-in-india',
    title: 'How to adopt a stray Indie dog in India: step-by-step',
    shortTitle: 'Step-by-step Indie adoption',
    category: 'Adoption',
    readingMinutes: 4,
    reviewedBy: 'Community Editorial Team (Pending Vet Verification)',
    reviewedDate: '12 Dec 2026',
    directAnswer:
      'Adopting a street dog in India takes 3 to 7 days and costs ₹0 in adoption fees. Shortlist a verified Indie through a local NGO or community feeder, complete a quick home-readiness check, sign a welfare pledge, and finish first-week deworming and anti-rabies checks with a vet.',
    summary:
      'Indian Pariah Dogs (Indies) thrive in Indian apartments and climates, need minimal grooming, and carry strong natural immunity. Here is the exact NGO-backed process from shortlisting to bringing your dog home.',
    steps: [
      'Pick a dog whose energy matches your home: calm adults (1 to 4 years) suit working flat residents far better than 2-month puppies.',
      'Share a short video tour of your balcony/window netting and discuss landlord or housing society readiness during the NGO volunteer call.',
      'Ask for the 7-day foster-to-adopt trial if your family has never lived with a dog before.',
      'Carry an ID proof to sign the zero-fee adoption pledge; the NGO stays connected for vaccination and sterilisation follow-up.',
      'Book a routine vet wellness visit within 48 hours and keep a quiet sleeping corner ready for the first three nights.',
    ],
    faqs: [
      {
        question: 'Do NGOs charge money to adopt a stray dog in India?',
        answer:
          'Genuine animal welfare NGOs never sell animals. Most charge ₹0, though some ask only for actual sterilisation or vaccination receipts or an optional tax-exempt donation.',
      },
      {
        question: 'Are Indies good for small Indian flats?',
        answer:
          'Yes. Most adult Indies are medium-sized (15 to 22 kg), short-coated, low-shedding, and settle calmly indoors with two daily 25-minute walks.',
      },
    ],
  },
  {
    slug: 'indian-pariah-dog-indie-care-guide',
    title: 'Indian Pariah Dog (Indie): lifespan, immunity, temperament and apartment care',
    shortTitle: 'Indie health & temperament',
    category: 'Health & ABC',
    readingMinutes: 5,
    reviewedBy: 'Community Editorial Team (Pending Vet Verification)',
    reviewedDate: '16 Dec 2026',
    directAnswer:
      'Indian Pariah Dogs (Indies) typically live 13 to 15+ years, carry strong natural immunity with low risk of inherited disorders, and adapt effortlessly to Indian apartments with two daily walks, routine deworming, and annual core vaccinations.',
    summary:
      'As one of the world’s oldest naturally evolved landraces, the Indian Pariah dog is uniquely suited to India’s climate, food, and family life. Understanding their independent intelligence helps first-time adopters build deep trust fast.',
    steps: [
      'Give two structured 25-minute walks daily plus sniffing time so indoor hours stay calm and restful.',
      'Use short, reward-based training sessions with boiled egg, curd, or kibble instead of repetitive drills.',
      'Brush once a week and towel-dry during monsoon; their short single coat rarely needs salon visits.',
      'Keep annual Rabies and DHPPiL boosters, quarterly deworming, and tick/flea checks up to date.',
    ],
    faqs: [
      {
        question: 'How long do adopted Indian street dogs live?',
        answer:
          'With proper vaccination, balanced nutrition, and indoor care, Indies commonly live 13 to 15+ years and remain active well into senior age.',
      },
      {
        question: 'Why does the ABC programme return sterilised community dogs to their own lane?',
        answer:
          'Under India’s ABC Rules 2023, returning sterilised and vaccinated community dogs prevents the Vacuum Effect where unsterilised dogs move into empty territories.',
      },
    ],
  },
  {
    slug: 'cost-of-adopting-indie-vs-buying-breed-dog',
    title: 'Cost of adopting an Indie vs buying a breed dog in India',
    shortTitle: 'Indie vs breed dog cost',
    category: 'Adoption',
    readingMinutes: 5,
    reviewedBy: 'Community Editorial Team (Pending Behaviourist Review)',
    reviewedDate: '10 Dec 2026',
    directAnswer:
      'Adopting an Indie saves ₹15,000 to ₹85,000 upfront and dramatically cuts recurring vet and grooming expenses. Indies rarely suffer from hereditary hip dysplasia, brachycephalic breathing issues, or heatstroke common in imported breeds during Indian summers.',
    summary:
      'Beyond the ethical reality of backyard breeding mills, comparing five-year upkeep shows why adopting an Indian street dog or cat makes financial and practical sense.',
    steps: [
      'Factor upfront fees: adoption is ₹0, while commercial puppy sales fuel unregulated breeding and often come with falsified vaccine cards.',
      'Compare summer cooling needs: double-coated breeds require AC rooms and regular salon grooming; Indies stay comfortable with fans and weekly brushing.',
      'Check municipal and NGO clinics: many cities offer free or subsidised anti-rabies and ABC sterilisation for adopted Indies.',
    ],
    comparisonRows: [
      {
        topic: 'Upfront acquisition',
        indie: '₹0 adoption (community / NGO)',
        pedigree: '₹15,000 to ₹85,000+',
      },
      {
        topic: 'Monthly grooming',
        indie: '₹0 to ₹300 (short coat, quick towel dry)',
        pedigree: '₹1,500 to ₹4,000 (salon trimming)',
      },
      {
        topic: 'Climate adaptation',
        indie: 'Built for Indian heat and monsoon',
        pedigree: 'High heatstroke & skin allergy risk',
      },
      {
        topic: 'Genetic health',
        indie: 'Broad gene pool, fewer hereditary issues',
        pedigree: 'Prone to hip, joint, or breathing disorders',
      },
    ],
    faqs: [
      {
        question: 'Can I adopt a sterilised and vaccinated adult dog?',
        answer:
          'Yes. Most NGO-fostered adult Indies are already sterilised and vaccinated, saving ₹5,000 to ₹10,000 in initial clinic procedures.',
      },
    ],
  },
  {
    slug: 'housing-society-rules-stray-dogs-india',
    title: 'Housing society rules for adopting and feeding stray dogs in India',
    shortTitle: 'Society rights & rules',
    category: 'Legal Rights',
    readingMinutes: 5,
    reviewedBy: 'AWBI & ABC Rules 2023 Reference (Verify locally)',
    reviewedDate: '08 Dec 2026',
    directAnswer:
      'Under Animal Welfare Board of India (AWBI) guidelines and Indian constitutional duties, Resident Welfare Associations (RWAs) cannot ban residents from adopting pets or arbitrarily relocate sterilised community dogs. Note that local court directives evolve, so verify current orders with an animal-law volunteer.',
    summary:
      'Clear communication keeps both your adopted dog and your neighbours happy. Keep these practical steps and rules handy when moving in with a rescued Indie or caring for community pets.',
    steps: [
      'Register your adopted dog with the local municipal body if required in your city and keep the vaccination booklet updated.',
      'Use a standard 4 to 6 ft leash in lifts and common corridors, and carry poop bags on every walk.',
      'Keep community dogs separated from relocation listings: under ABC Rules 2023, sterilised and vaccinated neighbourhood dogs are returned to their own area.',
      'Propose designated feeding corners away from children play zones and entry gates to resolve society friction peacefully.',
    ],
    faqs: [
      {
        question: 'Can my landlord or RWA force me to give up an adopted Indie?',
        answer:
          'An RWA cannot pass blanket bans against pets, though private landlords set lease terms before signing. Always confirm pet-friendly lease clauses before bringing an animal home.',
      },
    ],
  },
  {
    slug: 'found-abandoned-kitten-puppy-first-24-hours',
    title: 'Found an abandoned kitten or puppy? First 24-hour emergency guide',
    shortTitle: 'First 24 hours rescue guide',
    category: 'First 24 Hours',
    readingMinutes: 4,
    reviewedBy: 'Community Editorial Team (Pending Vet Verification)',
    reviewedDate: '14 Dec 2026',
    directAnswer:
      'First wait 1 to 2 hours at a safe distance to confirm the mother is not simply out foraging. If the baby is cold, injured, or truly orphaned, warm it gradually with a wrapped warm-water bottle before offering any milk—never feed cow milk to kittens or puppies.',
    summary:
      'Well-meaning rescuers often accidentally separate babies from mothers or cause fatal aspiration by feeding cow milk with a dropper. Follow these safe triage steps.',
    steps: [
      'Observe quietly first: mother cats and dogs often move babies one by one or leave to find food.',
      'Warm before feeding: a chilled neonate cannot digest food. Wrap a lukewarm bottle in a soft towel inside a ventilated cardboard box.',
      'Never use cow milk: use species-appropriate Kitten Milk Replacer (KMR) or puppy milk replacer, fed belly-down—never on their back.',
      'Post on the Apna Dost SOS tab with a clear photo, approximate age, and area pin so nearby experienced foster volunteers can step in.',
    ],
    faqs: [
      {
        question: 'Why is cow milk dangerous for stray kittens and puppies?',
        answer:
          'Cow milk lacks essential fats and proteins and contains lactose levels that trigger severe diarrhoea and dehydration in young kittens and pups.',
      },
    ],
  },
];
