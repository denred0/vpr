import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant2: Variant = {
  subject: "angliyskiy",
  number: 2,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e2-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-2.mp3",
        speakers: { Mum: "woman", Jane: "girl" },
        lines: [
          { who: "Mum", says: "Jane, I'm going to the shops. Do you want to come with me?" },
          { who: "Jane", says: "Yes, Mum! What are you going to buy?" },
          { who: "Mum", says: "First, I need some bread, milk and apples for dinner.", answers: "A" },
          { who: "Jane", says: "Can we go to the pet shop too? My hamster needs some food." },
          { who: "Mum", says: "OK. The pet shop is next to the bank, so it isn't far.", answers: "B" },
          { who: "Jane", says: "Can I buy a new ball for my hamster? His old ball is broken." },
          { who: "Mum", says: "Yes, you can. And I want to buy you a new T-shirt. Your old one is too small.", answers: "C" },
          { who: "Jane", says: "Thank you, Mum! Can we walk there?" },
          { who: "Mum", says: "No, it's raining. We'll go by bus.", answers: "D" },
          { who: "Jane", says: "When will we come back home?" },
          { who: "Mum", says: "At about five o'clock. Dad is cooking dinner tonight.", answers: "E" },
        ],
      },
      questions: [
        { question: "What does Mum need for dinner?", options: ["Bread, milk and apples.", "Bread, eggs and apples.", "Milk, fish and potatoes."] },
        { question: "Where is the pet shop?", options: ["Next to the school.", "Next to the bank.", "Near the park."] },
        { question: "What does Mum want to buy for Jane?", options: ["A ball.", "A T-shirt.", "A hamster."] },
        { question: "How will they get to the shops?", options: ["On foot.", "By car.", "By bus."] },
        { question: "When will they come back home?", options: ["At three o'clock.", "At four o'clock.", "At five o'clock."] },
      ],
      answer: "12233",
      explanation: "A — 1: мама говорит «some bread, milk and apples for dinner». B — 2: зоомагазин рядом с банком, next to the bank. C — 2: мама хочет купить Джейн новую футболку, a new T-shirt. Мячик Джейн покупает хомяку. D — 3: идёт дождь, поэтому поедут на автобусе, by bus. E — 3: вернутся около пяти, at about five o'clock.",
    },
    {
      id: "e2-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "Tom and his grandpa",
        paragraphs: [
          "Tom is nine years old. He lives with his mum and dad in Moscow. Every summer Tom goes to his grandpa's house in a small village near a big forest. Grandpa has got a cow, two goats and a lot of chickens. Tom helps him every morning. He feeds the chickens and collects the eggs.",
          "In the afternoon Tom and his grandpa often go to the river. Grandpa likes fishing, but Tom doesn't like it. He thinks it is boring. He likes swimming and playing football with the village boys.",
          "Last Sunday Tom and his grandpa went to the forest. They found a lot of mushrooms. In the evening Grandpa made mushroom soup. Tom says it was the best soup in the world.",
        ],
      },
      questions: [
        { question: "Where does Tom spend his summer?", options: ["In Moscow.", "In a village.", "At the sea."] },
        { question: "What does Tom do every morning?", options: ["He plays football.", "He goes fishing.", "He feeds the chickens."] },
        { question: "Does Tom like fishing?", options: ["Yes, he loves it.", "No, he thinks it is boring.", "Only with his dad."] },
        { question: "What did Tom and his grandpa find in the forest?", options: ["Mushrooms.", "Berries.", "Nuts."] },
        { question: "Choose the true sentence.", options: ["Tom lives in a village.", "Grandpa has got a cow.", "Tom made the soup."] },
      ],
      answer: "23212",
      explanation: "A — 2: каждое лето Том ездит к дедушке в деревню, a small village. В Москве он живёт, а не проводит лето. B — 3: по утрам Том кормит кур, he feeds the chickens. В футбол он играет днём. C — 2: Тому рыбалка кажется скучной, he thinks it is boring. D — 1: в лесу нашли много грибов, a lot of mushrooms. E — 2: у дедушки есть корова, a cow. Том живёт в Москве, а суп сварил дедушка.",
    },
    {
      id: "e2-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "My best friend",
        paragraphs: [
          "My best friend is Sam. He A_____ in the house next to mine. Sam is B_____ than me, but I can run faster. Yesterday we C_____ football in the park. Then we went to Sam's house, and his mum gave D_____ some apple pie.",
          "Sam has got two cats and a lot of fish, but he hasn't got E_____ dogs.",
        ],
      },
      questions: [
        { options: ["lives", "live", "living"] },
        { options: ["tall", "tallest", "taller"] },
        { options: ["play", "played", "are playing"] },
        { options: ["we", "our", "us"] },
        { options: ["some", "any", "no"] },
      ],
      answer: "13232",
      explanation: "A — 1: he живёт сейчас, поэтому к глаголу прибавляем -s: lives. B — 3: «than me», чем я, значит, нужна сравнительная степень: taller. C — 2: «yesterday», вчера, поэтому прошедшее время: played. D — 3: «дала нам» — us. E — 2: в отрицании «hasn't got» нужно any.",
    },
    {
      id: "e2-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Max",
        paragraphs: [
          "Hi! My name is Max. I am 11 years old. I am from Canada. I live in Toronto with my mum, my dad and my little brother Ben. We have got a dog. Its name is Rex. At school I like Maths best. I am not good at Art. My favourite sport is hockey. I play it every winter with my friends. I don't like cola. I like milk, but my favourite drink is tea with lemon.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Max"] },
        { name: "Age", answers: ["eleven", "Eleven"], why: "В тексте 11, а числа в анкете пишут словами." },
        { name: "Country", answers: ["Canada"], not: ["Canadian"], why: "Toronto — это город, а нужна страна." },
        { name: "Number of children in the family", answers: ["two", "Two"], why: "Макс и его младший брат Бен — детей двое." },
        { name: "Pet", answers: ["dog", "Dog"], why: "Rex — это кличка, а спрашивают, какой питомец." },
        { name: "Favourite subject", answers: ["Maths", "maths"], why: "«I like Maths best». Рисование Максу как раз не даётся." },
        { name: "Favourite sport", answers: ["hockey", "Hockey"] },
        { name: "Favourite drink", answers: ["tea", "Tea"], why: "Молоко Макс просто любит, а любимый напиток — чай с лимоном. Пишем одно слово: tea." },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
