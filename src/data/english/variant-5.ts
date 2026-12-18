import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant5: Variant = {
  subject: "angliyskiy",
  number: 5,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e5-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-5.mp3",
        speakers: { Grandpa: "man", Kate: "girl" },
        lines: [
          { who: "Grandpa", says: "Hello, Kate! How are you?" },
          { who: "Kate", says: "Hello, Grandpa! I'm fine. We are going to the sea next week!" },
          { who: "Grandpa", says: "How nice! Where are you going?" },
          { who: "Kate", says: "To Sochi. We are going there by train. Dad doesn't like planes.", answers: "A" },
          { who: "Grandpa", says: "How long will you stay there?" },
          { who: "Kate", says: "Ten days. We'll live in a small hotel near the beach.", answers: "B" },
          { who: "Grandpa", says: "What are you going to do there?" },
          { who: "Kate", says: "I want to swim every day and learn to dive. Dad will teach me.", answers: "C" },
          { who: "Grandpa", says: "Who will look after your cat?" },
          { who: "Kate", says: "Our neighbour, Mrs White. She loves cats.", answers: "D" },
          { who: "Grandpa", says: "Don't forget to send me some photos!" },
          { who: "Kate", says: "Of course, Grandpa. And I'll bring you a beautiful shell.", answers: "E" },
        ],
      },
      questions: [
        { question: "How will Kate's family get to the sea?", options: ["By plane.", "By car.", "By train."] },
        { question: "How long will they stay there?", options: ["Seven days.", "Ten days.", "Two weeks."] },
        { question: "What does Kate want to learn?", options: ["To dive.", "To ride a horse.", "To play tennis."] },
        { question: "Who will look after the cat?", options: ["Grandpa.", "Kate's aunt.", "The neighbour."] },
        { question: "What will Kate bring Grandpa?", options: ["A photo.", "A shell.", "A hat."] },
      ],
      answer: "32132",
      explanation: "A — 3: семья поедет на поезде, by train: папа не любит самолёты. B — 2: они пробудут там десять дней, ten days. C — 1: Катя хочет научиться нырять, to dive. D — 3: за кошкой присмотрит соседка, our neighbour. E — 2: Катя привезёт дедушке ракушку, a shell. Фотографии она пришлёт, а не привезёт.",
    },
    {
      id: "e5-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "In the forest",
        paragraphs: [
          "It was a warm day in July. Ann and her cousin Ivan went to the forest to pick berries. Ann's mum gave them a basket, some sandwiches and a bottle of water. “Don't go far,” she said.",
          "The children walked along the path and found a lot of strawberries. They ate some and put the rest in the basket. Then Ivan saw a hedgehog under a tree. The children watched it for a long time.",
          "Suddenly Ann looked around. She couldn't see the path. “We are lost!” she cried. But Ivan wasn't worried. “Listen,” he said. They heard a dog. It was Rex, Ann's dog. He found the children and took them home. Mum was very happy and made a strawberry pie.",
        ],
      },
      questions: [
        { question: "Who went to the forest with Ann?", options: ["Her brother.", "Her cousin.", "Her mum."] },
        { question: "What did the children pick?", options: ["Mushrooms.", "Apples.", "Strawberries."] },
        { question: "What animal did Ivan see under a tree?", options: ["A hedgehog.", "A squirrel.", "A fox."] },
        { question: "How did the children get home?", options: ["Mum found them.", "Rex found them.", "They found the path."] },
        { question: "Choose the true sentence.", options: ["Ivan was very worried.", "Mum made a strawberry pie.", "The children had no food."] },
      ],
      answer: "23122",
      explanation: "A — 2: Аня пошла в лес с двоюродным братом Иваном, her cousin. B — 3: дети собирали землянику, strawberries. C — 1: Иван увидел под деревом ежа, a hedgehog. D — 2: детей нашёл пёс Рекс и привёл домой. E — 2: мама испекла пирог с земляникой. Иван не волновался, а еду дети взяли с собой: бутерброды и воду.",
    },
    {
      id: "e5-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "At the zoo",
        paragraphs: [
          "On Sunday my dad and I A_____ to the zoo. We saw elephants, monkeys and two little white B_____. The elephant was the C_____ animal in the zoo.",
          "A man gave the monkeys some bananas, and they liked D_____ very much. There E_____ a lot of people in the zoo because it was a sunny day.",
        ],
      },
      questions: [
        { options: ["go", "went", "goes"] },
        { options: ["mouse", "mice", "mouses"] },
        { options: ["big", "bigger", "biggest"] },
        { options: ["it", "they", "them"] },
        { options: ["was", "were", "is"] },
      ],
      answer: "22332",
      explanation: "A — 2: рассказ о прошлом воскресенье, поэтому прошедшее время: go — went. B — 2: «две мыши» — mice. Это особое множественное число, mouses не бывает. C — 3: перед пропуском the, а слон самый большой в зоопарке: the biggest. D — 3: «понравились они», бананы, — them. E — 2: людей много, people, и это было в прошлом, поэтому were.",
    },
    {
      id: "e5-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Dasha Ivanova",
        paragraphs: [
          "My name is Dasha. I am 8 years old. I live in Russia, in a small town near Moscow. I have got an older brother, Dima. He is fifteen. We have got a white mouse. Its name is Squeak. I love English! It is my favourite subject. My brother plays basketball, but I do gymnastics. It is my favourite sport. I don't drink coffee. I like milk, but my favourite drink is cocoa.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Dasha"] },
        { name: "Age", answers: ["eight", "Eight"], why: "В тексте 8, а числа в анкете пишут словами. Fifteen — это возраст брата." },
        { name: "Country", answers: ["Russia"], not: ["Russian"], why: "Название страны пишут с большой буквы. Moscow — это город." },
        { name: "Number of children in the family", answers: ["two", "Two"], why: "Даша и её брат Дима — детей двое." },
        { name: "Pet", answers: ["mouse", "Mouse"], why: "Squeak — это кличка, а спрашивают, какой питомец." },
        { name: "Favourite subject", answers: ["English"], not: ["England"], why: "Название языка, English, пишут с большой буквы." },
        { name: "Favourite sport", answers: ["gymnastics", "Gymnastics"], not: ["basketball", "Basketball"], why: "В баскетбол играет брат, а Даша занимается гимнастикой." },
        { name: "Favourite drink", answers: ["cocoa", "Cocoa"], why: "Молоко Даша просто любит, а любимый напиток — какао." },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
