import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant7: Variant = {
  subject: "angliyskiy",
  number: 7,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e7-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-7.mp3",
        speakers: { Kate: "girl", Dad: "man" },
        lines: [
          { who: "Kate", says: "Dad, can I go to the cinema with Sveta today?" },
          { who: "Dad", says: "What film do you want to see?" },
          { who: "Kate", says: "A cartoon about a little dragon. It starts at three o'clock.", answers: "A" },
          { who: "Dad", says: "OK. How are you going to get there?" },
          { who: "Kate", says: "Sveta's mum will take us by car.", answers: "B" },
          { who: "Dad", says: "Good. After the film you can go to the café. It's next to the cinema.", answers: "C" },
          { who: "Kate", says: "Great! I want to try their ice cream." },
          { who: "Dad", says: "Don't eat too much. And come home at six.", answers: "D" },
          { who: "Kate", says: "OK. Can Sveta stay for dinner?" },
          { who: "Dad", says: "Yes, of course. I'm making pizza tonight.", answers: "E" },
          { who: "Kate", says: "Thank you, Dad! Sveta loves pizza." },
        ],
      },
      questions: [
        { question: "What film does Kate want to see?", options: ["A film about a dog.", "A cartoon about a dragon.", "A film about space."] },
        { question: "How will the girls get to the cinema?", options: ["By bus.", "On foot.", "By car."] },
        { question: "Where is the café?", options: ["Next to the cinema.", "Opposite the school.", "In the park."] },
        { question: "When will Kate come home?", options: ["At five o'clock.", "At six o'clock.", "At seven o'clock."] },
        { question: "What will Dad cook for dinner?", options: ["Soup.", "Fish.", "Pizza."] },
      ],
      answer: "23123",
      explanation: "A — 2: Катя хочет посмотреть мультфильм о маленьком драконе, a cartoon about a little dragon. B — 3: девочек отвезёт на машине мама Светы, by car. C — 1: кафе рядом с кинотеатром, next to the cinema. D — 2: папа просит вернуться к шести, come home at six. E — 3: на ужин папа делает пиццу, I'm making pizza.",
    },
    {
      id: "e7-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "My city",
        paragraphs: [
          "Hello! My name is Sasha. I live in Saint Petersburg. It is a big and beautiful city on the river Neva. I live in a flat with my mum and my granny. I haven't got any brothers or sisters, but I have got a lot of friends.",
          "I love my city very much. There are a lot of museums, parks and bridges here. My favourite place is the Summer Garden. In summer I often walk there with my granny.",
          "Last weekend my class went to the zoo. We saw a polar bear and a lot of funny penguins. Then we had lunch in a café. In the evening I told my mum about the trip. She said, “Next weekend we will go to the theatre!”",
        ],
      },
      questions: [
        { question: "Has Sasha got any brothers or sisters?", options: ["One brother.", "Two sisters.", "No brothers or sisters."] },
        { question: "Who does Sasha live with?", options: ["With mum and dad.", "With mum and granny.", "With granny and grandpa."] },
        { question: "What is Sasha's favourite place?", options: ["The zoo.", "A museum.", "The Summer Garden."] },
        { question: "Where did Sasha's class go last weekend?", options: ["To the zoo.", "To the theatre.", "To the Summer Garden."] },
        { question: "What will Sasha do next weekend?", options: ["Go to the zoo.", "Go to the theatre.", "Walk in the park."] },
      ],
      answer: "32312",
      explanation: "A — 3: «I haven't got any brothers or sisters» — братьев и сестёр нет. B — 2: Саша живёт с мамой и бабушкой, with my mum and my granny. C — 3: любимое место — Летний сад, the Summer Garden. D — 1: в прошлые выходные класс ездил в зоопарк, to the zoo. E — 2: в следующие выходные Саша с мамой пойдут в театр, to the theatre.",
    },
    {
      id: "e7-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "A rainy day",
        paragraphs: [
          "Yesterday it A_____ all day. My little brother and I B_____ go outside. My brother was sad. He wanted C_____ football with his friends.",
          "Then Mum made D_____ hot chocolate, and we played board games together. It was the E_____ rainy day of the year!",
        ],
      },
      questions: [
        { options: ["rains", "rained", "raining"] },
        { options: ["didn't", "don't", "doesn't"] },
        { options: ["play", "to play", "playing"] },
        { options: ["we", "our", "us"] },
        { options: ["happy", "happier", "happiest"] },
      ],
      answer: "21233",
      explanation: "A — 2: «yesterday», вчера, поэтому прошедшее время: rained. B — 1: это тоже было вчера, поэтому отрицание в прошедшем времени: didn't. C — 2: после wanted, хотел, нужен глагол с to: wanted to play. D — 3: «сделала нам» — us. E — 3: перед пропуском the и «of the year», самый счастливый за год: the happiest.",
    },
    {
      id: "e7-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Anton",
        paragraphs: [
          "Hi! My name is Anton. I am 10. I'm from Russia. I live in Samara, a big city on the Volga. I have got two sisters and a baby brother. We haven't got a dog, but we have got a cat. Her name is Murka. I play chess every day. It is my hobby. I like soup, but my favourite food is pancakes. My granny makes the best pancakes in the world!",
        ],
      },
      fields: [
        { name: "Name", answers: ["Anton"] },
        { name: "Age", answers: ["ten", "Ten"], why: "В тексте 10, а числа в анкете пишут словами." },
        { name: "Country", answers: ["Russia"], not: ["Russian"], why: "Название страны пишут с большой буквы." },
        { name: "City", answers: ["Samara"], why: "Volga — это река, а город — Самара." },
        { name: "Number of children in the family", answers: ["four", "Four"], why: "Антон, две сестры и младший брат — детей четверо." },
        { name: "Pet", answers: ["cat", "Cat"], not: ["dog", "Dog"], why: "Собаки нет, есть кошка. Murka — это кличка." },
        { name: "Hobby", answers: ["chess", "Chess"] },
        { name: "Favourite food", answers: ["pancakes", "Pancakes"], why: "Суп Антон просто любит, а любимая еда — блины." },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
