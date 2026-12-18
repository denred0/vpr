import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant6: Variant = {
  subject: "angliyskiy",
  number: 6,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e6-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-6.mp3",
        speakers: { Dad: "man", Lily: "girl" },
        lines: [
          { who: "Dad", says: "Lily, tomorrow is your first day at the new school. Are you ready?" },
          { who: "Lily", says: "Yes, Dad. I've got new books, pens and a new school bag." },
          { who: "Dad", says: "What colour is your new bag?" },
          { who: "Lily", says: "It's green. I wanted a red one, but the shop didn't have red bags.", answers: "A" },
          { who: "Dad", says: "What lessons have you got tomorrow?" },
          { who: "Lily", says: "Maths, Russian, Music and English. I like English best.", answers: "B" },
          { who: "Dad", says: "What do you hope to do at the English lesson?" },
          { who: "Lily", says: "I hope we will sing English songs.", answers: "C" },
          { who: "Dad", says: "Mum will take you to school by car. And after school?" },
          { who: "Lily", says: "I'll walk home with Masha. She lives in our street.", answers: "D" },
          { who: "Dad", says: "Good. And what do you want to do after the lessons?" },
          { who: "Lily", says: "I want to go to the drawing club.", answers: "E" },
        ],
      },
      questions: [
        { question: "What colour is Lily's new school bag?", options: ["Red.", "Green.", "Blue."] },
        { question: "What is Lily's favourite lesson?", options: ["Music.", "Maths.", "English."] },
        { question: "What does Lily hope to do at the English lesson?", options: ["Sing songs.", "Read books.", "Play games."] },
        { question: "Who will Lily walk home with?", options: ["Mum.", "Masha.", "Dad."] },
        { question: "What does Lily want to do after the lessons?", options: ["Go to the drawing club.", "Play in the park.", "Go swimming."] },
      ],
      answer: "23121",
      explanation: "A — 2: портфель зелёный, green. Красный Лили хотела, но его не было в магазине. B — 3: больше всего Лили любит английский, I like English best. C — 1: Лили надеется, что на уроке будут петь песни, sing English songs. D — 2: домой Лили пойдёт с Машей. Мама только отвезёт её в школу утром. E — 1: после уроков Лили хочет в кружок рисования, the drawing club.",
    },
    {
      id: "e6-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "The concert",
        paragraphs: [
          "Nick is nine. After his usual school he goes to a music school. He plays the piano. Nick practises every day for an hour, but he doesn't like it very much. He wants to play football with his friends.",
          "Last month his teacher said, “There will be a concert in May. You will play at it.” Nick was scared. He didn't want to play in front of a lot of people.",
          "On the day of the concert Nick put on a white shirt and a black jacket. His mum, dad and grandma came to listen. When Nick started playing, he forgot about the people. He played very well, and everybody clapped. After the concert his grandma gave him a big box of chocolates. Now Nick likes practising the piano.",
        ],
      },
      questions: [
        { question: "What does Nick play?", options: ["The guitar.", "The violin.", "The piano."] },
        { question: "What does Nick want to do instead of practising?", options: ["Watch TV.", "Play football.", "Read books."] },
        { question: "When was the concert?", options: ["In May.", "In April.", "In March."] },
        { question: "What did Nick wear at the concert?", options: ["A red jumper.", "A white shirt.", "A blue T-shirt."] },
        { question: "Choose the true sentence.", options: ["Nick's grandma didn't come to the concert.", "Nick played badly.", "Nick likes practising now."] },
      ],
      answer: "32123",
      explanation: "A — 3: Ник играет на пианино, the piano. B — 2: вместо занятий Ник хочет играть в футбол с друзьями. C — 1: концерт был в мае, in May. D — 2: Ник надел белую рубашку и чёрный пиджак, a white shirt. E — 3: теперь Нику нравится заниматься. Бабушка на концерт пришла, а сыграл Ник очень хорошо.",
    },
    {
      id: "e6-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "My birthday",
        paragraphs: [
          "My birthday is on the A_____ of March. Next March I B_____ ten. Last year my parents gave me a bike. It was the C_____ present ever!",
          "My friends always come to D_____ party. We usually E_____ games, sing songs and eat a big cake.",
        ],
      },
      questions: [
        { options: ["three", "third", "threeth"] },
        { options: ["am", "was", "will be"] },
        { options: ["good", "better", "best"] },
        { options: ["I", "me", "my"] },
        { options: ["play", "plays", "playing"] },
      ],
      answer: "23331",
      explanation: "A — 2: в датах нужно порядковое числительное: третье марта — the third of March. B — 3: «next March», в следующем марте, поэтому будущее время: will be. C — 3: перед пропуском the и «ever», самый лучший: the best. D — 3: «на мой праздник» — my party. E — 1: we и «usually», обычно, поэтому play без окончания.",
    },
    {
      id: "e6-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Lucy Green",
        paragraphs: [
          "Lucy is 11 years old. She lives in Sydney, a big city in Australia. Lucy has got one sister and one brother. The family has got a horse! Its name is Star. Lucy likes PE, but her favourite subject is Music. She plays the guitar. Lucy doesn't like hot summer days. Her favourite season is spring. When Lucy grows up, she wants to be a teacher, like her mum.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Lucy"] },
        { name: "Age", answers: ["eleven", "Eleven"], why: "В тексте 11, а числа в анкете пишут словами." },
        { name: "Country", answers: ["Australia"], not: ["Australian"], why: "Sydney — это город, а нужна страна." },
        { name: "Number of children in the family", answers: ["three", "Three"], why: "Люси, её сестра и брат — детей трое." },
        { name: "Pet", answers: ["horse", "Horse"], why: "Star — это кличка, а спрашивают, какой питомец." },
        { name: "Favourite subject", answers: ["Music", "music"], why: "Физкультура, PE, Люси просто нравится, а любимый предмет — музыка." },
        { name: "Favourite season", answers: ["spring", "Spring"], not: ["summer", "Summer"], why: "Жаркое лето Люси не любит, а любимое время года — весна." },
        { name: "Dream job", answers: ["teacher", "Teacher"], why: "Люси хочет стать учительницей, как мама." },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
