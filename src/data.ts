export type Practical = { id: string; grade: 10 | 11; title: string; english: string; subject: 'Biology' | 'Chemistry' | 'Physics'; count: number; target?: string; startIndex?: number; };

export const practicals: Practical[] = [
  {
    "id": "g10-1",
    "grade": 10,
    "title": "ජීවයේ රසායනික පදනම",
    "english": "Chemical basis of life",
    "subject": "Chemistry",
    "count": 4,
    "target": "g10-lab-1"
  },
  {
    "id": "g10-2",
    "grade": 10,
    "title": "සරල රේඛීය චලිතය",
    "english": "Linear motion",
    "subject": "Physics",
    "count": 2,
    "target": "g10-lab-2"
  },
  {
    "id": "g10-3",
    "grade": 10,
    "title": "පදාර්ථයේ ව්‍යුහය",
    "english": "Structure of matter",
    "subject": "Chemistry",
    "count": 2,
    "target": "g10-lab-3"
  },
  {
    "id": "g10-4",
    "grade": 10,
    "title": "චලිතය පිළිබඳ නිව්ටන් නියම",
    "english": "Newton’s laws of motion",
    "subject": "Physics",
    "count": 3,
    "target": "g10-lab-4"
  },
  {
    "id": "g10-5",
    "grade": 10,
    "title": "ඝර්ෂණය",
    "english": "Friction",
    "subject": "Physics",
    "count": 4,
    "target": "g10-lab-5"
  },
  {
    "id": "g10-6",
    "grade": 10,
    "title": "ශාක හා සත්ත්ව සෛලවල ව්‍යුහය හා කෘත්‍ය",
    "english": "Plant and animal cells",
    "subject": "Biology",
    "count": 3,
    "target": "g10-lab-6"
  },
  {
    "id": "g10-7",
    "grade": 10,
    "title": "මූලද්‍රව්‍ය හා සංයෝග ප්‍රමාණනය",
    "english": "Mole concept and quantities",
    "subject": "Chemistry",
    "count": 2,
    "target": "g10-lab-7"
  },
  {
    "id": "g10-8",
    "grade": 10,
    "title": "ජීවීන්ගේ ලාක්ෂණික",
    "english": "Characteristics of living things",
    "subject": "Biology",
    "count": 13,
    "target": "g10-lab-8"
  },
  {
    "id": "g10-9",
    "grade": 10,
    "title": "සම්ප්‍රයුක්ත බලය",
    "english": "Resultant force",
    "subject": "Physics",
    "count": 3,
    "target": "g10-lab-9"
  },
  {
    "id": "g10-10",
    "grade": 10,
    "title": "රසායනික බන්ධන",
    "english": "Chemical bonds",
    "subject": "Chemistry",
    "count": 3,
    "target": "g10-lab-10"
  },
  {
    "id": "g10-11",
    "grade": 10,
    "title": "බලයක භ්‍රමණ ආචරණය",
    "english": "Moment of a force",
    "subject": "Physics",
    "count": 2,
    "target": "g10-lab-11"
  },
  {
    "id": "g10-12",
    "grade": 10,
    "title": "බල සමතුලිතතාව",
    "english": "Equilibrium of forces",
    "subject": "Physics",
    "count": 3,
    "target": "g10-lab-12"
  },
  {
    "id": "g10-13",
    "grade": 10,
    "title": "ජෛව ලෝකය",
    "english": "The living world",
    "subject": "Biology",
    "count": 3,
    "target": "g10-lab-13"
  },
  {
    "id": "g10-14",
    "grade": 10,
    "title": "ජීවයේ අඛණ්ඩතාව",
    "english": "Continuity of life",
    "subject": "Biology",
    "count": 5,
    "target": "g10-lab-14"
  },
  {
    "id": "g10-15",
    "grade": 10,
    "title": "ද්‍රවස්ථිති පීඩනය හා එහි යෙදීම්",
    "english": "Liquid pressure and applications",
    "subject": "Physics",
    "count": 4,
    "target": "g10-lab-15"
  },
  {
    "id": "g10-16",
    "grade": 10,
    "title": "පදාර්ථයේ වෙනස් වීම්",
    "english": "Changes in matter",
    "subject": "Chemistry",
    "count": 3,
    "target": "g10-lab-16"
  },
  {
    "id": "g10-17",
    "grade": 10,
    "title": "ප්‍රතික්‍රියා ශීඝ්‍රතාව",
    "english": "Rate of reaction",
    "subject": "Chemistry",
    "count": 4,
    "target": "g10-lab-17"
  },
  {
    "id": "g11-1",
    "grade": 11,
    "title": "ජීවී පටක",
    "english": "Living tissues",
    "subject": "Biology",
    "count": 4,
    "startIndex": 0
  },
  {
    "id": "g11-2",
    "grade": 11,
    "title": "ප්‍රභාසංශ්ලේෂණය",
    "english": "Photosynthesis",
    "subject": "Biology",
    "count": 6,
    "startIndex": 3
  },
  {
    "id": "g11-3",
    "grade": 11,
    "title": "මිශ්‍රණ වෙන් කිරීම",
    "english": "Separation of mixtures",
    "subject": "Chemistry",
    "count": 7,
    "startIndex": 9
  },
  {
    "id": "g11-4",
    "grade": 11,
    "title": "තරංග",
    "english": "Waves",
    "subject": "Physics",
    "count": 5,
    "startIndex": 16
  },
  {
    "id": "g11-5",
    "grade": 11,
    "title": "ජ්‍යාමිතික ප්‍රකාශ විද්‍යාව",
    "english": "Geometrical optics",
    "subject": "Physics",
    "count": 7,
    "startIndex": 20
  },
  {
    "id": "g11-6",
    "grade": 11,
    "title": "මානව දේහ ක්‍රියාවලි",
    "english": "Human body processes",
    "subject": "Biology",
    "count": 5,
    "startIndex": 27
  }
];
