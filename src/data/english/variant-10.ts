import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant10: Variant = {
  subject: "angliyskiy",
  number: 10,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e10-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-10.mp3",
        speakers: { Lena: "girl", Granddad: "man" },
        lines: [
          { who: "Lena", says: "Hello, Granddad! Guess what? I won a race at school today!" },
          { who: "Granddad", says: "Well done, Lena! What race was it?" },
          { who: "Lena", says: "It was a running race. I was the first of twelve girls.", answers: "A" },
          { who: "Granddad", says: "That's great! What prize did you get?" },
          { who: "Lena", says: "A medal and a book about sport.", answers: "B" },
          { who: "Granddad", says: "Did Mum come to watch?" },
          { who: "Lena", says: "No, she was at work. But my friend Olya took some photos.", answers: "C" },
          { who: "Granddad", says: "When is the next competition?" },
          { who: "Lena", says: "In April. It will be at the big stadium in the city centre.", answers: "D" },
          { who: "Granddad", says: "I'll come and watch you. How often do you train?" },
          { who: "Lena", says: "I run in the park three times a week with my dad.", answers: "E" },
        ],
      },
      questions: [
        { question: "What race did Lena win?", options: ["A swimming race.", "A running race.", "A ski race."] },
        { question: "What prize did Lena get?", options: ["A medal and a book.", "A cup and a ball.", "A T-shirt."] },
        { question: "Who took photos?", options: ["Mum.", "Lena's teacher.", "Lena's friend."] },
        { question: "Where will the next competition be?", options: ["At school.", "In the park.", "At the stadium."] },
        { question: "How often does Lena train?", options: ["Every day.", "Three times a week.", "Twice a week."] },
      ],
      answer: "21332",
      explanation: "A — 2: Лена выиграла забег, a running race. B — 1: в награду дали медаль и книгу о спорте, a medal and a book. C — 3: фотографировала подруга Оля, my friend. Мама была на работе. D — 3: следующие соревнования будут на стадионе, at the big stadium. В парке Лена тренируется. E — 2: Лена бегает три раза в неделю, three times a week.",
    },
    {
      id: "e10-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "A surprise for Grandma",
        paragraphs: [
          "Next Saturday is Grandma's seventieth birthday. Dima and his sister Alla want to make a surprise for her.",
          "Alla is good at drawing, so she is going to paint a picture of Grandma's garden. Dima can't draw well, but he can cook. He wants to bake an apple cake, because apple cake is Grandma's favourite.",
          "On Saturday morning Dad took the children to Grandma's house. Grandma was in the garden. The children quietly put the cake and the picture on the table and called her. “Happy birthday!” they shouted. Grandma was so happy that she cried. She hung the picture in the kitchen. Then everybody had tea and ate the cake. Grandma said it was the best birthday of her life.",
        ],
      },
      questions: [
        { question: "How old will Grandma be?", options: ["Sixty.", "Seventy.", "Eighty."] },
        { question: "What did Alla make for Grandma?", options: ["A cake.", "A card.", "A picture."] },
        { question: "Why did Dima bake an apple cake?", options: ["It is Grandma's favourite cake.", "He had a lot of apples.", "Alla asked him."] },
        { question: "Where was Grandma when the children came?", options: ["In the kitchen.", "In the garden.", "In the shop."] },
        { question: "Where did Grandma hang the picture?", options: ["In the kitchen.", "In the bedroom.", "In the living room."] },
      ],
      answer: "23121",
      explanation: "A — 2: seventieth birthday — семидесятый день рождения, бабушке исполнится семьдесят, seventy. B — 3: Алла нарисовала картину с бабушкиным садом, a picture. C — 1: яблочный пирог — любимый бабушкин, Grandma's favourite. D — 2: бабушка была в саду, in the garden. E — 1: картину бабушка повесила на кухне, in the kitchen.",
    },
    {
      id: "e10-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "In the mountains",
        paragraphs: [
          "My family A_____ winter sports. Last January we went to the mountains. It was B_____ there than in our town, and there was a lot of snow. My dad taught C_____ to ski.",
          "On the D_____ day I fell down many times, but I E_____ cry. Now I can ski very well!",
        ],
      },
      questions: [
        { options: ["like", "likes", "liking"] },
        { options: ["colder", "cold", "coldest"] },
        { options: ["I", "my", "me"] },
        { options: ["two", "twoth", "second"] },
        { options: ["don't", "didn't", "doesn't"] },
      ],
      answer: "21332",
      explanation: "A — 2: my family — это «она», одна семья, поэтому likes. B — 1: «than in our town», чем в нашем городе, значит, сравнительная степень: colder. C — 3: «научил меня» — me. D — 3: «во второй день» — порядковое числительное second. E — 2: это было в прошлом январе, поэтому didn't.",
    },
    {
      id: "e10-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Ivan Sokolov",
        paragraphs: [
          "Ivan is 11 years old. He is from Russia. He lives in Novosibirsk with his parents and his younger sister Masha. Last month the family got a kitten. Its name is Tiger. Ivan is good at Maths, but his favourite subject is Music. He plays the drums. In winter Ivan plays hockey with his friends, but his favourite sport is skating. Ivan doesn't eat porridge. His favourite food is chicken.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Ivan"] },
        { name: "Age", answers: ["eleven", "Eleven"], why: "В тексте 11, а числа в анкете пишут словами." },
        { name: "Country", answers: ["Russia"], not: ["Russian"], why: "Novosibirsk — это город, а нужна страна. Название страны пишут с большой буквы." },
        { name: "Number of children in the family", answers: ["two", "Two"], why: "Иван и его младшая сестра Маша — детей двое." },
        { name: "Pet", answers: ["kitten", "Kitten"], why: "Tiger — это кличка котёнка, а не тигр." },
        { name: "Favourite subject", answers: ["Music", "music"], why: "Математика Ивану хорошо даётся, а любимый предмет — музыка." },
        { name: "Favourite sport", answers: ["skating", "Skating"], not: ["hockey", "Hockey"], why: "В хоккей Иван играет с друзьями, а любимый спорт — катание на коньках." },
        { name: "Favourite food", answers: ["chicken", "Chicken"], not: ["porridge", "Porridge"], why: "Кашу Иван не ест, а любимая еда — курица." },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
