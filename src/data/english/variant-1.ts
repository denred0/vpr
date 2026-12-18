import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant1: Variant = {
  subject: "angliyskiy",
  number: 1,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e1-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-1.mp3",
        speakers: { Grandma: "woman", Mike: "boy" },
        lines: [
          { who: "Grandma", says: "Mike, it's your birthday on Sunday. Are you going to have a party?", answers: "A" },
          { who: "Mike", says: "Yes, Grandma. I'm going to invite five friends from my class.", answers: "B" },
          { who: "Grandma", says: "Will you have the party at home?" },
          { who: "Mike", says: "No, our flat is too small. We'll go to the café in the park. They make very good pizza there.", answers: "C" },
          { who: "Grandma", says: "That sounds great. What would you like for your birthday?" },
          { who: "Mike", says: "I'd like a new bike. My old bike is too small for me now.", answers: "D" },
          { who: "Grandma", says: "And what about a cake? Do you want a chocolate cake?" },
          { who: "Mike", says: "No, thank you. I don't like chocolate very much. I want a big strawberry cake." },
          { who: "Grandma", says: "OK. I'll make it on Saturday. Who will help me?" },
          { who: "Mike", says: "My sister Polly will help you. She loves cooking.", answers: "E" },
          { who: "Grandma", says: "Wonderful!" },
        ],
      },
      questions: [
        { question: "Whose birthday is it on Sunday?", options: ["Grandma's.", "Polly's.", "Mike's."] },
        { question: "How many friends is Mike going to invite?", options: ["Three.", "Five.", "Ten."] },
        { question: "Where will Mike have the party?", options: ["At home.", "In a café.", "At school."] },
        { question: "What present would Mike like? He would like …", options: ["a new bike.", "a computer game.", "a big cake."] },
        { question: "Who will help Grandma make the cake?", options: ["Mike.", "Mike's mum.", "Mike's sister."] },
      ],
      answer: "32213",
      explanation: "A — 3: бабушка говорит «Mike, it's your birthday on Sunday», значит, день рождения у Майка. B — 2: Майк пригласит пятерых друзей, five friends. C — 2: дома тесно, поэтому праздник будет в кафе в парке, the café in the park. D — 1: Майк хочет новый велосипед, a new bike, а большой торт — угощение, а не подарок. E — 3: бабушке поможет сестра Майка: «My sister Polly will help you».",
    },
    {
      id: "e1-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "Anna and Snowball",
        paragraphs: [
          "Anna lived with her mum, dad and little brother in a flat in a big city. She was eight years old. Anna wanted a dog very much, but her mum said that their flat was too small for a dog.",
          "One winter evening Anna and her dad walked home from the shop. It was very cold and it was snowing. Near the door of their house they saw a little white kitten. It was hungry and it couldn't walk well because its paw hurt. Dad took the kitten home. Anna gave it some warm milk, and her brother found a soft blanket for it.",
          "The next day they took the kitten to the vet. The vet looked at its paw and said that it was nothing serious. “Can we keep the kitten?” Anna asked. Mum smiled and said yes. Anna called the kitten Snowball because it was as white as snow.",
        ],
      },
      questions: [
        { question: "Where did Anna live?", options: ["In a small village.", "In a big city.", "Near the sea."] },
        { question: "Why couldn't Anna have a dog?", options: ["The flat was too small.", "Her brother didn't like dogs.", "Dogs were very expensive."] },
        { question: "Where did Anna and her dad find the kitten?", options: ["In the shop.", "In the park.", "Near their house."] },
        { question: "What did Anna give the kitten?", options: ["A soft blanket.", "Some warm milk.", "Some fish."] },
        { question: "Choose the true sentence.", options: ["The kitten was very ill.", "Anna's brother found the kitten.", "Mum let Anna keep the kitten."] },
      ],
      answer: "21323",
      explanation: "A — 2: Анна жила в квартире в большом городе, in a big city. B — 1: мама сказала, что квартира слишком маленькая для собаки. C — 3: котёнка нашли у двери дома, near the door of their house. D — 2: Анна дала котёнку тёплое молоко, а одеяло нашёл брат. E — 3: мама улыбнулась и разрешила оставить котёнка. Котёнок не был тяжело болен: ветеринар сказал, что ничего серьёзного нет.",
    },
    {
      id: "e1-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "The Volga",
        paragraphs: [
          "Last summer my family A_____ along the Volga by ship. The Volga is the B_____ river in Europe. It is about 3,500 kilometres long. We visited a lot of old towns. In Kazan we saw the Kremlin. It is very beautiful. My little sister forgot C_____ camera on the ship, so I took photos for her.",
          "In the evenings we sang songs and watched the river. There D_____ a lot of birds over the water. Next summer we E_____ Saint Petersburg.",
        ],
      },
      questions: [
        { options: ["travel", "travelled", "travelling"] },
        { options: ["long", "longer", "longest"] },
        { options: ["she", "her", "hers"] },
        { options: ["was", "were", "is"] },
        { options: ["visit", "visited", "are going to visit"] },
      ],
      answer: "23223",
      explanation: "A — 2: «last summer», прошлым летом, поэтому нужно прошедшее время: travelled. B — 3: самая длинная река — the longest. C — 2: «свой фотоаппарат» — her camera. D — 2: птиц много, birds, значит, there were. E — 3: «next summer», следующим летом: это план, поэтому are going to visit.",
    },
    {
      id: "e1-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Alina Petrova",
        paragraphs: [
          "Alina is 10 years old. She is from Russia. She lives in Kazan with her parents and two sisters. Alina has got no brothers. The family has got a parrot. His name is Kesha. Alina is good at Science, and it is her favourite subject. She doesn't like Music lessons. In summer Alina likes swimming in the river, but her favourite season is winter. She loves skiing. Skiing is her favourite sport.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Alina"] },
        { name: "Age", answers: ["ten", "Ten"], why: "В тексте 10, а числа в анкете пишут словами." },
        { name: "Country", answers: ["Russia"], not: ["Russian"], why: "Kazan — это город, а нужна страна. Название страны пишут с большой буквы." },
        { name: "Number of children in the family", answers: ["three", "Three"], why: "Алина и две сестры — детей трое, поэтому three, а не two." },
        { name: "Pet", answers: ["parrot", "Parrot"], why: "Kesha — это кличка, а спрашивают, какой питомец." },
        { name: "Favourite subject", answers: ["Science", "science"], why: "Music Алина как раз не любит." },
        { name: "Favourite season", answers: ["winter", "Winter"], why: "Летом Алина только купается, а любимое время года — зима." },
        { name: "Favourite sport", answers: ["skiing", "Skiing"] },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
