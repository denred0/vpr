import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant8: Variant = {
  subject: "angliyskiy",
  number: 8,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e8-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-8.mp3",
        speakers: { Nick: "boy", Ann: "girl" },
        lines: [
          { who: "Nick", says: "Hi, Ann! Who was that girl with you yesterday?" },
          { who: "Ann", says: "That was Liz. She's my new classmate. She lives in the next street.", answers: "A" },
          { who: "Nick", says: "Is she nice?" },
          { who: "Ann", says: "Yes, very. And she has got a parrot. It can say “Hello”!", answers: "B" },
          { who: "Nick", says: "Wow! What are you going to do on Sunday?" },
          { who: "Ann", says: "If it's sunny, Liz and I will ride our bikes in the park.", answers: "C" },
          { who: "Nick", says: "Can I come with you?" },
          { who: "Ann", says: "Sure. But first I have to finish my project about animals. I must give it to the teacher on Monday.", answers: "D" },
          { who: "Nick", says: "I can help you. I know a lot about animals." },
          { who: "Ann", says: "Thanks, Nick! Let's start after lunch.", answers: "E" },
        ],
      },
      questions: [
        { question: "Who is Liz?", options: ["Ann's sister.", "Ann's classmate.", "Ann's cousin."] },
        { question: "What pet has Liz got?", options: ["A dog.", "A cat.", "A parrot."] },
        { question: "What are the girls going to do in the park?", options: ["Ride their bikes.", "Play tennis.", "Feed the ducks."] },
        { question: "What does Ann have to do before Monday?", options: ["Clean her room.", "Finish her project.", "Help her mum."] },
        { question: "When will Ann and Nick start the project?", options: ["In the morning.", "After lunch.", "In the evening."] },
      ],
      answer: "23122",
      explanation: "A — 2: Лиз — новая одноклассница Ани, my new classmate. B — 3: у Лиз есть попугай, a parrot. C — 1: в парке девочки будут кататься на велосипедах, ride our bikes. D — 2: Ане надо закончить проект о животных, finish my project. E — 2: начнут после обеда, after lunch.",
    },
    {
      id: "e8-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "Vera and Patch",
        paragraphs: [
          "Vera is eight years old. On her birthday her aunt gave her a puppy. It was small and black with a white spot on its back. Vera called him Patch.",
          "Patch likes running in the garden and playing with Vera's old slippers. He doesn't like baths. When Vera washes him, he hides in the wardrobe.",
          "Every morning before school Vera takes Patch for a walk. In the evening her dad walks with him. One day Patch ran away in the park. Vera looked for him for an hour. At last she found him near the playground. He was playing with some children!",
          "Now Vera and Patch go to a dog school. Vera wants to become a dog trainer when she grows up.",
        ],
      },
      questions: [
        { question: "Who gave Vera the puppy?", options: ["Her dad.", "Her aunt.", "Her grandma."] },
        { question: "What colour is Patch?", options: ["Brown with white ears.", "White with a black spot.", "Black with a white spot."] },
        { question: "Where does Patch hide?", options: ["In the wardrobe.", "Under the bed.", "In the garden."] },
        { question: "Where did Vera find Patch?", options: ["Near the pond.", "Near the playground.", "Near the school."] },
        { question: "What does Vera want to be?", options: ["A vet.", "A teacher.", "A dog trainer."] },
      ],
      answer: "23123",
      explanation: "A — 2: щенка подарила тётя, her aunt. B — 3: щенок чёрный с белым пятном на спине, black with a white spot. C — 1: когда Вера его моет, Патч прячется в шкафу, in the wardrobe. D — 2: Вера нашла Патча у детской площадки, near the playground. E — 3: Вера хочет стать дрессировщицей собак, a dog trainer.",
    },
    {
      id: "e8-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "Our new flat",
        paragraphs: [
          "Last month my family A_____ to a new flat. It is B_____ than our old flat. Our new flat is on the C_____ floor, and we can see the river from the windows. There D_____ two bedrooms, a living room and a big kitchen.",
          "I share a bedroom with my little sister. She is very funny, and I love E_____ very much.",
        ],
      },
      questions: [
        { options: ["move", "moving", "moved"] },
        { options: ["bigger", "big", "biggest"] },
        { options: ["five", "fiveth", "fifth"] },
        { options: ["is", "are", "am"] },
        { options: ["she", "her", "hers"] },
      ],
      answer: "31322",
      explanation: "A — 3: «last month», в прошлом месяце, поэтому прошедшее время: moved. B — 1: «than our old flat», чем старая квартира, значит, сравнительная степень: bigger. C — 3: этаж называют порядковым числительным: the fifth floor. D — 2: комнат несколько, two bedrooms, поэтому there are. E — 2: «люблю её» — her.",
    },
    {
      id: "e8-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Carlos",
        paragraphs: [
          "Carlos is 9 years old. He is from Spain. He lives in Madrid with his mum, his dad and his twin brothers. The family has got a big aquarium with three goldfish. Carlos loves maps, so his favourite subject is Geography. He likes winter holidays, but his favourite season is summer because he can swim in the sea. Carlos plays football with his brothers, but his favourite sport is basketball.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Carlos"] },
        { name: "Age", answers: ["nine", "Nine"], why: "В тексте 9, а числа в анкете пишут словами." },
        { name: "Country", answers: ["Spain"], not: ["Spanish"], why: "Madrid — это город, а нужна страна." },
        { name: "Number of children in the family", answers: ["three", "Three"], why: "Карлос и два брата-близнеца — детей трое." },
        { name: "Pet", answers: ["goldfish", "Goldfish", "fish", "Fish"], why: "Пишем одно слово, как в тексте: goldfish. Просто fish тоже верно." },
        { name: "Favourite subject", answers: ["Geography", "geography"] },
        { name: "Favourite season", answers: ["summer", "Summer"], not: ["winter", "Winter"], why: "Зимние каникулы Карлос просто любит, а любимое время года — лето." },
        { name: "Favourite sport", answers: ["basketball", "Basketball"], not: ["football", "Football"], why: "В футбол Карлос играет с братьями, а любимый спорт — баскетбол." },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
