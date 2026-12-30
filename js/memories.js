/* Everything personal lives in this one file.

   name / fullName: how the page addresses her.
   letter: what the envelope opens on at midnight. Each paragraph is a list of lines, and every line is shown on its
     own row exactly as written. A line written as { u: '...' } is a Roman Urdu line and is shown in the accent colour.
   from: your name, under the letter and in the footer.
   music: page plays on the countdown and under the letter, film plays under the film.
   musicLocked: the same two songs, scrambled, for a public host. They only play from a link that carries the key
     after its #. tools/lock-songs.js makes them from the plain files and prints that key.
   filmSeconds: how long the film should run. The photos stretch or squeeze to fit. If the film outlasts its song,
     the song starts again; 183 would end the film with the song, at the cost of quicker pictures.
   poemSeconds: how long each couplet card stays up in the film.
   poster: the picture on the polaroid that starts the film.

   memories: the film, in the order it plays.
     { type: 'photo', src, thumb, w, h, seconds }            a still. Add cut: true for a quick hard cut.
     { type: 'video', src, poster, w, h, seconds }           a silent clip (the music plays over it).
     { type: 'poem', id }                                    a couplet card; ids are in poems.js.
     gallery: false keeps an item in the film but out of the gallery under it.
   Reorder, remove or add lines freely. */
window.NAYA_SAAL = {
  name: 'Safu',
  fullName: 'Safiyah',
  nameUr: 'صفو',
  fullNameUr: 'صفیہ',

  letter: {
    title: 'To my Safuuu',
    greeting: 'My dearest Safu',
    body: [
      ['As another year comes to an end and a new one begins I find myself thinking about how incredibly blessed I am to have you in my life'],
      ['I never knew that one person could change so much within me until you came along',
       { u: 'Tum meri zindagi mein sirf mohabbat ban kar nahi aayi tum sukoon ban kar aayi ho' },
       'You have brought a kind of happiness into my life that I cannot put into words and a warmth into my heart that I never want to lose'],
      ['Safu I wish you could see yourself through my eyes just once',
       'You would understand why I am so grateful to Allah for you',
       'Why your smile feels like the most beautiful part of my day and why even the smallest moments with you become memories I want to hold onto forever'],
      [{ u: 'Pichlay saal ki sabse khoobsurat baat tum thi aur aanay walay har saal ki meri sabse khoobsurat dua bhi tum hi ho' }],
      ['I cannot promise that every day ahead will be perfect',
       'I cannot promise that we will never disagree or that life will always be gentle with us',
       'But I can promise that I will keep choosing you',
       'I will keep learning how to love you better',
       'I will stand beside you through your happiest moments and hold your hand through the difficult ones'],
      ['I want to witness every version of you',
       'Every dream you achieve every fear you overcome every little victory and every new chapter of your life',
       'I want to be there not just for the beautiful days but for all the ordinary ones too'],
      [{ u: 'Meri dua hai ke Allah tumhare naseeb mein bepanah khushiyan likhay tumhare dil ko har gham se mehfooz rakhay aur tumhari zindagi ko itni khoobsurati se bhar de jitni khoobsurati tum meri zindagi mein le kar aayi ho' }],
      ['And if Allah grants me the privilege I want to spend every new year reminding you that you are loved cherished respected and never alone'],
      ['Thank you for being my Safu',
       'Thank you for changing my world without even realising it',
       'Thank you for giving my heart a place it can call home'],
      ['Here’s to another year of us',
       'another year of growing together',
       'another year of loving each other a little deeper',
       'and a lifetime of beautiful beginnings'],
      [{ u: 'Naya saal mubarak meri jaan' }],
      ['I loved you yesterday',
       'I love you today',
       'and InshaAllah I will spend every tomorrow finding new reasons to love you even more']
    ],
    signoff: 'Forever yours'
  },
  from: 'Rehan',

  music: { page: 'audio/die-for-you.mp3', film: 'audio/alfaz.mp3' },
  musicLocked: { page: 'music/page.bin', film: 'music/film.bin' },
  filmSeconds: 225,
  poemSeconds: 9,

  poster: 'media/65.jpg',

  memories: [
    { type: 'poem', id: 'paas' },
    { type: 'photo', src: 'media/01.jpg', thumb: 'media/01-s.jpg', w: 663, h: 1440, seconds: 2.8, gallery: false },
    { type: 'photo', src: 'media/02.jpg', thumb: 'media/02-s.jpg', w: 663, h: 1440, seconds: 3.4 },
    { type: 'photo', src: 'media/03.jpg', thumb: 'media/03-s.jpg', w: 663, h: 1440, seconds: 2.0, cut: true, gallery: false },
    { type: 'video', src: 'media/04.mp4', poster: 'media/04.jpg', w: 1280, h: 720, seconds: 3.48 },
    { type: 'photo', src: 'media/05.jpg', thumb: 'media/05-s.jpg', w: 1125, h: 890, seconds: 3.2 },
    { type: 'video', src: 'media/06.mp4', poster: 'media/06.jpg', w: 1280, h: 720, seconds: 1.62, cut: true, gallery: false },

    { type: 'poem', id: 'raunaq' },
    { type: 'video', src: 'media/07.mp4', poster: 'media/07.jpg', w: 720, h: 1280, seconds: 4.45 },
    { type: 'photo', src: 'media/08.jpg', thumb: 'media/08-s.jpg', w: 810, h: 1440, seconds: 1.5, cut: true },
    { type: 'photo', src: 'media/09.jpg', thumb: 'media/09-s.jpg', w: 810, h: 1440, seconds: 1.1, cut: true, gallery: false },
    { type: 'photo', src: 'media/10.jpg', thumb: 'media/10-s.jpg', w: 810, h: 1440, seconds: 1.1, cut: true },
    { type: 'photo', src: 'media/11.jpg', thumb: 'media/11-s.jpg', w: 810, h: 1440, seconds: 1.3, cut: true },
    { type: 'photo', src: 'media/12.jpg', thumb: 'media/12-s.jpg', w: 810, h: 1440, seconds: 1.1, cut: true, gallery: false },
    { type: 'photo', src: 'media/13.jpg', thumb: 'media/13-s.jpg', w: 810, h: 1440, seconds: 1.1, cut: true, gallery: false },
    { type: 'photo', src: 'media/14.jpg', thumb: 'media/14-s.jpg', w: 810, h: 1440, seconds: 1.6, cut: true },
    { type: 'photo', src: 'media/15.jpg', thumb: 'media/15-s.jpg', w: 810, h: 1440, seconds: 1.3, cut: true },
    { type: 'photo', src: 'media/16.jpg', thumb: 'media/16-s.jpg', w: 810, h: 1440, seconds: 2.4, cut: true },
    { type: 'photo', src: 'media/17.jpg', thumb: 'media/17-s.jpg', w: 1440, h: 810, seconds: 0.8, cut: true, gallery: false },
    { type: 'photo', src: 'media/18.jpg', thumb: 'media/18-s.jpg', w: 1440, h: 810, seconds: 0.8, cut: true },
    { type: 'photo', src: 'media/19.jpg', thumb: 'media/19-s.jpg', w: 1440, h: 810, seconds: 0.9, cut: true, gallery: false },
    { type: 'video', src: 'media/20.mp4', poster: 'media/20.jpg', w: 1280, h: 720, seconds: 2.65 },
    { type: 'photo', src: 'media/21.jpg', thumb: 'media/21-s.jpg', w: 1440, h: 810, seconds: 3.4 },
    { type: 'photo', src: 'media/22.jpg', thumb: 'media/22-s.jpg', w: 1440, h: 810, seconds: 3.4 },
    { type: 'photo', src: 'media/23.jpg', thumb: 'media/23-s.jpg', w: 810, h: 1440, seconds: 1.3, cut: true },
    { type: 'photo', src: 'media/24.jpg', thumb: 'media/24-s.jpg', w: 810, h: 1440, seconds: 1.6, cut: true, gallery: false },
    { type: 'photo', src: 'media/25.jpg', thumb: 'media/25-s.jpg', w: 1440, h: 810, seconds: 3.4 },

    { type: 'poem', id: 'ishq' },
    { type: 'photo', src: 'media/26.jpg', thumb: 'media/26-s.jpg', w: 1440, h: 810, seconds: 3.4 },
    { type: 'photo', src: 'media/27.jpg', thumb: 'media/27-s.jpg', w: 1440, h: 810, seconds: 1.2, cut: true },
    { type: 'photo', src: 'media/28.jpg', thumb: 'media/28-s.jpg', w: 1440, h: 810, seconds: 1.0, cut: true, gallery: false },
    { type: 'photo', src: 'media/29.jpg', thumb: 'media/29-s.jpg', w: 1440, h: 810, seconds: 1.2, cut: true, gallery: false },
    { type: 'photo', src: 'media/30.jpg', thumb: 'media/30-s.jpg', w: 810, h: 1440, seconds: 3.0 },
    { type: 'photo', src: 'media/31.jpg', thumb: 'media/31-s.jpg', w: 810, h: 1440, seconds: 1.6, cut: true },
    { type: 'video', src: 'media/32.mp4', poster: 'media/32.jpg', w: 720, h: 1280, seconds: 2.38 },
    { type: 'photo', src: 'media/33.jpg', thumb: 'media/33-s.jpg', w: 1440, h: 810, seconds: 3.4 },
    { type: 'photo', src: 'media/34.jpg', thumb: 'media/34-s.jpg', w: 1440, h: 811, seconds: 1.2, cut: true },
    { type: 'photo', src: 'media/35.jpg', thumb: 'media/35-s.jpg', w: 810, h: 1440, seconds: 1.0, cut: true, gallery: false },
    { type: 'photo', src: 'media/36.jpg', thumb: 'media/36-s.jpg', w: 1440, h: 810, seconds: 1.0, cut: true, gallery: false },
    { type: 'photo', src: 'media/37.jpg', thumb: 'media/37-s.jpg', w: 1440, h: 810, seconds: 3.0, cut: true },
    { type: 'video', src: 'media/38.mp4', poster: 'media/38.jpg', w: 720, h: 1280, seconds: 2.78 },

    { type: 'poem', id: 'aankhen' },
    { type: 'photo', src: 'media/39.jpg', thumb: 'media/39-s.jpg', w: 810, h: 1440, seconds: 2.8 },
    { type: 'photo', src: 'media/40.jpg', thumb: 'media/40-s.jpg', w: 810, h: 1440, seconds: 2.4 },
    { type: 'photo', src: 'media/41.jpg', thumb: 'media/41-s.jpg', w: 810, h: 1440, seconds: 3.4 },
    { type: 'photo', src: 'media/42.jpg', thumb: 'media/42-s.jpg', w: 1081, h: 1440, seconds: 4.2 },
    { type: 'photo', src: 'media/43.jpg', thumb: 'media/43-s.jpg', w: 810, h: 1440, seconds: 3.2 },
    { type: 'video', src: 'media/44.mp4', poster: 'media/44.jpg', w: 1280, h: 720, seconds: 4.25 },
    { type: 'photo', src: 'media/45.jpg', thumb: 'media/45-s.jpg', w: 810, h: 1440, seconds: 1.4, cut: true },
    { type: 'photo', src: 'media/46.jpg', thumb: 'media/46-s.jpg', w: 810, h: 1440, seconds: 1.0, cut: true, gallery: false },
    { type: 'photo', src: 'media/47.jpg', thumb: 'media/47-s.jpg', w: 810, h: 1440, seconds: 1.0, cut: true, gallery: false },
    { type: 'photo', src: 'media/48.jpg', thumb: 'media/48-s.jpg', w: 810, h: 1440, seconds: 1.4, cut: true },
    { type: 'photo', src: 'media/49.jpg', thumb: 'media/49-s.jpg', w: 1440, h: 810, seconds: 2.8 },
    { type: 'photo', src: 'media/50.jpg', thumb: 'media/50-s.jpg', w: 810, h: 1440, seconds: 3.2 },
    { type: 'photo', src: 'media/51.jpg', thumb: 'media/51-s.jpg', w: 810, h: 1440, seconds: 1.6, cut: true },
    { type: 'video', src: 'media/52.mp4', poster: 'media/52.jpg', w: 1280, h: 720, seconds: 3.35 },
    { type: 'photo', src: 'media/53.jpg', thumb: 'media/53-s.jpg', w: 810, h: 1440, seconds: 2.8 },
    { type: 'photo', src: 'media/54.jpg', thumb: 'media/54-s.jpg', w: 810, h: 1440, seconds: 1.6, cut: true },

    { type: 'poem', id: 'gulab' },
    { type: 'photo', src: 'media/55.jpg', thumb: 'media/55-s.jpg', w: 1440, h: 810, seconds: 2.8 },
    { type: 'photo', src: 'media/56.jpg', thumb: 'media/56-s.jpg', w: 1080, h: 1440, seconds: 1.2, cut: true },
    { type: 'photo', src: 'media/57.jpg', thumb: 'media/57-s.jpg', w: 1080, h: 1440, seconds: 1.2, cut: true, gallery: false },
    { type: 'photo', src: 'media/58.jpg', thumb: 'media/58-s.jpg', w: 1080, h: 1440, seconds: 1.6, cut: true },
    { type: 'photo', src: 'media/59.jpg', thumb: 'media/59-s.jpg', w: 1440, h: 1080, seconds: 3.0 },
    { type: 'photo', src: 'media/60.jpg', thumb: 'media/60-s.jpg', w: 1080, h: 1440, seconds: 2.8 },
    { type: 'photo', src: 'media/61.jpg', thumb: 'media/61-s.jpg', w: 1080, h: 1440, seconds: 3.4 },
    { type: 'photo', src: 'media/62.jpg', thumb: 'media/62-s.jpg', w: 1080, h: 1440, seconds: 1.6, cut: true },
    { type: 'photo', src: 'media/63.jpg', thumb: 'media/63-s.jpg', w: 1080, h: 1440, seconds: 1.6, cut: true },
    { type: 'photo', src: 'media/64.jpg', thumb: 'media/64-s.jpg', w: 1080, h: 1440, seconds: 3.6 },
    { type: 'photo', src: 'media/65.jpg', thumb: 'media/65-s.jpg', w: 1080, h: 1440, seconds: 2.2 },
    { type: 'photo', src: 'media/66.jpg', thumb: 'media/66-s.jpg', w: 1080, h: 1440, seconds: 1.0, cut: true, gallery: false },
    { type: 'photo', src: 'media/67.jpg', thumb: 'media/67-s.jpg', w: 1080, h: 1440, seconds: 1.0, cut: true },
    { type: 'photo', src: 'media/68.jpg', thumb: 'media/68-s.jpg', w: 1080, h: 1440, seconds: 1.4, cut: true },
    { type: 'photo', src: 'media/69.jpg', thumb: 'media/69-s.jpg', w: 1080, h: 1440, seconds: 2.6 },
    { type: 'photo', src: 'media/70.jpg', thumb: 'media/70-s.jpg', w: 1080, h: 1440, seconds: 1.4, cut: true, gallery: false },
    { type: 'photo', src: 'media/71.jpg', thumb: 'media/71-s.jpg', w: 1440, h: 1080, seconds: 3.4 },
    { type: 'photo', src: 'media/72.jpg', thumb: 'media/72-s.jpg', w: 1080, h: 1440, seconds: 2.6 },
    { type: 'photo', src: 'media/73.jpg', thumb: 'media/73-s.jpg', w: 1079, h: 1440, seconds: 2.4 },
    { type: 'video', src: 'media/74.mp4', poster: 'media/74.jpg', w: 720, h: 1280, seconds: 4.15 },

    { type: 'poem', id: 'inteha' },
    { type: 'video', src: 'media/75.mp4', poster: 'media/75.jpg', w: 720, h: 1280, seconds: 4.35 },
    { type: 'video', src: 'media/76.mp4', poster: 'media/76.jpg', w: 720, h: 1280, seconds: 1.65, cut: true },
    { type: 'photo', src: 'media/77.jpg', thumb: 'media/77-s.jpg', w: 810, h: 1440, seconds: 3.0 },
    { type: 'photo', src: 'media/78.jpg', thumb: 'media/78-s.jpg', w: 810, h: 1440, seconds: 1.4, cut: true },
    { type: 'video', src: 'media/79.mp4', poster: 'media/79.jpg', w: 1280, h: 720, seconds: 3.25 },
    { type: 'photo', src: 'media/80.jpg', thumb: 'media/80-s.jpg', w: 810, h: 1440, seconds: 0.9, cut: true, gallery: false },
    { type: 'photo', src: 'media/81.jpg', thumb: 'media/81-s.jpg', w: 810, h: 1440, seconds: 4.6 },
    { type: 'photo', src: 'media/82.jpg', thumb: 'media/82-s.jpg', w: 810, h: 1440, seconds: 3.2 },
    { type: 'video', src: 'media/83.mp4', poster: 'media/83.jpg', w: 720, h: 1280, seconds: 3.45 },
  ]
};
