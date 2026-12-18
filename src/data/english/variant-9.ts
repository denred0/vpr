import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant9: Variant = {
  subject: "angliyskiy",
  number: 9,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e9-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-9.mp3",
        speakers: { Dad: "man", Max: "boy" },
        lines: [
          { who: "Dad", says: "Max, the weather will be fine tomorrow. Let's have a picnic by the lake." },
          { who: "Max", says: "Great idea, Dad! Who is coming?" },
          { who: "Dad", says: "Mum, Granny, you and me. Your sister can't come, she is at a summer camp.", answers: "A" },
          { who: "Max", says: "What food shall we take?" },
          { who: "Dad", says: "Sandwiches and some fruit." },
          { who: "Max", says: "And sausages! We can cook them on the fire.", answers: "B" },
          { who: "Dad", says: "Good idea. What games shall we play?" },
          { who: "Max", says: "Badminton! I'll take the rackets.", answers: "C" },
          { who: "Dad", says: "Fine. We'll go by car and leave at ten o'clock.", answers: "D" },
          { who: "Max", says: "Can we swim in the lake?" },
          { who: "Dad", says: "No, the water is still cold. But we can go out in a boat.", answers: "E" },
        ],
      },
      questions: [
        { question: "Who isn't going to the picnic?", options: ["Granny.", "Max's sister.", "Mum."] },
        { question: "What does Max want to take?", options: ["Sausages.", "Fish.", "Cakes."] },
        { question: "What game will they play?", options: ["Football.", "Badminton.", "Chess."] },
        { question: "When will they leave?", options: ["At nine o'clock.", "At eleven o'clock.", "At ten o'clock."] },
        { question: "What can they do on the lake?", options: ["Swim.", "Go out in a boat.", "Catch fish."] },
      ],
      answer: "21232",
      explanation: "A — 2: сестра Макса в летнем лагере и поехать не может. Мама и бабушка едут. B — 1: Макс предлагает взять сосиски, sausages. C — 2: будут играть в бадминтон, badminton. D — 3: выезжают в десять, at ten o'clock. E — 2: вода ещё холодная, купаться нельзя, но можно покататься на лодке, in a boat.",
    },
    {
      id: "e9-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "The snowman",
        paragraphs: [
          "It was January. There was a lot of snow, and the children didn't go to school because it was the winter holidays. Igor and his friends decided to take part in a snowman competition in the park.",
          "Igor's team had four children: Igor, his sister Lena and their friends Petya and Sonya. They worked for three hours. Their snowman was very tall. It had a carrot nose, two black buttons for eyes and Dad's old hat. Lena gave it her red scarf.",
          "Other teams made a snow dog, a snow castle and a funny snow cat. In the end the judges said that Igor's snowman was the best. The children got a big cake as a prize. They ate it at Igor's house with hot tea.",
        ],
      },
      questions: [
        { question: "Why didn't the children go to school?", options: ["They were ill.", "It was the holidays.", "It was too cold."] },
        { question: "How many children were in Igor's team?", options: ["Three.", "Four.", "Five."] },
        { question: "What did Lena give the snowman?", options: ["A hat.", "A carrot.", "A scarf."] },
        { question: "What did the children get as a prize?", options: ["A cake.", "A sledge.", "Some books."] },
        { question: "Choose the true sentence.", options: ["The snowman was very small.", "Another team made a snow castle.", "The children ate the cake in the park."] },
      ],
      answer: "22312",
      explanation: "A — 2: в школу не шли, потому что были зимние каникулы, the winter holidays. B — 2: в команде четверо: Игорь, Лена, Петя и Соня. C — 3: Лена отдала снеговику свой красный шарф, her red scarf. Шляпа была папина. D — 1: в награду дали большой торт, a big cake. E — 2: другая команда слепила снежный замок. Снеговик был очень высокий, а торт ели дома у Игоря.",
    },
    {
      id: "e9-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "My Saturday",
        paragraphs: [
          "Every Saturday I A_____ to the swimming pool. But last Saturday I B_____ go there because I had a cold. I stayed at home and read a book about C_____. It was very interesting.",
          "My mum brought me D_____ hot milk with honey. Now I feel better, and tomorrow I E_____ swimming again.",
        ],
      },
      questions: [
        { options: ["go", "goes", "going"] },
        { options: ["don't", "doesn't", "didn't"] },
        { options: ["wolf", "wolfs", "wolves"] },
        { options: ["any", "some", "no"] },
        { options: ["go", "went", "am going to go"] },
      ],
      answer: "13323",
      explanation: "A — 1: I и «every Saturday», каждую субботу, поэтому go без окончания. B — 3: «last Saturday», в прошлую субботу, поэтому didn't. C — 3: «о волках» — wolves. Это особое множественное число: f меняется на v. D — 2: в утвердительном предложении нужно some. E — 3: «tomorrow», завтра: это план, поэтому am going to go.",
    },
    {
      id: "e9-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Sophie",
        paragraphs: [
          "Hello! I'm Sophie and I'm 10. I'm from France. I live in Paris, the capital of my country. I've got two brothers and two sisters, so our home is never quiet! We have got a tortoise. Its name is Speedy, but it is very slow. At school I'm good at Maths. It's my favourite subject. I don't like milk. My favourite drink is lemonade.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Sophie"] },
        { name: "Age", answers: ["ten", "Ten"], why: "В тексте 10, а числа в анкете пишут словами." },
        { name: "Country", answers: ["France"], not: ["French"], why: "Paris — это город, а нужна страна." },
        { name: "City", answers: ["Paris"] },
        { name: "Number of children in the family", answers: ["five", "Five"], why: "Софи, два брата и две сестры — детей пятеро." },
        { name: "Pet", answers: ["tortoise", "Tortoise"], why: "Speedy — это кличка, а спрашивают, какой питомец." },
        { name: "Favourite subject", answers: ["Maths", "maths"] },
        { name: "Favourite drink", answers: ["lemonade", "Lemonade"], not: ["milk", "Milk"], why: "Молоко Софи не любит, а любимый напиток — лимонад." },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
