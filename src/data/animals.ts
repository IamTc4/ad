export type Species = 'dog' | 'cat';
export type ListingType = 'adoption_ready' | 'needs_rescue' | 'community';
export type AnimalStatus = 'approved' | 'in_foster' | 'reserved' | 'adopted' | 'pending';
export type AnimalSize = 'small' | 'medium' | 'large';
export type AnimalSex = 'male' | 'female';

export interface HingePrompt {
  id: string;
  question: string;
  questionHi: string;
  answer: string;
  answerHi: string;
}

export interface AnimalGalleryPhoto {
  url: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
}

export interface AnimalRecord {
  id: string;
  slug: string;
  name: string;
  species: Species;
  listingType: ListingType;
  status: AnimalStatus;
  sex: AnimalSex;
  ageMonths: number;
  ageLabel: string;
  ageLabelHi: string;
  size: AnimalSize;
  coat: string;
  city: string;
  citySlug: string;
  cityHi: string;
  area: string;
  areaSlug: string;
  state: string;
  latPublic: number;
  lngPublic: number;
  vaccinated: boolean;
  sterilised: boolean;
  houseTrained: boolean;
  goodWithKids: boolean;
  goodWithPets: boolean;
  fosterTrialOk: boolean;
  roadBorn?: boolean;
  litterCount?: number;
  standoutTag?: string;
  bondedWithName?: string;
  ngoName: string;
  whatsappPhone: string;
  image: string;
  imageAlt: string;
  gallery?: AnimalGalleryPhoto[];
  videoUrl?: string;
  story: string;
  storyHi: string;
  prompts: HingePrompt[];
  createdAt: string;
  adoptedNote?: string;
}

export interface CityMeta {
  slug: string;
  name: string;
  nameHi: string;
  state: string;
  lat: number;
  lng: number;
  partnerNgo: string;
  vetTip: string;
}

export const cities: CityMeta[] = [
  {
    slug: 'pune',
    name: 'Pune',
    nameHi: 'पुणे',
    state: 'Maharashtra',
    lat: 18.5204,
    lng: 73.8567,
    partnerNgo: 'Pune Partner NGO Desk',
    vetTip: 'PMC and partner clinics offer low-cost ABC sterilisation and annual anti-rabies drives across Kothrud, Baner, and Koregaon Park.',
  },
  {
    slug: 'mumbai',
    name: 'Mumbai',
    nameHi: 'मुंबई',
    state: 'Maharashtra',
    lat: 19.076,
    lng: 72.8777,
    partnerNgo: 'Mumbai Partner NGO Desk',
    vetTip: 'For high-rise apartments, NGO volunteers check balcony safety netting before kitten or puppy handovers.',
  },
  {
    slug: 'bengaluru',
    name: 'Bengaluru',
    nameHi: 'बेंगलुरु',
    state: 'Karnataka',
    lat: 12.9716,
    lng: 77.5946,
    partnerNgo: 'Bengaluru Partner NGO Desk',
    vetTip: 'BBMP-recognised shelters and local clinics run weekend adoption camps in Cubbon Park and Indiranagar.',
  },
  {
    slug: 'delhi-ncr',
    name: 'Delhi NCR',
    nameHi: 'दिल्ली एनसीआर',
    state: 'Delhi',
    lat: 28.6139,
    lng: 77.209,
    partnerNgo: 'Delhi NCR Partner NGO Desk',
    vetTip: 'Prepare breathable cotton coats for winter mornings and ensure terrace/balcony shade during peak May-June heat.',
  },
  {
    slug: 'hyderabad',
    name: 'Hyderabad',
    nameHi: 'हैदराबाद',
    state: 'Telangana',
    lat: 17.385,
    lng: 78.4867,
    partnerNgo: 'Hyderabad Partner NGO Desk',
    vetTip: 'GHMC veterinary centres and local rescues assist with microchipping and first-year vaccination schedules.',
  },
];

export const seedAnimals: AnimalRecord[] = [
  {
    id: 'anm-bruno-01',
    slug: 'bruno-kothrud-pune-8f3a',
    name: 'Bruno',
    species: 'dog',
    listingType: 'adoption_ready',
    status: 'approved',
    sex: 'male',
    ageMonths: 18,
    ageLabel: '1.5 yrs',
    ageLabelHi: '1.5 साल',
    size: 'medium',
    coat: 'Fawn Indie',
    city: 'Pune',
    citySlug: 'pune',
    cityHi: 'पुणे',
    area: 'Kothrud',
    areaSlug: 'kothrud',
    state: 'Maharashtra',
    latPublic: 18.5074,
    lngPublic: 73.8077,
    vaccinated: true,
    sterilised: true,
    houseTrained: true,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: true,
    standoutTag: 'Calm apartment buddy',
    ngoName: 'Pune Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/bruno.jpg',
    imageAlt: 'Fawn Indian Pariah dog Bruno sitting calmly on a sunlit veranda in Kothrud, Pune',
    gallery: [
      {
        url: '/images/animals/bruno.jpg',
        alt: 'Fawn Indian Pariah dog Bruno sitting calmly on a sunlit veranda in Kothrud, Pune',
        caption: 'Bruno waiting calmly on the foster veranda in Kothrud, Pune',
        width: 720,
        height: 960,
      },
      {
        url: '/images/animals/pebble.jpg',
        alt: 'Indian Indie dog enjoying afternoon outdoor park walk in India',
        caption: 'Friendly outdoor temperament during daily park walks',
        width: 720,
        height: 960,
      },
      {
        url: '/images/animals/sheru.jpg',
        alt: 'Calm Indian Pariah dog resting peacefully beside potted plants at home',
        caption: 'Settles quietly indoors beside work-from-home desks',
        width: 720,
        height: 960,
      },
    ],
    story:
      'Bruno grew up near a quiet lane in Kothrud where local feeders vaccinated and sterilised him through the ABC drive. After recovering from a minor paw sprain in foster care, he proved to be an unusually gentle, leash-polite flat companion who naps through afternoon work calls and wakes up only for evening walks.',
    storyHi:
      'ब्रूनो कोथरूड की एक शांत गली में पला-बढ़ा और स्थानीय फ़ीडर्स ने उसका टीकाकरण व नसबंदी करवाई। फ़ॉस्टर होम में वह घर के नियमों को बहुत जल्दी सीख गया और फ्लैट में रहने के लिए बेहद शांत साथी है।',
    prompts: [
      {
        id: 'ideal_sunday',
        question: 'My ideal Sunday is',
        questionHi: 'मेरा पसंदीदा रविवार',
        answer: 'A 7 am walk around Saras Baug followed by sleeping beside your desk chair while you read.',
        answerHi: 'सुबह की शांतिपूर्ण सैर और फिर आपके पैरों के पास दिन भर आराम करना।',
      },
      {
        id: 'favourite_treat',
        question: 'My favourite Indian treat',
        questionHi: 'मेरा पसंदीदा नाश्ता',
        answer: 'Plain curd rice with a boiled egg on weekends. I sit patiently without jumping.',
        answerHi: 'सादा दही-चावल और उबला अंडा, और मैं बिना कूदे शांति से इंतज़ार करता हूँ।',
      },
    ],
    createdAt: '2026-12-14T10:30:00Z',
  },
  {
    id: 'anm-momo-02',
    slug: 'momo-bandra-west-mumbai-4c2d',
    name: 'Momo',
    species: 'dog',
    listingType: 'adoption_ready',
    status: 'in_foster',
    sex: 'female',
    ageMonths: 5,
    ageLabel: '5 months',
    ageLabelHi: '5 महीने',
    size: 'medium',
    coat: 'Brown & white Indie',
    city: 'Mumbai',
    citySlug: 'mumbai',
    cityHi: 'मुंबई',
    area: 'Bandra West',
    areaSlug: 'bandra-west',
    state: 'Maharashtra',
    latPublic: 19.0596,
    lngPublic: 72.8295,
    vaccinated: true,
    sterilised: false,
    houseTrained: true,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: true,
    standoutTag: 'Great for first-timers',
    ngoName: 'Mumbai Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/momo.jpg',
    imageAlt: 'Five-month-old brown and white spotted Indian Indie puppy Momo sitting on a woven cotton rug in Bandra West, Mumbai',
    gallery: [
      {
        url: '/images/animals/momo.jpg',
        alt: 'Five-month-old brown and white spotted Indian Indie puppy Momo sitting on a woven cotton rug in Bandra West, Mumbai',
        caption: 'Momo on her cotton rug inside her Bandra West foster flat',
        width: 720,
        height: 960,
      },
      {
        url: '/images/animals/bruno.jpg',
        alt: 'Indian Indie foster companion soaking up morning sun on a veranda',
        caption: 'Socialised with calm adult Indies during foster care',
        width: 720,
        height: 960,
      },
    ],
    story:
      'Rescued from a monsoon puddle outside Pali Hill, Momo has spent six weeks in a Bandra foster home learning pee-pad habits, crate comfort, and polite play. She has completed her primary puppy vaccinations and is ready for a loving home that will schedule her sterilisation at 7 months.',
    storyHi:
      'पाली हिल के पास बारिश से बचाई गई मोमो छह हफ़्तों से फ़ॉस्टर होम में है। उसे घर के अंदर साफ़-सफ़ाई की आदत है और पहली वैक्सीन लग चुकी है।',
    prompts: [
      {
        id: 'apartment_superpower',
        question: 'My apartment superpower',
        questionHi: 'फ्लैट में मेरी खासियत',
        answer: 'I already understand pee mats and rarely bark at delivery doorbells.',
        answerHi: 'मुझे पॉटी मैट की आदत है और घंटी बजने पर भी मैं ज़्यादा नहीं भौंकती।',
      },
      {
        id: 'fall_for_me',
        question: 'You will fall for me when',
        questionHi: 'आप मुझ पर फिदा हो जाएँगे जब',
        answer: 'I tilt both ears whenever you open the fridge or say walk.',
        answerHi: 'जब भी आप सैर का नाम लेंगे और मैं अपने दोनों कान झुकाकर देखूँगी।',
      },
    ],
    createdAt: '2026-12-15T09:15:00Z',
  },
  {
    id: 'anm-kali-03',
    slug: 'kali-indiranagar-bengaluru-9a1b',
    name: 'Kali',
    species: 'cat',
    listingType: 'adoption_ready',
    status: 'approved',
    sex: 'female',
    ageMonths: 14,
    ageLabel: '1.2 yrs',
    ageLabelHi: '1.2 साल',
    size: 'small',
    coat: 'Tuxedo Indian shorthair',
    city: 'Bengaluru',
    citySlug: 'bengaluru',
    cityHi: 'बेंगलुरु',
    area: 'Indiranagar',
    areaSlug: 'indiranagar',
    state: 'Karnataka',
    latPublic: 12.9784,
    lngPublic: 77.6408,
    vaccinated: true,
    sterilised: true,
    houseTrained: true,
    goodWithKids: false,
    goodWithPets: true,
    fosterTrialOk: true,
    standoutTag: 'Litter-trained flat cat',
    ngoName: 'Bengaluru Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/kali.jpg',
    imageAlt: 'Black and white tuxedo Indian domestic shorthair cat Kali resting on a sunny windowsill in Indiranagar, Bengaluru',
    gallery: [
      {
        url: '/images/animals/kali.jpg',
        alt: 'Black and white tuxedo Indian domestic shorthair cat Kali resting on a sunny windowsill in Indiranagar, Bengaluru',
        caption: 'Kali bird-watching from a sunlit windowsill in Indiranagar',
        width: 720,
        height: 960,
      },
      {
        url: '/images/animals/chai.jpg',
        alt: 'Indian domestic cat lounging comfortably on a woven cane chair',
        caption: 'Loves quiet sunny corners and netted balcony afternoons',
        width: 720,
        height: 960,
      },
    ],
    story:
      'Kali wandered into a quiet Indiranagar studio during a thunderstorm and decided humans are pretty decent company. Fully spayed, vaccinated, and litter-trained, she prefers calm homes with cat-proofed balconies or netted windows where she can bird-watch from sunlit ledges.',
    storyHi:
      'काली बारिश के दौरान इंदिरानगर के एक स्टूडियो में आई थी। वह पूरी तरह से लिटर-ट्रेन्ड, वैक्सीनेटेड और स्टरलाइज़्ड है और शांत घरों के लिए आदर्श है।',
    prompts: [
      {
        id: 'looking_for',
        question: 'Looking for a human who',
        questionHi: 'मुझे ऐसा इंसान चाहिए जो',
        answer: 'Keeps window mesh secure so I can watch mynas safely from the windowsill.',
        answerHi: 'खिड़की पर मच्छरदानी/जाली रखे ताकि मैं सुरक्षित बैठकर चिड़िया देख सकूँ।',
      },
      {
        id: 'secret_habit',
        question: 'My harmless quirk',
        questionHi: 'मेरी प्यारी आदत',
        answer: 'I supervise your morning filter coffee from the kitchen counter without touching a drop.',
        answerHi: 'मैं सुबह की कॉफ़ी बनते समय चुपचाप पास बैठकर देखती हूँ।',
      },
    ],
    createdAt: '2026-12-13T14:20:00Z',
  },
  {
    id: 'anm-chai-04',
    slug: 'chai-hauz-khas-delhi-ncr-7e5f',
    name: 'Chai',
    species: 'cat',
    listingType: 'adoption_ready',
    status: 'approved',
    sex: 'male',
    ageMonths: 4,
    ageLabel: '4 months',
    ageLabelHi: '4 महीने',
    size: 'small',
    coat: 'Ginger tabby',
    city: 'Delhi NCR',
    citySlug: 'delhi-ncr',
    cityHi: 'दिल्ली एनसीआर',
    area: 'Hauz Khas',
    areaSlug: 'hauz-khas',
    state: 'Delhi',
    latPublic: 28.5494,
    lngPublic: 77.2001,
    vaccinated: true,
    sterilised: false,
    houseTrained: true,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: false,
    bondedWithName: 'Biscuit (optional sibling)',
    standoutTag: 'Bonded pair option',
    ngoName: 'Delhi NCR Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/chai.jpg',
    imageAlt: 'Ginger tabby Indian kitten Chai curled on a cane chair in Hauz Khas, Delhi',
    gallery: [
      {
        url: '/images/animals/chai.jpg',
        alt: 'Ginger tabby Indian kitten Chai curled on a cane chair in Hauz Khas, Delhi',
        caption: 'Chai curled up after morning playtime in Hauz Khas',
        width: 720,
        height: 960,
      },
      {
        url: '/images/animals/kali.jpg',
        alt: 'Indian shorthair cat resting calmly near indoor potted plants',
        caption: 'Gentle with other cats and comfortable in indoor apartments',
        width: 720,
        height: 960,
      },
    ],
    story:
      'Chai was bottle-raised by local rescue volunteers after his litter was found behind a bakery in Hauz Khas. He purrs the instant someone picks him up, uses his litter box reliably, and loves chasing crumpled paper balls across tiled floors.',
    storyHi:
      'हौज़ खास में एक बेकरी के पीछे मिले चाय को वॉलंटियर्स ने बड़े प्यार से पाला है। गोद में उठाते ही वह खर्राटे लेने लगता है और लिटर बॉक्स का उपयोग जानता है।',
    prompts: [
      {
        id: 'ideal_sunday',
        question: 'My ideal Sunday is',
        questionHi: 'मेरा पसंदीदा रविवार',
        answer: 'Chasing a crinkly foil ball for ten minutes and sleeping in a sunlit cane chair.',
        answerHi: 'दस मिनट तक कागज़ की गेंद से खेलना और धूप में बेंत की कुर्सी पर सोना।',
      },
      {
        id: 'apartment_superpower',
        question: 'My apartment superpower',
        questionHi: 'फ्लैट में मेरी खासियत',
        answer: 'Zero furniture scratching when there is one cardboard scratcher in the living room.',
        answerHi: 'कार्डबोर्ड स्क्रैचर होने पर मैं सोफ़े को बिल्कुल नुकसान नहीं पहुँचाता।',
      },
    ],
    createdAt: '2026-12-15T11:00:00Z',
  },
  {
    id: 'anm-sheru-05',
    slug: 'sheru-shivajinagar-pune-2b9c',
    name: 'Sheru',
    species: 'dog',
    listingType: 'adoption_ready',
    status: 'approved',
    sex: 'male',
    ageMonths: 84,
    ageLabel: '7 yrs (Senior)',
    ageLabelHi: '7 साल (सीनियर)',
    size: 'medium',
    coat: 'Tan senior Indie',
    city: 'Pune',
    citySlug: 'pune',
    cityHi: 'पुणे',
    area: 'Shivajinagar',
    areaSlug: 'shivajinagar',
    state: 'Maharashtra',
    latPublic: 18.5308,
    lngPublic: 73.8475,
    vaccinated: true,
    sterilised: true,
    houseTrained: true,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: true,
    standoutTag: 'Senior gentle soul',
    ngoName: 'Pune Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/sheru.jpg',
    imageAlt: 'Senior tan Indian Pariah dog Sheru resting peacefully beside a clay tulsi planter in Shivajinagar, Pune',
    story:
      'Sheru looked after a quiet bungalow lane in Shivajinagar for years until the lane was dug up for redevelopment. At 7, he wants nothing more than two gentle 15-minute strolls a day, a soft mattress, and quiet companionship—ideal for seniors or work-from-home households.',
    storyHi:
      'शेरू सात साल का शांत और समझदार इंडी है। उसे बस दिन में दो हल्की सैर, एक नरम बिस्तर और आपके साथ की ज़रूरत है।',
    prompts: [
      {
        id: 'looking_for',
        question: 'Looking for a human who',
        questionHi: 'मुझे ऐसा इंसान चाहिए जो',
        answer: 'Appreciates calm company, slow evening walks, and zero puppy chewing chaos.',
        answerHi: 'जिसे शांत साथी पसंद हो और जो पपी की शरारतों के बिना प्यार देना चाहे।',
      },
      {
        id: 'favourite_treat',
        question: 'My favourite Indian treat',
        questionHi: 'मेरा पसंदीदा नाश्ता',
        answer: 'Warm pumpkin and chicken broth mashed with rice.',
        answerHi: 'कद्दू और हल्के चावल की गर्म खिचड़ी।',
      },
    ],
    createdAt: '2026-12-12T16:45:00Z',
  },
  {
    id: 'anm-pebble-06',
    slug: 'pebble-jubilee-hills-hyderabad-5d1a',
    name: 'Pebble',
    species: 'dog',
    listingType: 'adoption_ready',
    status: 'approved',
    sex: 'female',
    ageMonths: 11,
    ageLabel: '11 months',
    ageLabelHi: '11 महीने',
    size: 'medium',
    coat: 'Brindle & white Indie',
    city: 'Hyderabad',
    citySlug: 'hyderabad',
    cityHi: 'हैदराबाद',
    area: 'Jubilee Hills',
    areaSlug: 'jubilee-hills',
    state: 'Telangana',
    latPublic: 17.4326,
    lngPublic: 78.4071,
    vaccinated: true,
    sterilised: true,
    houseTrained: true,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: true,
    standoutTag: 'Runner & park buddy',
    ngoName: 'Hyderabad Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/pebble.jpg',
    imageAlt: 'Young brindle and white Indian Indie dog Pebble wearing a red-orange cotton collar in a Hyderabad park',
    story:
      'Pebble is an athletic, affectionate young Indie who loves morning jogs around KBR Park perimeter trails. She knows sit, stay, and recall, gets along warmly with other dogs, and is fully sterilised and vaccinated.',
    storyHi:
      'पेबल 11 महीने की फुर्तीली और मिलनसार इंडी है जिसे सुबह पार्क की सैर बेहद पसंद है। वह पूरी तरह से प्रशिक्षित, स्टरलाइज़्ड और वैक्सीनेटेड है।',
    prompts: [
      {
        id: 'ideal_sunday',
        question: 'My ideal Sunday is',
        questionHi: 'मेरा पसंदीदा रविवार',
        answer: 'A brisk 4 km morning trail walk followed by chilled watermelon cubes at home.',
        answerHi: 'सुबह की लंबी सैर और घर आकर ठंडा तरबूज़ खाना।',
      },
      {
        id: 'fall_for_me',
        question: 'You will fall for me when',
        questionHi: 'आप मुझ पर फिदा हो जाएँगे जब',
        answer: 'I run straight into a polite sit the second you hold out a harness.',
        answerHi: 'जब भी आप पट्टा उठाएँगी और मैं तुरंत आराम से बैठ जाऊँगी।',
      },
    ],
    createdAt: '2026-12-14T18:10:00Z',
  },
  {
    id: 'anm-rescue-07',
    slug: 'tara-pup-andheri-west-mumbai-sos',
    name: 'Tara (Urgent Foster)',
    species: 'dog',
    listingType: 'needs_rescue',
    status: 'approved',
    sex: 'female',
    ageMonths: 3,
    ageLabel: '3 months',
    ageLabelHi: '3 महीने',
    size: 'small',
    coat: 'Fawn pup',
    city: 'Mumbai',
    citySlug: 'mumbai',
    cityHi: 'मुंबई',
    area: 'Andheri West',
    areaSlug: 'andheri-west',
    state: 'Maharashtra',
    latPublic: 19.1364,
    lngPublic: 72.8296,
    vaccinated: false,
    sterilised: false,
    houseTrained: false,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: true,
    roadBorn: true,
    litterCount: 4,
    ngoName: 'Mumbai Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/momo.jpg',
    imageAlt: 'Three-month-old rescued Indie puppy needing urgent temporary foster in Andheri West, Mumbai',
    story:
      'Born behind a roadside stall in Andheri West with three siblings. Alert, weaned onto puppy food, and needs a safe temporary foster or direct home while vaccination starts.',
    storyHi:
      'अंधेरी वेस्ट में सड़क किनारे जन्मी यह 3 महीने की बच्ची सुरक्षित है और 2 हफ़्ते के फ़ॉस्टर या स्थायी घर की तलाश में है।',
    prompts: [
      {
        id: 'looking_for',
        question: 'Immediate help needed',
        questionHi: 'तुरंत मदद की ज़रूरत',
        answer: '2-week indoor foster corner in Andheri or Bandra; NGO covers vet and food costs.',
        answerHi: 'अंधेरी या बांद्रा में 2 हफ़्ते के लिए सुरक्षित फ़ॉस्टर; दवा और खाने का खर्च NGO उठाएगा।',
      },
    ],
    createdAt: '2026-12-16T08:00:00Z',
  },
  {
    id: 'anm-ladoo-09',
    slug: 'ladoo-roadborn-puppies-katraj-pune-3a8d',
    name: 'Ladoo (Roadside Litter)',
    species: 'dog',
    listingType: 'adoption_ready',
    status: 'approved',
    sex: 'male',
    ageMonths: 2,
    ageLabel: '2 months',
    ageLabelHi: '2 महीने',
    size: 'small',
    coat: 'Golden-fawn Indie pup',
    city: 'Pune',
    citySlug: 'pune',
    cityHi: 'पुणे',
    area: 'Katraj',
    areaSlug: 'katraj',
    state: 'Maharashtra',
    latPublic: 18.4575,
    lngPublic: 73.8677,
    vaccinated: true,
    sterilised: false,
    houseTrained: false,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: true,
    roadBorn: true,
    litterCount: 3,
    standoutTag: 'Road-born litter',
    ngoName: 'Pune Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/momo.jpg',
    imageAlt: 'Two-month-old roadside born Indie puppy Ladoo ready for adoption in Katraj, Pune',
    story:
      'Born to a community mother near Katraj bypass; mother is now scheduled for ABC sterilisation while Ladoo and two littermates have received first deworming and puppy shots in safe foster care.',
    storyHi:
      'कात्रज बाईपास के पास जन्मा 2 महीने का लड्डू पहली डीवॉर्मिंग और टीके के साथ सुरक्षित फ़ॉस्टर में है। माँ की नसबंदी भी तय की गई है।',
    prompts: [
      {
        id: 'ideal_sunday',
        question: 'My ideal Sunday is',
        questionHi: 'मेरा पसंदीदा रविवार',
        answer: 'Play-biting a soft cotton rope for 15 minutes and sleeping in a laundry basket.',
        answerHi: 'सूती रस्सी से खेलना और मुलायम टोकरी में सोना।',
      },
    ],
    createdAt: '2026-12-16T06:30:00Z',
  },
  {
    id: 'anm-mirchi-10',
    slug: 'mirchi-roadborn-kitten-dadar-mumbai-6f2b',
    name: 'Mirchi',
    species: 'cat',
    listingType: 'adoption_ready',
    status: 'approved',
    sex: 'female',
    ageMonths: 2,
    ageLabel: '2 months',
    ageLabelHi: '2 महीने',
    size: 'small',
    coat: 'Ginger street kitten',
    city: 'Mumbai',
    citySlug: 'mumbai',
    cityHi: 'मुंबई',
    area: 'Dadar',
    areaSlug: 'dadar',
    state: 'Maharashtra',
    latPublic: 19.0178,
    lngPublic: 72.8478,
    vaccinated: true,
    sterilised: false,
    houseTrained: true,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: true,
    roadBorn: true,
    litterCount: 2,
    standoutTag: 'Road-born kitten',
    ngoName: 'Mumbai Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/chai.jpg',
    imageAlt: 'Two-month-old roadside ginger kitten Mirchi rescued in Dadar, Mumbai',
    story:
      'Found huddled under a parked scooter near Dadar market during evening traffic. Now eating wet kitten food, litter-trained, and ready for a netted Mumbai flat.',
    storyHi:
      'दादर मार्केट के पास पार्क स्कूटर के नीचे मिली 2 महीने की मिर्ची अब लिटर-ट्रेन्ड है और सुरक्षित घर की तलाश में है।',
    prompts: [
      {
        id: 'apartment_superpower',
        question: 'My apartment superpower',
        questionHi: 'फ्लैट में मेरी खासियत',
        answer: 'Using my litter tray from day two and purring louder than a ceiling fan.',
        answerHi: 'दूसरे ही दिन से लिटर ट्रे इस्तेमाल करना और ज़ोर से खर्राटे लेना।',
      },
    ],
    createdAt: '2026-12-16T07:15:00Z',
  },
  {
    id: 'anm-adopted-08',
    slug: 'noor-koramangala-bengaluru-adopted',
    name: 'Noor',
    species: 'cat',
    listingType: 'adoption_ready',
    status: 'adopted',
    sex: 'female',
    ageMonths: 9,
    ageLabel: '9 months',
    ageLabelHi: '9 महीने',
    size: 'small',
    coat: 'Tuxedo cat',
    city: 'Bengaluru',
    citySlug: 'bengaluru',
    cityHi: 'बेंगलुरु',
    area: 'Koramangala',
    areaSlug: 'koramangala',
    state: 'Karnataka',
    latPublic: 12.9352,
    lngPublic: 77.6245,
    vaccinated: true,
    sterilised: true,
    houseTrained: true,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: false,
    ngoName: 'Bengaluru Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/kali.jpg',
    imageAlt: 'Adopted Indian shorthair cat Noor lounging happily in her forever Bengaluru home',
    story:
      'Noor found her forever family in Koramangala after 18 days on Apna Dost. Her page stays live to celebrate her journey and help similar cats get discovered.',
    storyHi:
      'नूर को कोरमंगला में अपना स्थायी परिवार मिल गया है। उसका पेज अन्य बिल्लियों की मदद के लिए लाइव रखा गया है।',
    adoptedNote: 'Adopted in Koramangala! Now rules two sunny bookshelves.',
    prompts: [
      {
        id: 'ideal_sunday',
        question: 'Life after adoption',
        questionHi: 'गोद लेने के बाद जीवन',
        answer: 'Sunbathing next to netted balcony plants and welcoming evening guests.',
        answerHi: 'जालीदार बालकनी में धूप सेंकना और घर में सबका स्वागत करना।',
      },
    ],
    createdAt: '2026-11-28T12:00:00Z',
  },
  {
    id: 'anm-adopted-09',
    slug: 'simba-kalyani-nagar-pune-adopted',
    name: 'Simba',
    species: 'dog',
    listingType: 'adoption_ready',
    status: 'adopted',
    sex: 'male',
    ageMonths: 24,
    ageLabel: '2 yrs',
    ageLabelHi: '2 साल',
    size: 'medium',
    coat: 'Golden Indie',
    city: 'Pune',
    citySlug: 'pune',
    cityHi: 'पुणे',
    area: 'Kalyani Nagar',
    areaSlug: 'kalyani-nagar',
    state: 'Maharashtra',
    latPublic: 18.5463,
    lngPublic: 73.9033,
    vaccinated: true,
    sterilised: true,
    houseTrained: true,
    goodWithKids: true,
    goodWithPets: true,
    fosterTrialOk: true,
    ngoName: 'Pune Partner NGO Desk',
    whatsappPhone: '',
    image: '/images/animals/bruno.jpg',
    imageAlt: 'Adopted golden Indian Pariah dog Simba thriving in Kalyani Nagar, Pune',
    gallery: [
      {
        url: '/images/animals/bruno.jpg',
        alt: 'Adopted golden Indian Pariah dog Simba resting calmly on his home veranda in Pune',
        caption: 'Simba settled in after a 7-day foster trial in Kalyani Nagar',
        width: 720,
        height: 960,
      },
    ],
    story:
      'Simba started with a 7-day foster-to-adopt trial for a first-time family in Kalyani Nagar. By day three he had chosen his spot by the balcony door and stayed permanently.',
    storyHi:
      'कल्याणी नगर के एक परिवार ने 7-दिन के फ़ॉस्टर ट्रायल से शुरुआत की और तीसरे ही दिन सिम्बा परिवार का हिस्सा बन गया।',
    adoptedNote: 'Started as a 7-day foster trial; now runs morning 5 km walks with his adopter.',
    prompts: [
      {
        id: 'ideal_sunday',
        question: 'Life after adoption',
        questionHi: 'गोद लेने के बाद जीवन',
        answer: 'Greeting neighbours politely in the lift and sleeping through afternoon meetings.',
        answerHi: 'लिफ्ट में पड़ोसियों का शांत स्वागत करना और दोपहर की मीटिंग्स में आराम से सोना।',
      },
    ],
    createdAt: '2026-11-18T09:00:00Z',
  },
];

export function formatAge(months: number, lang: 'en' | 'hi' = 'en'): string {
  if (months < 12) {
    return lang === 'hi' ? `${months} महीने` : `${months} months`;
  }
  const years = (months / 12).toFixed(months % 12 === 0 ? 0 : 1);
  return lang === 'hi' ? `${years} साल` : `${years} yrs`;
}
