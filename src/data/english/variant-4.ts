import type { Variant } from "../variants";

// Все тексты наши, по образцу ВПР-2027 и заданиям прошлых лет на «Решу ВПР», см. docs/vpr-angliyskiy-4.md.
// Запись к заданию 1 сделана голосами SaluteSpeech: scripts/make-audio.mts.

export const englishVariant4: Variant = {
  subject: "angliyskiy",
  number: 4,
  source: "Аналоги заданий ВПР",
  minutes: 45,
  tasks: [
    {
      id: "e4-1",
      label: "1",
      topic: "Аудирование",
      kind: "quiz",
      points: 5,
      text: "Ты услышишь диалог. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3). Ты услышишь текст дважды.",
      listening: {
        audio: "/audio/angliyskiy-4.mp3",
        speakers: { Mum: "woman", Tom: "boy" },
        lines: [
          { who: "Mum", says: "Good morning, Tom! Get up, it's half past seven." },
          { who: "Tom", says: "Good morning, Mum. What's the weather like today?" },
          { who: "Mum", says: "It's cold and windy. Put on your warm jacket.", answers: "A" },
          { who: "Tom", says: "OK. Today we have Art. We are going to draw animals." },
          { who: "Mum", says: "What animal are you going to draw?" },
          { who: "Tom", says: "A tiger. It's my favourite animal.", answers: "B" },
          { who: "Mum", says: "Don't forget your paints. Where are they?" },
          { who: "Tom", says: "They are in my school bag.", answers: "C" },
          { who: "Mum", says: "Good. What are you doing after school?" },
          { who: "Tom", says: "Sam and I are going to play chess at his house.", answers: "D" },
          { who: "Mum", says: "All right, but come home at five. Grandma is coming for dinner.", answers: "E" },
          { who: "Tom", says: "OK, Mum. See you!" },
        ],
      },
      questions: [
        { question: "What is the weather like today?", options: ["Sunny and warm.", "Cold and windy.", "Rainy."] },
        { question: "What is Tom going to draw?", options: ["A tiger.", "A lion.", "A horse."] },
        { question: "Where are Tom's paints?", options: ["On the table.", "In his room.", "In his school bag."] },
        { question: "What is Tom going to do with Sam?", options: ["Play football.", "Play chess.", "Do homework."] },
        { question: "What time must Tom be at home?", options: ["At four o'clock.", "At five o'clock.", "At six o'clock."] },
      ],
      answer: "21322",
      explanation: "A — 2: мама говорит «It's cold and windy», холодно и ветрено. B — 1: Том нарисует тигра, a tiger. C — 3: краски в портфеле, in my school bag. D — 2: Том и Сэм будут играть в шахматы, play chess. E — 2: мама просит прийти к пяти, come home at five.",
    },
    {
      id: "e4-2",
      label: "2",
      topic: "Чтение",
      kind: "quiz",
      points: 5,
      text: "Прочитай текст. Для каждого вопроса A–E выбери один правильный вариант ответа из трёх предложенных (1, 2 или 3).",
      passage: {
        title: "Paul's family",
        paragraphs: [
          "My name is Paul. I am ten years old and I have got a big family. I have got two sisters and one brother. My brother Mark is fourteen. He is the oldest child in our family. My sisters, Lucy and Sue, are twins. They are six, so I am not the youngest!",
          "We live in a house with a big garden. My mum is a doctor and my dad is a driver. On Saturdays Dad works, so Mum takes us to the swimming pool.",
          "Everybody in our family has got dark hair, but only Lucy has got green eyes, like Grandma. We all love animals. We have got a dog and two cats. My dream is to become a vet and help sick animals.",
        ],
      },
      questions: [
        { question: "How many children are there in Paul's family?", options: ["Three.", "Four.", "Five."] },
        { question: "Who is the oldest child?", options: ["Paul.", "Lucy.", "Mark."] },
        { question: "What does Paul's dad do?", options: ["He is a doctor.", "He is a driver.", "He is a vet."] },
        { question: "Who has got green eyes?", options: ["Lucy.", "Sue.", "Paul."] },
        { question: "What does Paul want to be?", options: ["A doctor.", "A driver.", "A vet."] },
      ],
      answer: "23213",
      explanation: "A — 2: Пол, две сестры и брат — детей четверо. B — 3: старше всех брат Марк, he is the oldest child. C — 2: папа — водитель, a driver. Врач — мама. D — 1: зелёные глаза только у Люси, only Lucy. E — 3: Пол мечтает стать ветеринаром, to become a vet.",
    },
    {
      id: "e4-3",
      label: "3",
      topic: "Грамматика",
      kind: "quiz",
      points: 5,
      text: "Прочитай рассказ. Вставь вместо каждого пропуска, обозначенного буквами A–E, нужную грамматическую форму, выбрав её из трёх предложенных вариантов (1, 2 или 3).",
      passage: {
        title: "Granny's garden",
        paragraphs: [
          "My granny A_____ in a village. She has got a big garden with B_____ apple trees. Last weekend I C_____ her in the garden. We picked apples, and Granny made the D_____ apple pie in the world.",
          "My brother E_____ come with us because he was ill.",
        ],
      },
      questions: [
        { options: ["lives", "live", "living"] },
        { options: ["much", "many", "any"] },
        { options: ["help", "helping", "helped"] },
        { options: ["best", "better", "good"] },
        { options: ["don't", "doesn't", "didn't"] },
      ],
      answer: "12313",
      explanation: "A — 1: бабушка, she, живёт там всегда, поэтому lives. B — 2: яблони можно посчитать, trees, поэтому many. C — 3: «last weekend», в прошлые выходные, поэтому прошедшее время: helped. D — 1: перед пропуском the и «in the world», лучший на свете: the best. E — 3: брат был болен в прошлые выходные, поэтому didn't.",
    },
    {
      id: "e4-4",
      label: "4",
      topic: "Анкета",
      kind: "form",
      points: 10,
      text: "Помоги заполнить анкету для сайта «Друзья онлайн». Прочитай текст и запиши информацию в таблицу. Под каждым номером запиши только одно слово (без артиклей). Числа необходимо записать словами.",
      passage: {
        title: "Jack",
        paragraphs: [
          "Hello! I'm Jack and I'm 12. I'm from England. I live in Oxford, a beautiful old city. I have got no brothers or sisters, but I have got a lot of friends. I have got a hamster. His name is Chip. At school I like Maths, but my favourite subject is History. I love stories about kings and knights. I don't eat fish. My favourite food is pizza.",
        ],
      },
      fields: [
        { name: "Name", answers: ["Jack"] },
        { name: "Age", answers: ["twelve", "Twelve"], why: "В тексте 12, а числа в анкете пишут словами." },
        { name: "Country", answers: ["England"], not: ["English"], why: "Oxford — это город, а нужна страна." },
        { name: "City", answers: ["Oxford"] },
        { name: "Number of children in the family", answers: ["one", "One"], why: "Братьев и сестёр у Джека нет, он в семье один." },
        { name: "Pet", answers: ["hamster", "Hamster"], why: "Chip — это кличка, а спрашивают, какой питомец." },
        { name: "Favourite subject", answers: ["History", "history"], why: "Математика Джеку нравится, а любимый предмет — история." },
        { name: "Favourite food", answers: ["pizza", "Pizza"] },
      ],
      explanation: "В каждый пункт переносим одно слово из текста.",
    },
  ],
};
