import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant3: Variant = {
  subject: "angliyskiy",
  number: 3,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e3-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-3.mp3",
        speakers: { Tom: "boy", Liz: "girl" },
        lines: [
          { who: "Tom", says: "Hi, Liz! It's Tom. What are you doing on Saturday?" },
          { who: "Liz", says: "Hi, Tom! In the morning I have a swimming lesson. Why?" },
          { who: "Tom", says: "Let's go to the zoo in the afternoon. There is a baby elephant there.", answers: "A" },
          { who: "Liz", says: "Great idea! I love elephants. Can my brother Nick come too?" },
          { who: "Tom", says: "Of course. How old is he now?" },
          { who: "Liz", says: "He's six. He likes monkeys best.", answers: "B" },
          { who: "Tom", says: "OK. Let's meet at the bus stop at two o'clock.", answers: "C" },
          { who: "Liz", says: "Fine. Shall I take some food?" },
          { who: "Tom", says: "Yes, take some sandwiches, please. My mum will give us some juice.", answers: "D" },
          { who: "Liz", says: "Good. But I must be home at six. I have to do my homework.", answers: "E" },
          { who: "Tom", says: "No problem. See you on Saturday!" },
        ],
      },
      questions: [
        { question: "Where does Tom want to go on Saturday?", options: ["To the zoo.", "To the cinema.", "To the swimming pool."] },
        { question: "How old is Liz's brother?", options: ["Five.", "Six.", "Seven."] },
        { question: "Where will the children meet?", options: ["At the zoo.", "At Liz's house.", "At the bus stop."] },
        { question: "What will Liz take?", options: ["Some juice.", "Some sandwiches.", "A cake."] },
        { question: "Why must Liz be home at six?", options: ["She has to do her homework.", "She has a swimming lesson.", "She has to walk her dog."] },
      ],
      answer: "12321",
      explanation: "A — 1: Том зовёт Лиз в зоопарк, to the zoo. В бассейн Лиз ходит утром. B — 2: брату Лиз, Нику, шесть лет: he's six. C — 3: встречаются на автобусной остановке, at the bus stop. D — 2: Лиз возьмёт бутерброды, sandwiches, а сок даст мама Тома. E — 1: Лиз надо делать уроки, I have to do my homework.",
    },
    {
      id: "e3-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "A new friend",
        paragraphs: [
          "Kate is ten. She lives in a small town by the sea. Last month a new family moved into the house next to Kate's. They came from London. The family has got a girl, Emma, and a big black dog, Max.",
          "At first Kate was afraid of Max because he was so big. But Max was very friendly. He liked playing with a ball, and he always brought it to Kate.",
          "Emma didn't speak Russian, so the girls spoke English. Kate learned a lot of new words. Emma taught Kate to play tennis, and Kate showed Emma the old lighthouse, the market and the beach.",
          "Now the girls are best friends. Every evening they walk Max on the beach together.",
        ],
      },
      questions: [
        { question: "Where does Kate live?", options: ["In a big city.", "In a village.", "In a town by the sea."] },
        { question: "Why was Kate afraid of Max?", options: ["He was very big.", "He barked a lot.", "He was angry."] },
        { question: "What did Emma teach Kate?", options: ["To swim.", "To play tennis.", "To speak Russian."] },
        { question: "What did Kate show Emma?", options: ["Her school.", "The old lighthouse.", "The new park."] },
        { question: "Choose the true sentence.", options: ["Emma came from Moscow.", "The girls walk Max every morning.", "Max liked playing with a ball."] },
      ],
      answer: "31223",
      explanation: "A — 3: Катя живёт в маленьком городке у моря, a small town by the sea. B — 1: Катя боялась Макса, потому что он был очень большой, so big. А на самом деле он был дружелюбный. C — 2: Эмма научила Катю играть в теннис, to play tennis. D — 2: Катя показала Эмме старый маяк, the old lighthouse. E — 3: Макс любил играть с мячом. Эмма приехала из Лондона, а гуляют девочки по вечерам.",
    },
    {
      id: "e3-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "Our school trip",
        paragraphs: [
          "Last Friday our class A_____ to the museum. It is the B_____ museum in our city. We saw a lot of old pictures and C_____ old toys. Our teacher told D_____ about the first cars.",
          "After the museum we had lunch in a café. Next week we E_____ the theatre.",
        ],
      },
      questions: [
        { options: ["went", "go", "going"] },
        { options: ["oldest", "old", "older"] },
        { options: ["much", "any", "many"] },
        { options: ["us", "we", "our"] },
        { options: ["visit", "are going to visit", "visited"] },
      ],
      answer: "11312",
      explanation: "A — 1: «last Friday», в прошлую пятницу, поэтому прошедшее время: go — went. B — 1: перед пропуском the, а музей самый старый в городе: the oldest. C — 3: игрушки можно посчитать, toys, поэтому many. Much — с тем, что не считают. D — 1: «рассказала нам» — us. E — 2: «next week», на следующей неделе: это план, поэтому are going to visit.",
    },
    {
      id: "e3-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Olga Smirnova",
        paragraphs: [
          "Olga is 9 years old. She lives in Minsk, a big city in Belarus. Olga has got a big family: her mum, her dad, two brothers and a little sister. The family has got a rabbit. Its name is Snowy. Olga likes drawing, so her favourite subject is Art. She doesn't like PE. Olga loves summer holidays, but her favourite season is autumn because the trees are red and yellow. Her brothers play football, but Olga's favourite sport is volleyball.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Olga"] },
        { name: "Age", answers: ["nine", "Nine"], why: "В тексте 9, а числа в анкете пишут словами." },
        { name: "Country", answers: ["Belarus"], why: "Minsk — это город, а нужна страна." },
        { name: "Number of children in the family", answers: ["four", "Four"], why: "Ольга, два брата и сестра — детей четверо. Маму и папу не считаем." },
        { name: "Pet", answers: ["rabbit", "Rabbit"], why: "Snowy — это кличка, а спрашивают, какой питомец." },
        { name: "Favourite subject", answers: ["Art", "art"], why: "Физкультуру, PE, Ольга как раз не любит." },
        { name: "Favourite season", answers: ["autumn", "Autumn"], why: "Летние каникулы Ольга любит, а любимое время года — осень." },
        { name: "Favourite sport", answers: ["volleyball", "Volleyball"], not: ["football", "Football"], why: "В футбол играют братья, а Ольга любит волейбол." },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
