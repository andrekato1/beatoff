/**
 * Verified historical archive datasets for the first two official JLR community editions:
 * - Beatoff #1: Open Theme (JLR Beat-Off, Feb–Mar 2025, 9 entries)
 * - Beatoff #2: Duality (JamLuRu #2, Jul–Aug 2025, 12 entries)
 *
 * Returning artists are unified by canonical displayName so their profiles span both editions.
 */

export type ArchiveCommentInput = {
  author: string | null;
  body: string;
};

export type ArchiveEntryInput = {
  placement: number;
  title: string;
  teamName: string;
  members: string[];
  youtubeId: string;
  ytTitle: string;
  ytChannel: string;
  embeddable: boolean;
  notes: string;
  overall: number;
  scores: Record<string, number>;
  comments: ArchiveCommentInput[];
};

export type ArchiveEditionInput = {
  number: number;
  slug: string;
  theme: string;
  description: string;
  rules: string;
  posterUrl?: string | null;
  posterTitle?: string | null;
  posterArtist?: string | null;
  posterArtistUrl?: string | null;
  announcedAt: string;
  submissionsOpenAt: string;
  submissionsCloseAt: string;
  votingOpenAt: string;
  votingCloseAt: string;
  resultsPublishedAt: string;
  criteria: { name: string; description: string; weight: number }[];
  entries: ArchiveEntryInput[];
};

export const ARCHIVE_EDITIONS: ArchiveEditionInput[] = [
  {
    number: 1,
    slug: "beatoff-1",
    theme: "Open Theme",
    description:
      "JLR Beat-Off — our very first original music-making event. Solo or with collaborators, no restrictions or required prompts: just make a full original song.",
    rules:
      "Create a full original song—solo or with collaborators. No time limits and no required prompts. Upload to YouTube as a public video before the deadline.",
    announcedAt: "2025-02-10T19:47:00Z",
    submissionsOpenAt: "2025-02-10T19:47:00Z",
    submissionsCloseAt: "2025-02-24T15:00:00Z",
    votingOpenAt: "2025-02-24T15:00:00Z",
    votingCloseAt: "2025-03-01T23:59:00Z",
    resultsPublishedAt: "2025-03-02T03:32:00Z",
    criteria: [
      {
        name: "Originality",
        description: "Creativity and uniqueness of the song.",
        weight: 1,
      },
      {
        name: "Composition",
        description: "Melody, structure, and musical ideas.",
        weight: 1,
      },
      {
        name: "Performance",
        description: "Playing, singing, or overall execution.",
        weight: 1,
      },
      {
        name: "Production/Mix",
        description: "How well the track is mixed/mastered.",
        weight: 1,
      },
      {
        name: "Overall Enjoyment",
        description: "The final impression and replayability.",
        weight: 1,
      },
    ],
    entries: [
      {
        placement: 1,
        title: "風を切る日々 (Days that cut through the wind)",
        teamName: "Skuff 5T, Cheezee, kiwi 4T & LGN",
        members: ["Skuff 5T", "Cheezee", "kiwi 4T", "LGN"],
        youtubeId: "gKplrV5lnHk",
        ytTitle: "風を切る日々 (kaze wo kiru hibi)",
        ytChannel: "Skuff",
        embeddable: true,
        notes: "",
        overall: 4.49,
        scores: {
          Originality: 4,
          Composition: 4.54,
          Performance: 4.65,
          "Production/Mix": 4.62,
          "Overall Enjoyment": 4.62,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "This song represents the hard and studied work of someone passionate and at the same time the urgency to show it and share it.\nIt reminds me of a character from a music anime but I don’t remember her name... but it doesn’t matter",
          },
          {
            author: null,
            body: "So good... seriously, can we marry? This is god tier I can definitely hear either Kessoku or another type of band play this kind of stuff sounds awesome!! You guys did great really love it! Didn’t know skuff composed like this that was definitely a shock personally",
          },
          {
            author: null,
            body: "there’s no way this doesn’t win lmao, it’s great, you guys cooked hard",
          },
          {
            author: null,
            body: "The best mixing in the Beat-Off and another one of my favorites. Team skuff really cooked with this one. It needs vocals. I somehow felt like the guitar was just noodling a lot throughout the song. Nonetheless every part is very clean.",
          },
          {
            author: null,
            body: "I love you Skuff",
          },
          {
            author: null,
            body: "BTR season 2 opening song leaked\nI’ll b hiring LGN to mix my instrumental guitar music around 2026, cheeeeeeeeze and skuff to help me write drumsz n guita (rel or faak)\nsometimes the guitar didn’t feel very distinct (like the other instruments covered it up) but besides that it sounds very well made 😊",
          },
          {
            author: null,
            body: "A group project certainly delivers 🔥🔥 I could also tell that much effort was put into this song based on how well the instruments mixed together as well as the wonderful melody. This could be the spotlight XD",
          },
          {
            author: null,
            body: "this is really kessoku style I like it so much!",
          },
          {
            author: null,
            body: "BRO literally slap some lyrics on this and it’s basically another outro song for bocchi the rock. Exceptional performance and composition and well structured. Love that classic shift up in pitch too that you see in a lot of jpop songs. Overall these guys cooked.",
          },
          {
            author: null,
            body: "HOW",
          },
          {
            author: null,
            body: "I have nothing to say, (*continues saying) this song looks just straight out of Bocchi the Rock. original, melodic and has a great catchy riff. I’d love to know how it would sound with some japanese lyrics.",
          },
        ],
      },
      {
        placement: 2,
        title: "Tröghet",
        teamName: "Erikk",
        members: ["Erikk"],
        youtubeId: "cOW483kqiY0",
        ytTitle: "Tröghet",
        ytChannel: "Erikk",
        embeddable: true,
        notes: "Also uploaded with a full companion video: https://www.youtube.com/watch?v=vb5mtpoQQ6g",
        overall: 4.13,
        scores: {
          Originality: 4.34,
          Composition: 4.07,
          Performance: 4.28,
          "Production/Mix": 3.9,
          "Overall Enjoyment": 4.07,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Daaaamn, I didn’t know talented artists like this existed.\nYou cooked, served, ate and left no crumbs",
          },
          {
            author: null,
            body: "Sounds really funky, really nice but the chord progression could definitely change a bit, I can’t point anything else sounds great!",
          },
          {
            author: null,
            body: "bass so tasty I could eat it mmmmmmmm",
          },
          {
            author: null,
            body: "I fw this HEavy",
          },
          {
            author: null,
            body: "Rating this from a composer’s perspective, I’m not gonna lie, I’m very proud. I really hadn’t finished a full song before this and am just happy it sounds okay.",
          },
          {
            author: null,
            body: "Really awesome song, was expecting for the video with all the comments",
          },
          {
            author: null,
            body: "very cozy, pretty nice, I believe the mixing could have some work but still",
          },
          {
            author: null,
            body: "very chill vibes, just felt repetitive and didn’t feel much of a change throughout the song",
          },
          {
            author: null,
            body: "Very nice song",
          },
          {
            author: null,
            body: "The idea of the song was great. Writing & composition was unique too. I would say I’m quite impressed!",
          },
          {
            author: null,
            body: "Yeah this is a banger. Very creative and especially that 2nd part. Gives off slow anime music vibes idk how to describe it.",
          },
          {
            author: null,
            body: "I really like this especially the first part with the synth",
          },
          {
            author: null,
            body: "Banger track, Erikk is a monster! 💪",
          },
          {
            author: null,
            body: "original, very creative and well played. Loved how it turned in the second half, and how the synth really carries the emotion. I enjoyed it very much.",
          },
          {
            author: null,
            body: "I like the melody in the second half, and everything is really cleanly done, nice job 😊",
          },
        ],
      },
      {
        placement: 3,
        title: "Green Sparks",
        teamName: "Ryo_\\\\",
        members: ["Ryo_\\\\"],
        youtubeId: "oVfe17RLTCA",
        ytTitle: '"Green Sparks" by Vadim',
        ytChannel: "HitoriGtAc",
        embeddable: true,
        notes: "Guitar TAB video: https://www.youtube.com/watch?v=lJoGcdyr1-c",
        overall: 3.8,
        scores: {
          Originality: 4.03,
          Composition: 3.83,
          Performance: 4.21,
          "Production/Mix": 3.17,
          "Overall Enjoyment": 3.76,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "I loved the organic and warm sound. It gives you room to imagine different musical accompaniments and transport yourself to different landscapes.\nThis song calls you to go out, to feel the wind, to take your companions with you to who knows where",
          },
          {
            author: null,
            body: "I’m a sucker for acoustic stuff... this is great!! Love the chord progression and melody also great finger style!!",
          },
          {
            author: null,
            body: "I fuck with this but it could use a better recording",
          },
          {
            author: null,
            body: "I love fingerstyle and this composition. It feels unfair to compare a piece like this to the other fully mixed songs but oh well. I really liked the time signature change, really passionate playing. Good job.",
          },
          {
            author: null,
            body: "Sincerely my favorite so far, for being just a guitar it’s really pleasant maybe some effects could make it feel whole or fuller but I really like it!",
          },
          {
            author: null,
            body: "yay acoustic, for a first composition sounds real nice",
          },
          {
            author: null,
            body: "ending was meh but the rest of the song was very unique I’d say, also good guitar playing 👍",
          },
          {
            author: null,
            body: "Very nice song.",
          },
          {
            author: null,
            body: "A year of guitar and bro is already 10 times better than me 😭 This was a great song, very likely inspired but it’s absolutely fire anyway! The guitarist also went to show his raw skills so that’s a plus. I say 4/5.",
          },
          {
            author: null,
            body: "For a first composition, it’s really impressive how much was accomplished. There were def some slight issues with the performance (timing) so I had to lower the score a little. Besides that the song overall was pretty cool.",
          },
          {
            author: null,
            body: "i wana to listen to it again",
          },
          {
            author: null,
            body: "get this man a mic and an interface right now",
          },
          {
            author: null,
            body: "I really liked the change of pace when the strumming begins",
          },
          {
            author: null,
            body: "I love acoustic, I think your song really stands out in that way, very cool stuff",
          },
        ],
      },
      {
        placement: 4,
        title: "Rakun Riffage",
        teamName: "Joffa",
        members: ["Joffa"],
        youtubeId: "XpkbnX3bqMc",
        ytTitle: "Rakun Riffage",
        ytChannel: "Joffa",
        embeddable: false,
        notes: "",
        overall: 3.79,
        scores: {
          Originality: 3.72,
          Composition: 3.69,
          Performance: 4.31,
          "Production/Mix": 3.69,
          "Overall Enjoyment": 3.52,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Lots of energy and rage but once the beast is tamed you can see its true colors.",
          },
          {
            author: null,
            body: "Old metal is always great... im not the biggest fan of shredding upon shredding, slow melodic and heavy stuff is more my thing but tastes aside this is great, sounds heavy!!!",
          },
          {
            author: null,
            body: "too boomer for my taste, cool song tho",
          },
          {
            author: null,
            body: "hell yea",
          },
          {
            author: null,
            body: "Another one of my favorites. I love metal and this one really slaps. It’s very chaotic and that is definitely by a big plus in my eyes. Riffs go crazy. Love the guitar harmonies, rythms, tempo changes and ofc the bass.",
          },
          {
            author: null,
            body: "Its messy and chaotic in a good way",
          },
          {
            author: null,
            body: "The mixing sounds very nostalgic to me for some reason",
          },
          {
            author: null,
            body: "played rlly well, it’s just that some parts do not flow into the next sections at all - the music gives off rhythm game vibes tho lowkey",
          },
          {
            author: null,
            body: "Very nice song.",
          },
          {
            author: null,
            body: "Hold up. His writing is this FIRE?!?! ✍️🔥🔥🔥 My only comment would be that the chaos in this song was THE good one.",
          },
          {
            author: null,
            body: "From what I heard so far, this gotta be the craziest song yet. The structure of the song is kinda messy but from the name ‘rakun riffage’ I guess that was intended. Overall the riffs are played really well, and I could hear every note easily. The wah pedal was also being abused pretty hard. Unfortunately it’s not something I would normally listen to but still a very impressive composition.",
          },
          {
            author: null,
            body: "you cooked 🔥",
          },
          {
            author: null,
            body: "Speed is fun",
          },
          {
            author: null,
            body: "powerfull, creative, and most important to me, fun to listen. I’d genuinely put this on my Spotify playlist",
          },
        ],
      },
      {
        placement: 5,
        title: "parasitism",
        teamName: "Poky & Aura",
        members: ["Poky", "Aura"],
        youtubeId: "EKRno1cxlQE",
        ytTitle: "parasitism (demo)",
        ytChannel: "aura",
        embeddable: true,
        notes: "",
        overall: 3.76,
        scores: {
          Originality: 4.24,
          Composition: 3.79,
          Performance: 3.9,
          "Production/Mix": 3.38,
          "Overall Enjoyment": 3.48,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "It is true that creativity has no limits and day after day and songs like this remind me of that.",
          },
          {
            author: null,
            body: "I think there’s too much reverb on the vocals and it’s drowning them.",
          },
          {
            author: null,
            body: "the audio is clipping so hard, this is so emo that emomega can not out emo this, also great mv",
          },
          {
            author: null,
            body: "just wished the reverb was tweaked a bit different bcs it caused some clipping",
          },
          {
            author: null,
            body: "The vocals really fit perfectly. This one quickly became my favorite Beat-Off. Pokytos and Aura really cooked and should be proud.",
          },
          {
            author: null,
            body: "despite its flaws, I can’t describe how much I like this... if only the mixing/production wasn’t rushed...",
          },
          {
            author: null,
            body: 'couldn’t hear the vocals at all, just felt like background "ghost noises", and the song felt the same all throughout. good try though :3',
          },
          {
            author: null,
            body: "Very nice song.",
          },
          {
            author: null,
            body: "This song contains so much feelings that a dumbass like me could never understand. But those are there and the effort those 2 madlads put in were more than enough to make anyone feel it. Props to these 2 dudes 🔥✍️",
          },
          {
            author: null,
            body: "This is the most unique thing I’ve ever seen! amazing!",
          },
          {
            author: null,
            body: "This is a song I would listen to when I feel sadge. Cuz when the acoustic guitar comes at the end its lowkey gives u a sense of replenishment. Overall this song is executed really well and serves its purpose. The 2 phases of the song are just really pleasant to listen to as well. Once again very goated submission. The guy on the swing while the lights are flickering are also just great for really sending the message of this song.",
          },
          {
            author: null,
            body: "(Judging based on the version on YT)\nI’m in the living room while the band plays me their song, but the singer is trapped in the bathroom (That’s why she starts crying at 2:30)",
          },
          {
            author: null,
            body: 'I love shoegaze, it has a GREAT potential, but it needs to be better mixed. I know the "Indistinguishable lyrics" are a thing in shoegaze and Dream pop, adding depth to the ethereal feeling but it need to be worked here. tho I see a great song, I liked how it sounds',
          },
        ],
      },
      {
        placement: 6,
        title: "Doubt",
        teamName: "Domadla",
        members: ["Domadla"],
        youtubeId: "drOLLwromPo",
        ytTitle: "Doubt by Domadla",
        ytChannel: "Domadla",
        embeddable: true,
        notes: "",
        overall: 3.71,
        scores: {
          Originality: 3.66,
          Composition: 3.69,
          Performance: 3.86,
          "Production/Mix": 3.72,
          "Overall Enjoyment": 3.62,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "This song reminds me that one of the best experiences in a band has been letting creativity flow during a jam, allowing each member to unfold and infuse the essence of each one",
          },
          {
            author: null,
            body: "The little spaces are nice I like that alot, sounds pretty much like tuyu, rythm guitar is also great but idk if it’s just me but it sounds a bit out of tune? Like the bends",
          },
          {
            author: null,
            body: "tune your guitar bro sob sob sob",
          },
          {
            author: null,
            body: "This is good. The drums sound a little awkward at times and the guitar sometimes sounds a little out of tune(?). It’s short, sweet and fairly simple. I like it. I can hear the tuyu inspiration. I like the rhythms.",
          },
          {
            author: null,
            body: "It does accomplishes to sounds like a tuyu inspired song.",
          },
          {
            author: null,
            body: "I love you Domadla",
          },
          {
            author: null,
            body: "definitely tuyu. And for a first song this is very far from bad.",
          },
          {
            author: null,
            body: "Insane for a first song, I can really hear the tuyu coming from it lol. altho some parts in the middle were just repeating without much meaning and some parts falling flat, I could really feel the energy coming out from the song!",
          },
          {
            author: null,
            body: "Very nice song.",
          },
          {
            author: null,
            body: "First thing off, Dom my boy must have forgot to tune his guitar 😭😭😭 Anyway, the layout is a bit bizarre but good enough I guess. The mixing is fine but could use a bit more effort. But the PLAY was great!",
          },
          {
            author: null,
            body: "Yeah im definitely feeling the tuyu elements in this song. The composition is creative and sounds nice but unfortunately the guitar is out of tune (which I dont know if thats intended but it doesnt match with the tune of the rhythm which makes it sound unpleasant for me). Nice take on a tuyu inspired song tho. Also again for a first composition its very impressive",
          },
          {
            author: null,
            body: "Tune your guitar dom :catdespair:",
          },
          {
            author: null,
            body: "Idk if the guitar tuning was intentional, but when you get used to listen it’s a really great song, yeah I’d add this to my playlist",
          },
        ],
      },
      {
        placement: 7,
        title: "RAIN WOMAN",
        teamName: "Whubblz",
        members: ["Whubblz"],
        youtubeId: "RDP8EUVtdus",
        ytTitle: "RAIN WOMAN - QUETZAL",
        ytChannel: "Quetzal",
        embeddable: true,
        notes: "",
        overall: 3.53,
        scores: {
          Originality: 3.66,
          Composition: 3.24,
          Performance: 3.9,
          "Production/Mix": 3.83,
          "Overall Enjoyment": 3.03,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Absolute cinema. I was immediately drawn into the atmosphere of the song and the video. It really makes you appreciate each of the musical elements and how the ideas were slowly blending together.",
          },
          {
            author: null,
            body: "The drum beat repeats itself over and over and over it kinda get tiring imo asides from that the guitars sounds awesome! Good job",
          },
          {
            author: null,
            body: "idk kinda gets boring after a while I see the vision tho",
          },
          {
            author: null,
            body: "My second favorite Beat-Off. The atmosphere is really cool and the visuals fit perfectly. Every sound works together seamlessly, probably the best out of any in the Beat-Off",
          },
          {
            author: null,
            body: "Really nice ambience on the song, this might be a personal preference but I feel like it’s missing some type of break or a different part because it is kind of repetitive.",
          },
          {
            author: null,
            body: "wild west aah song, not my type of music but it’s cool nonetheless",
          },
          {
            author: null,
            body: "cool for the first 20 seconds, sounds the same for the rest of the song",
          },
          {
            author: null,
            body: "Very nice song.",
          },
          {
            author: null,
            body: "It may be because I don’t roll with this genre (which I don’t know what it is) so I can’t give a good comment. The emotion I got from this song is a bit complex, which is a good thing. The choice of some sounds weirdly fit with the song XD I kinda like this one honestly!",
          },
          {
            author: null,
            body: "It def gives off like boss battle aura. I feel like the entire song except the end is a bit repetitive which lowers the creativity and composition of the song for me. The other criterion were great tho. Also the video was very cool but unfortunately that doesnt really contribute to the score",
          },
          {
            author: null,
            body: "It delivers the thrilling atmosphere very well. Also, I loved the solo, changing the mood to a more violent vibe, all this combined to The Lighthouse visuals is a really good experience. overall a great song!",
          },
        ],
      },
      {
        placement: 8,
        title: "Cloudy",
        teamName: "Omega",
        members: ["Omega"],
        youtubeId: "qu6ioChhtes",
        ytTitle: "Cloudy",
        ytChannel: "ミユ・リミ / miyu rimi",
        embeddable: true,
        notes: "",
        overall: 3.45,
        scores: {
          Originality: 3.83,
          Composition: 3.69,
          Performance: 3.1,
          "Production/Mix": 3.31,
          "Overall Enjoyment": 3.31,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "The most gentle and genuine sound. It reminds me that a person’s art speaks for them",
          },
          {
            author: null,
            body: "Based omega song... sounds amazing as always! The drums are awesome on this one also love that slow ish part!!",
          },
          {
            author: null,
            body: "Really liked the musical ideas for this one. I liked the riffs and the structure was good. I liked the guitar tone and the vibe of this one.",
          },
          {
            author: null,
            body: "cute song, bro has very cool tunes",
          },
          {
            author: null,
            body: "mostly good, got confusing at the end section tho..",
          },
          {
            author: null,
            body: "Very nice song.",
          },
          {
            author: null,
            body: "Carrying the whole song with the guitar was quite a bold move, but the guitarist certainly did his job. The melody was really interesting and unique, same can be said for the layout. The song would be much better with more suitable percussion and better guitar tone clarity.",
          },
          {
            author: null,
            body: "Theres a really wide range of chord progressions used and alot of tempo changes in a small amount of time, but I think it overall works well. Sometimes the muted notes werent really muted. Other than that very solid.",
          },
          {
            author: null,
            body: "cool song and idea but needs to be cleaner ngl",
          },
          {
            author: null,
            body: "I feel like this song has an identity crisis, it really has no idea of what it wants to be, it has kind of chill lo-fi vibes, but the drums and bass never let it be a chill song, makes me wonder which direction this was trying to go.",
          },
          {
            author: null,
            body: "Out of all the songs submitted this one was the only one I could actually remember the melody for, and I love chill songs too 🔥",
          },
        ],
      },
      {
        placement: 9,
        title: "Insomania",
        teamName: "Mavcloud",
        members: ["Mavcloud"],
        youtubeId: "ThP4c7Ts7as",
        ytTitle: "Insomania",
        ytChannel: "Mavcloud",
        embeddable: false,
        notes: "",
        overall: 3.33,
        scores: {
          Originality: 3.76,
          Composition: 3.69,
          Performance: 3.41,
          "Production/Mix": 2.55,
          "Overall Enjoyment": 3.24,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Ironic that a calm composition has random and unexpected elements, like life itself.\nMy mind feels calm as the song takes care of imbuing anxiety",
          },
          {
            author: null,
            body: "Lacks a bit of mixing and the tone could be a bit less fuzzy or muddy but it does feel like insomnia! The singing is also so groovy sounds great!\nthis goes so hard but god the mix brings it down a ton, with a proper recording this could be insane",
          },
          {
            author: null,
            body: "Wish the vocals were a little louder but it was on a phone I really like it",
          },
          {
            author: null,
            body: "I liked the musical ideas but there really are limits to what you can do with just a phone. I liked the riffs and chords but think they could’ve been arranged a little differently. Guitar go crazy.",
          },
          {
            author: null,
            body: "yet another cozy song, very nice too. If only it was properly recorded 😭",
          },
          {
            author: null,
            body: "some parts felt repetitive, vocals were too quiet and ended up sounding like muffles, but the instrument playing was gud!!!",
          },
          {
            author: null,
            body: "Very nice song.",
          },
          {
            author: null,
            body: "The guitar riffs were really good and certainly showed the skills! Not only that, the instruments and tone were beautifully well-picked. Only downside is that it lacks too much percussion even if the composer intended to lack it.",
          },
          {
            author: null,
            body: "Very chill song and gives me tuyu vibes. Unfortunately I cant really hear the singing and the guitar in the beginning is a discombobulated (mainly timing). The solo is cool tho. The composition itself is nice and pretty creative.",
          },
          {
            author: null,
            body: "I like the ideas on the song, but it needs to be better mixed, and the lack of bass and drums (for most parts of the song) can be felt very hard too.\nit has potential to be something great",
          },
        ],
      },
    ],
  },
  {
    number: 2,
    slug: "beatoff-2",
    theme: "Duality",
    posterUrl: "/posters/beatoff-2.jpg",
    posterTitle: "JamLuRu #2 — Duality",
    posterArtist: "Omega (@omegafumo_)",
    posterArtistUrl: "https://x.com/omegafumo_",
    description:
      "JamLuRu #2 — Duality. Explore two contrasting ideas in any form: emotion, energy, sound design, or lyrics. Hosted with the Summer ’25 JamLuRu Awards.",
    rules:
      "Use of AI in any form results in disqualification (synthesized voicebanks like SynthV are allowed; AI-cloned vocals of real people are not). All submitted work must be created entirely by you and your listed teammates. No minimum or maximum duration, but entries should feel like complete musical ideas. Upload to YouTube as a public video by the deadline.",
    announcedAt: "2025-07-07T03:46:00Z",
    submissionsOpenAt: "2025-07-30T00:00:00Z",
    submissionsCloseAt: "2025-08-04T17:00:00Z",
    votingOpenAt: "2025-08-04T18:00:00Z",
    votingCloseAt: "2025-08-09T00:00:00Z",
    resultsPublishedAt: "2025-08-09T18:00:00Z",
    criteria: [
      {
        name: "Theme Expression",
        description: "How clearly and well the song conveys the concept of duality.",
        weight: 1,
      },
      {
        name: "Composition",
        description: "Melody, structure, and musical ideas.",
        weight: 1,
      },
      {
        name: "Performance",
        description: "Playing, singing, or overall execution.",
        weight: 1,
      },
      {
        name: "Production/Mix",
        description: "How well the track is mixed/mastered.",
        weight: 1,
      },
      {
        name: "Overall Enjoyment",
        description: "The final impression and replayability.",
        weight: 1,
      },
    ],
    entries: [
      {
        placement: 1,
        title: "Super-Nater Radical",
        teamName: "Dragincody & Xavier",
        members: ["Dragincody", "Xavier"],
        youtubeId: "ZuiyKYWwB5Q",
        ytTitle: "[DEMO] Super Nater-Radical (feat. Kasane Teto)",
        ytChannel: "Jayden Elnas",
        embeddable: true,
        notes: "",
        overall: 4.47,
        scores: {
          "Theme Expression": 4.32,
          Composition: 4.64,
          Performance: 4.48,
          "Production/Mix": 4.44,
          "Overall Enjoyment": 4.48,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Dancing, singing, vibing and defeating my deepest fears. All in one song",
          },
          {
            author: null,
            body: "That's so good, i need this on Spotify. Also Chorus is amazing",
          },
          {
            author: null,
            body: "This song cooked so hard, goated video too, good job",
          },
          {
            author: null,
            body: "I think the song needs some form of instrumental hook or melody, but that might just be my listening taste - I liked everything else about this song.",
          },
          {
            author: null,
            body: "BRO IS LITERALLY SO GOATED WTF. The tension and release are so good in this song. The vocal phrasing is tasteful, and the instrumentation is top tier.",
          },
          {
            author: null,
            body: "fire\n\ni mean i have a different mixing style so take it with a grain of salt but i just felt the drums were too loud. pretty awesome composition though, catchy hook, nice transitions. !",
          },
          {
            author: null,
            body: "Ahhh it's so catchy~ love it! Love the changes in styles. But yet it's so cohesive!",
          },
          {
            author: null,
            body: "Its like the rare occasions made a teto song. very unique and I liked that there was a explanation for the lyrics which was a nice touch. very catchy I wouldn't mind playing this in my car but wouldn't go actively searching it myself.",
          },
          {
            author: null,
            body: "very catchy and fun song, love the feeling of every section",
          },
          {
            author: null,
            body: "Super radical!! I love this so much. The songwriting is so clean, I don't know how to describe it but it feels \"professional\". The only reason I didn't give you a five on duality is because the instrumental itself didn't have enough contrasting ideas.",
          },
          {
            author: null,
            body: "theres always a time for firsts, this is actually good for yhe FIRST TIME TOO. love how the lyrics can be relatable too ;>",
          },
          {
            author: null,
            body: "The drums are very crisp with a fun composition. lyrics are actually catchy too. The production is the best one I've heard here and so many great details for the transitions. My favorite one here.",
          },
          {
            author: null,
            body: "Relatable",
          },
          {
            author: null,
            body: "Sounds like something Jamie Paige would make and I fw that heavily. I'd definitely add this to my personal playlist",
          },
          {
            author: null,
            body: "I'm proud to be friends with Cody 🥹",
          },
          {
            author: null,
            body: "ted 🥖",
          },
          {
            author: null,
            body: "Everything sounds super well-made and enjoyable, but I feel like the duality is mostly only present in the lyrics, while the melodies and instruments don't present much. Imma give bros 5/5 in other stats though because TETOOOO",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "the chorus is very catchy, it's super fun to listen to",
          },
          {
            author: null,
            body: "Teto",
          },
          {
            author: null,
            body: 'You are CHEATING! Teto is just... too powerful!! Like, brooo you deployed her like an ultra weapon of mass adorableness and it WORKED. Nyahaha~\n\nBut fr-fr, the lyriics hit so hard it probs left a little mark on me. Knight in shining armor but hurting inside? Mood. Deep mood.\n\nBut fr-fr-fr?? This is NOT "good for a first," this is just good, periodt. Gonna be singing "super nater-radical power up!!" every time I change outfits now, I see you. I HEAR you. Marvelous~!!',
          },
          {
            author: null,
            body: "Funny lyrics, nice mixing too, kasane teto.",
          },
        ],
      },
      {
        placement: 2,
        title: "Acting",
        teamName: "Erikk",
        members: ["Erikk"],
        youtubeId: "EMJvlfvG9XM",
        ytTitle: "Acting",
        ytChannel: "Erikk",
        embeddable: true,
        notes: "",
        overall: 4.3,
        scores: {
          "Theme Expression": 4.4,
          Composition: 4.24,
          Performance: 4.36,
          "Production/Mix": 4.24,
          "Overall Enjoyment": 4.24,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Erikk? More like absolutely Epikk\nThis is the kind of songs I listen for any moment (I wasn’t expecting the second part tho)",
          },
          {
            author: null,
            body: "That's really cool!",
          },
          {
            author: null,
            body: "Bro cooked so hard, so glad you actually downloaded fl mobile, crazy good arrangement",
          },
          {
            author: null,
            body: "The sounds of all the instruments were really nice, and the song was well structured, and I can't complain about the vocals either.",
          },
          {
            author: null,
            body: "the fl mobile special",
          },
          {
            author: null,
            body: "The mobile struggle is real but he still cooked 🔥",
          },
          {
            author: null,
            body: "Solid song though the switch feels a little too contrasting. It is great overall, though I feel like the change into the acoustic part felt a little too jarring, almost as if it were two separate songs compiled into one. The singing over the acoustic part could be improved a bit, though the message is there. It is a little difficult to make out what is exactly being sung. Even so, it is very raw, and honestly, that is a really nice touch here. Great use of musical ideas though.",
          },
          {
            author: null,
            body: "holy FUCK that drum in was crazy my jaw dropped LMAO\n\nINSANE !",
          },
          {
            author: null,
            body: "In a cave.... WITH A BOX OF SCRAPS 😭😭😭",
          },
          {
            author: null,
            body: "Dude sounds epic for using a mobile DAW",
          },
          {
            author: null,
            body: "this track reminds of like snail house and a artist I like miraie. I like the edition of the acoustic part it reminds of oasis a bit.",
          },
          {
            author: null,
            body: "its gooooddd,, love the sudden shift like.. i imagine it, the vocalist stop playing his guitar, taking a deep breath before finally singing his heart out.. saur good for something na gawa lang rin sa phoneee,, loveitt",
          },
          {
            author: null,
            body: "The intro sounds really catchy and the singing at the end ties it nicely :)",
          },
          {
            author: null,
            body: "Iron man built his suit with a box of scraps trapped in a cave, and Erikk did the same thing, MY BOY IS SO GOATEDDDDDDDDD",
          },
          {
            author: null,
            body: "I gave bro all 5 because who wouldn't do that for this song 😭 THIS MAN COOKED ON A PHONE AND HE STILL IMPRESSES someone please get him a new PC!!!!!",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "Very impressive considering it was made on a phone lmao",
          },
          {
            author: null,
            body: "This was nicely done even with limitations.",
          },
        ],
      },
      {
        placement: 3,
        title: "Still Holding On",
        teamName: "Ziptie",
        members: ["Omega", "Gintoki", "itzumi", "wabisabiko"],
        youtubeId: "yh8orUrbSDg",
        ytTitle: "Ziptie - Still Holding On (Original song made for Jamluru)",
        ytChannel: "ミユ・リミ / miyu rimi",
        embeddable: true,
        notes: "",
        overall: 4.16,
        scores: {
          "Theme Expression": 3.68,
          Composition: 4.59,
          Performance: 4.09,
          "Production/Mix": 4.18,
          "Overall Enjoyment": 4.27,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "This is a gem\nOne of the biggest fears I’ve encountered over the years is losing the memories of people I knew who are no longer with me",
          },
          {
            author: null,
            body: "Its a PEAK, SERIOUSLY!! Vocal is amazing, guitar also, and duality is good! 10/10 ,my favourite",
          },
          {
            author: null,
            body: "The song was composed well. For the performance, there were some sections where some of the parts felt out of time.",
          },
          {
            author: null,
            body: "This needs to win for... Reasons...",
          },
          {
            author: null,
            body: "What an enjoyable song!",
          },
          {
            author: null,
            body: "Very nice vocals fits the yorushika thing they we're going for.",
          },
          {
            author: null,
            body: "Love it!! I can feel the melancholy of lamenting a relationship that ended too soon.",
          },
          {
            author: null,
            body: "ITS SOOOOO GOOOODDD,, mix of love and other feelingss,, its a mixed emotion where you can feel it too, not kind of confused mix feeling, but a feeling one by one by also at the same time?? YALL GET IT??? I LOVEEEEEEEE ITTTTT.",
          },
          {
            author: null,
            body: "it was pretty good but sometimes the lead guitar felt off. literally kessoku band but bocchi plays happy sounding leads. The rhythm guitar was very nice and it made me want to learn it.",
          },
          {
            author: null,
            body: "Great singing and of course my GOAT Omega is balling 😭",
          },
          {
            author: null,
            body: "The guitars could use some works, there's a lot of timing issues, and some missed notes. Other than that, the arrangment is great.",
          },
          {
            author: null,
            body: "The song overall is very good and very fitting for the theme! The composition is fire, the mixing is well-made, and the vocal is sung by a real human. What kinda confuses me though is the drums that sometimes make things go unexpectedly.",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "very complete song",
          },
          {
            author: null,
            body: "peak.",
          },
        ],
      },
      {
        placement: 4,
        title: "Summer Solace",
        teamName: "AlnicoGC (Takkun)",
        members: ["AlnicoGC"],
        youtubeId: "G1k8XKb9usc",
        ytTitle: "AlnicoGC - Summer Solace",
        ytChannel: "AlnicoGC",
        embeddable: true,
        notes: "",
        overall: 4.01,
        scores: {
          "Theme Expression": 3.52,
          Composition: 4.04,
          Performance: 4.36,
          "Production/Mix": 4.2,
          "Overall Enjoyment": 3.92,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "This is a song I’d definitely like to play in a festival (if I still was in school T.T) Marvelous!",
          },
          {
            author: null,
            body: "Very chill and beautiful melody",
          },
          {
            author: null,
            body: "I really like this song, mixed great and arranged well, pop off bro",
          },
          {
            author: null,
            body: "I liked the clean and heavy sections on their own, but when listening to them in context I thought the transition between these sections wasn't quite there - like moving between them felt a bit too random. I think maybe if the drums were more upfront and loud when going into and during the heavier sections, the song would've felt more cohesive. Other than that part about the drums, I think the song was mixed and mastered well.",
          },
          {
            author: null,
            body: "This is so clean love it 🔥",
          },
          {
            author: null,
            body: "Very interesting. Love the outro and variety of ideas. Chords are dope too but tone is amazing.",
          },
          {
            author: null,
            body: "SUPER solid",
          },
          {
            author: null,
            body: "Love the production! Very tight drums",
          },
          {
            author: null,
            body: "Love some of the riffs, very catchy!",
          },
          {
            author: null,
            body: "Sounds like an OST for the final episode of an anime. Wouldn't put this on repeat but it had very clear mixing since you can clearly hear all the instruments clearly. The song itself had nice riffs and melody but not enough to make me like it on the first listen sadly. A vocal track on this might make me rate it higher.",
          },
          {
            author: null,
            body: "I really liked the main melodies of this song, felt very emotional. The contrasting sections are well done, especially with how powerful the chorus feels.",
          },
          {
            author: null,
            body: "Sounds like a J-rock song I would have in my playlist, good job! I think the idea of the song switching to halftime for the chorus is good but I still would've liked to see even more contrast between the chorus and verse. That is why I didn't give a higher score in the duality criteria.",
          },
          {
            author: null,
            body: 'i love the title, "summer solace", i imagine this like in summer vacation where we\'re alone to ourselves, no school and shit. but even with the feeling of loneliness in your own room, you still have a feeling of comfort, comfort of being alone? of having peace? who knows.',
          },
          {
            author: null,
            body: "This song shares similar vibes as Japanese indie music, and personally I love the way the guitar progressively gets more intense, really captures the duality! Great song!",
          },
          {
            author: null,
            body: "Absolute cinema, everything is executed really well",
          },
          {
            author: null,
            body: "this yellow 🟡",
          },
          {
            author: null,
            body: "The duality in this song is subtle but very noticeable when the listeners can feel it, so I think it's quite cool! Besides that, mixing is flawless and the melodies are ALL really enjoyable to listen to. There are a few timing mistakes though, but overall this song is quite fitting.",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "very nice chords",
          },
          {
            author: null,
            body: "This one totally scratched my brain juuust right, fuhihi~! You said you just wrote what sounded good to you and didn’t care about anything else, and it shows!,… The tones were so tasty I could lick my screen!! Totally felt that J-rock blood. YES, chef!! You didn’t try to win but you won me over so hard, you really cooked here.",
          },
          {
            author: null,
            body: "Very cool song structure, i liked the lead guitar part and the short section towards the end of the song.",
          },
        ],
      },
      {
        placement: 5,
        title: "My Personal Sleep Paralysis Demon",
        teamName: "Levi & Dragincody",
        members: ["Levi", "Dragincody"],
        youtubeId: "JOmHagHwSj0",
        ytTitle: "My Personal Sleep Paralysis Demon - demo",
        ytChannel: "Levi Dawn",
        embeddable: true,
        notes: "",
        overall: 3.91,
        scores: {
          "Theme Expression": 3.96,
          Composition: 3.88,
          Performance: 4.21,
          "Production/Mix": 3.83,
          "Overall Enjoyment": 3.67,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "I’m glad this contest brings together all the talented people on the internet. This was stunning X.X",
          },
          {
            author: null,
            body: "Very love it ,so Peak!",
          },
          {
            author: null,
            body: "its a cool song, very chaotic",
          },
          {
            author: null,
            body: "Interesting idea, though I could not really understand the singer too well. On screen lyrics might have been helpful. There is duality though I didn't feel it was as bold as it could be. The first half was different vs the last half, though it seems like it repeats afterwards. Nothing wrong with that though theme wise, it stays a little stagnant.",
          },
          {
            author: null,
            body: "I want more of the drums in my ear",
          },
          {
            author: null,
            body: "I can feel the hard work put into this unfortunately not something I can appreciate enough.",
          },
          {
            author: null,
            body: "Loved this!! It's very industrial, I like it. I wish the best to you and your wrist!!",
          },
          {
            author: null,
            body: "its gooodd, love the meaning of da song tooo",
          },
          {
            author: null,
            body: "Spinning teto",
          },
          {
            author: null,
            body: "The guitar at the start is really good :D Id add this to my personal playlist",
          },
          {
            author: null,
            body: "The melody and arrangement are INSANE!!!!!!! This song delivered a mysterious & atmospherically chill vibe with everything it had, which resulted in the emotions coming at me like splashes of water: solid and powerful. I have a good feeling about this one!",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "more teto",
          },
          {
            author: null,
            body: "only thing is Teto’s tuning could use just a teensy bit of polish,, but even then it still slaps so hard it’s basically goated with the sauce~",
          },
          {
            author: null,
            body: "damn.",
          },
        ],
      },
      {
        placement: 6,
        title: "Behind the grin",
        teamName: "NauticalShrimp",
        members: ["NauticalShrimp"],
        youtubeId: "PQ2RtD_bcRU",
        ytTitle: "B.T.G.",
        ytChannel: "Nautical_Shrimp",
        embeddable: true,
        notes: "",
        overall: 3.88,
        scores: {
          "Theme Expression": 3.04,
          Composition: 4.16,
          Performance: 4.32,
          "Production/Mix": 3.8,
          "Overall Enjoyment": 4.08,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Composed and recorded it in the same day? And on top of that it is amazing T.T",
          },
          {
            author: null,
            body: "How tf you wrote it in 4 hours?! That's amazing!! Very, very love it)",
          },
          {
            author: null,
            body: "this is a cool song, I like the guitars a lot",
          },
          {
            author: null,
            body: "The song was well structured around catchy guitar phrases. I liked the tone of the bass, but in the sections where the guitars were less energetic, I think the bass was too loud and prominent. Personally I didn't really like the tone of the guitars, but that's just my opinion.",
          },
          {
            author: null,
            body: "Simply peak.",
          },
          {
            author: null,
            body: "Very interesting idea for sure. Some bits are a little off performance wise, and the ideas could flow a little better, though the mix is stellar. Pleased with this listen.",
          },
          {
            author: null,
            body: "crazy work for 4 hrs whjat theh ell bro awesome\n\ncatchy chorus guitar hook :o that transition at like around 1:20ish from chorus to interlude felt a bit iffy though, but to be fair you only had 4 hrs lol",
          },
          {
            author: null,
            body: "The bass is awesome! The overall mix is abit crowded but very enjoyable non the less",
          },
          {
            author: null,
            body: "Yeah nothing to say for this on except that I like that with how little time they had to make this song it was very well done.",
          },
          {
            author: null,
            body: "I can't believe you made this banger in four hours! The ideas may be simple but the way they are expanded upon and executed showcases your incredible sense. This is one of my favs, good job! Unfortunately, I couldn't hear much duality which is why I've given a lower score in that criteria.",
          },
          {
            author: null,
            body: "its good",
          },
          {
            author: null,
            body: "Very bizarre beat but i lowkey fw it. Going into my playlist :D",
          },
          {
            author: null,
            body: "I AM B.T.G.! This is a REALLY good math rock song, this melody was stuck in my head, and this bass tone scratches my brain. But the only duality theme you hear in this song is that one guitar plays lead and the other rhythm 😭",
          },
          {
            author: null,
            body: "First of all, I must say this song is a banger 🔥 The melody is super jumbled (in a way that I love), the instruments are satisfying to the ear, and the efforts the writer put into this is a huge plus to me. The duality theme is audible in a way that's not too hard to notice, but still requires focus. One of the instruments must have sounded kinda out of sync or something idk i might be stupid. Overall, this song has some insane values to it!",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "very cool song especially with multiple elements at once",
          },
          {
            author: null,
            body: "amazing work for something written in 4 hours. The slow parts shifting into the riff parts are amazing too",
          },
        ],
      },
      {
        placement: 7,
        title: "Koharu Rikka’s No Show",
        teamName: "JoJoe",
        members: ["JoJoe"],
        youtubeId: "AESAT32aA3M",
        ytTitle: "Koharu Rikka’s No Show",
        ytChannel: "jojoe",
        embeddable: true,
        notes: "",
        overall: 3.87,
        scores: {
          "Theme Expression": 2.96,
          Composition: 4.2,
          Performance: 4.16,
          "Production/Mix": 3.84,
          "Overall Enjoyment": 4.2,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Jojoe’s submission. NO WAY! Sansan Jojoe Days",
          },
          {
            author: null,
            body: "Holy shit! K-on 3S opening. That's absolutely cinema, i want listen it again!",
          },
          {
            author: null,
            body: "One of my favorites, I like how it sounds kinda like popipa, also that break in the middle was hillarious",
          },
          {
            author: null,
            body: "Really solid song here. Has a strong Kessoku Band influence. Couldn't really make out the duality theme here as it stays a little stagnant throughout, though the ideas are very tasteful. The mix is amazing though. Playing is also locked in and tight.",
          },
          {
            author: null,
            body: "this feels like the intro from mdud lol",
          },
          {
            author: null,
            body: "Its rough around the edges but I really liked the composition and vocal tone!",
          },
          {
            author: null,
            body: "I swear this sounds like a song I used to listen to I just can't remember the name. Very Distortion-like for me very cheerful. ok I remember now its like san san days by spira spica. I wouldn't know how much it represents the theme since I don't understand Japanese so captions or a lyric dump would've been nice.",
          },
          {
            author: null,
            body: "Great submission! This is definitely The Peggies coded, I love it. You say in your video description not to listen to the lyrics too hard but if I don't, I don't know what to rate your song on the duality criteria. I've given you a three for neutral.",
          },
          {
            author: null,
            body: "its good, i can imagine it using it as anime op now lol, loveit",
          },
          {
            author: null,
            body: "This song i just enjoyed a lot and it reminds me of poppin party. I didn't really hear that much duality but I just enjoyed this a lot.",
          },
          {
            author: null,
            body: "Very cool 8 bit intro. Insane singing :D",
          },
          {
            author: null,
            body: "There's no lyrics to read/translate, and I couldn't get the duality from the instrumentals alone, but that aside, it's a really good song",
          },
          {
            author: null,
            body: "I have no idea if I can rate the duality or not because the song is in Japanese, I guess the video could've used some subtitles, but I'm sure it's there so I'll give it a 3. Now I have to be honest: the song sounds super great and super cute! Melody is amazing, vocal is adorable, and all the other things make this song quite a decent banger!",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: 'the talking part kinda reminds me of "Ime-chan wants to be a Guitar Hero" from Ime44. Very fun song to listen to, the chorus is stuck in my head lol',
          },
          {
            author: null,
            body: "Making singing voicebanks actually talk is really hard...~\n But as it is that part comes like a flashbang in the middle of an otherwise great song.",
          },
          {
            author: null,
            body: "Nice feel from the song.",
          },
        ],
      },
      {
        placement: 8,
        title: "Bulalakaw (Shooting Star)",
        teamName: "Domadla & Fightinnnn",
        members: ["Domadla", "Fightinnnn"],
        youtubeId: "ujD9KcofTSY",
        ytTitle: "Bulalakaw (Shooting Star) ft. Kasane Teto [Original Song]",
        ytChannel: "Domadla",
        embeddable: true,
        notes: "",
        overall: 3.79,
        scores: {
          "Theme Expression": 3.92,
          Composition: 3.76,
          Performance: 3.92,
          "Production/Mix": 4.04,
          "Overall Enjoyment": 3.32,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "A song that helps overcome hesitation and fill you up with encouragement / Let your light shine shooting star",
          },
          {
            author: null,
            body: "I wish it was a bit less dissonant",
          },
          {
            author: null,
            body: "This song had a strong theme of disorientation from this duality, which was clear from the use of interesting chord progressions, especially the use of a 3 bar chord progression for the hook. I think using acoustic drums for the heavier bridge would've sounded better.",
          },
          {
            author: null,
            body: "The ideas are rich, and it is mainly there, though the vocals are a little jarring. The chords are also interesting, though they could be adjusted to flow better. I understand their usage, though the way they play out is a little odd. Some minor changes in the progression could probably help it flow a little better while sticking to the contrasting theme it aims to build.",
          },
          {
            author: null,
            body: "tangina ang daming pinoy dito",
          },
          {
            author: null,
            body: "GOAT 🐐",
          },
          {
            author: null,
            body: "Im all for wacky harmony, but I think if you'd double down on the wacky harmony the chorus's would sound more intentional. I see the crazy potential, nice work!",
          },
          {
            author: null,
            body: "Gotta glaze dom ngl.",
          },
          {
            author: null,
            body: "This was a banger, I loved the heavy bridge. The chorus was a bit dissonant, it gave a kind of psychadelic feel which I don't know if you were going for. Overall, I love it, good job.",
          },
          {
            author: null,
            body: "love the meaning of da songgg",
          },
          {
            author: null,
            body: "I love the guitar in this song! It's very reminiscent of JP guitarists which is a big plus for me personally :D",
          },
          {
            author: null,
            body: "The different key between the instruments and the vocal really misled me the entire song, to the point that I thought it sounded good, and it really is good XD. The instruments and mixing are insanely well-made, almost studio-quality actually! And Teto singing in Filipino makes the song even cooler. This take's quite interesting!",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "i wonder how well teto is actually pronouncing stuff",
          },
          {
            author: null,
            body: "the heavier part goes hard and the contrast between the cleaner parts is really cool.",
          },
        ],
      },
      {
        placement: 9,
        title: "Rekindling the Flame of Victory",
        teamName: "Koyomi, Dragincody & Angel Cartel",
        members: ["Koyomi", "Dragincody", "Angel Cartel"],
        youtubeId: "NxtrMG2Hwl0",
        ytTitle: "Rekindling the Flame of Victory",
        ytChannel: "Koyomi",
        embeddable: true,
        notes: "",
        overall: 3.63,
        scores: {
          "Theme Expression": 3.4,
          Composition: 3.84,
          Performance: 3.76,
          "Production/Mix": 4.08,
          "Overall Enjoyment": 3.08,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Once the final battle is over, the night covers everything around me, the path becomes clearer and the only light I see is from the flame of my victory",
          },
          {
            author: null,
            body: "Very cool game soundtrack)",
          },
          {
            author: null,
            body: "I wish it was longer ngl, great orchestration tho",
          },
          {
            author: null,
            body: "I liked the main melody in this piece, and I thought the transition out of the string section was really well executed. Personally, I think the crescendo at the end may have been a little too loud.",
          },
          {
            author: null,
            body: "So fucking good. Needs to be longer pls. The chords used are so tasteful and the overall instrumentation is amazing. That crescendo + slight accelerando really did tie it all together, with that section locking in the duality theme. Took me back to when I used to sing with my college symphony. One of my favorite songs despite not having vocals, which is what I usually listen to.",
          },
          {
            author: null,
            body: "NEED MORE 👿👿👿",
          },
          {
            author: null,
            body: "Something I'd hear in httyd. Very nice composition but definitely shines for being in the moment type of thing.",
          },
          {
            author: null,
            body: "Love the orchestral sound. I can see a lost adventurer rediscovering his passion and by the end of the piece, he sets out on a new journey. I want to know what happens next, it ended on such a cliffhanger!!",
          },
          {
            author: null,
            body: "its good for game intro, maybe a journey game is good for it too, like those games with stories",
          },
          {
            author: null,
            body: "Sounds like a movie soundtrack",
          },
          {
            author: null,
            body: "This piece feels like being able to get a sip of that fridge water at 3 am after successfully sneaking past your parents! Very refreshing xD",
          },
          {
            author: null,
            body: "To me, this song felt like a march to the main stage, and when you got there, it's over. I also didn't had a lot of memorable moments from this song, which I think it's an important very factor on classical music.",
          },
          {
            author: null,
            body: "Quite a unique take compared to what I've been listening to so far, and that's a compliment! I quite like the theme and progression of the song, and it was mixed quite well too. The duality is very noticeable as the whole song is a rollercoaster of emotions. I would be quite happy if this one gets the crown!",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "sounds like game music",
          },
          {
            author: null,
            body: "Aah, really beautiful score. I only wish it were longer.... Sounds like it could be in Genshin Impact.",
          },
          {
            author: null,
            body: "Could easily fit into a RPG game OST",
          },
        ],
      },
      {
        placement: 10,
        title: "Manufactured Fragility",
        teamName: "XylO",
        members: ["XylO"],
        youtubeId: "nnBEf-K9jZQ",
        ytTitle: "Manufactured Fragility feat. Hatsune Miku [JamLuRu #2 - Duality]",
        ytChannel: "XyIO",
        embeddable: true,
        notes: "",
        overall: 3.62,
        scores: {
          "Theme Expression": 3.68,
          Composition: 3.72,
          Performance: 3.72,
          "Production/Mix": 3.68,
          "Overall Enjoyment": 3.32,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "Even the strongest mind can have its weakest moment in the dark. This song managed to embody that feeling",
          },
          {
            author: null,
            body: "I don't know the lyrics so I can't judge the binary, but the melody is interesting",
          },
          {
            author: null,
            body: "The lead synth is too loud and overpowers the vocals, so it was hard to hear the vocals - the synth on its own sounds great though.",
          },
          {
            author: null,
            body: "Solid ideas though the singing is kinda drowned out and the theme stays stagnant. I can't really feel the change. Pretty cool song though. Has potential.",
          },
          {
            author: null,
            body: "RELEASE THE TRANSLATION!!!",
          },
          {
            author: null,
            body: "Really reminds me of early vocaloid! Nice work",
          },
          {
            author: null,
            body: "very nice use of miku, I love the fact it feels very tohou.",
          },
          {
            author: null,
            body: "Drums go hard. Miku go hard. This song goes hard. Really apocalyptic vibes.",
          },
          {
            author: null,
            body: "for something that is a second timer, this is actually goooodd",
          },
          {
            author: null,
            body: "great drums and fun rhythm in the sections",
          },
          {
            author: null,
            body: "Typa thing you discover when browsing indie games/youtube video. :D The idea of representing duality by making some parts structured while making others chaotic is a great approach to this concept! Very unique beat, I love it!",
          },
          {
            author: null,
            body: "This lead is REALLY catchy, I've been humming this lead melody every now and then.",
          },
          {
            author: null,
            body: "Hold up... his writing is THIS fire?!?!? 🔥🔥🔥 First of all, MIKU!!! Second of all, the whole song sounds super dope, super heavy & powerful, I love it. Third of all, MIKU!!! I really like this song's duality concept too. Very solid, well-made song.",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "miku this time",
          },
          {
            author: null,
            body: "for a second original song it sounds really well done",
          },
        ],
      },
      {
        placement: 11,
        title: "Mars Winds",
        teamName: "Ryo_\\\\",
        members: ["Ryo_\\\\"],
        youtubeId: "Sa2D9SCVM_E",
        ytTitle: "Mars Winds - Original Guitar Composition",
        ytChannel: "HitoriGtAc",
        embeddable: true,
        notes: "",
        overall: 3.54,
        scores: {
          "Theme Expression": 3.68,
          Composition: 4.24,
          Performance: 3.96,
          "Production/Mix": 2.32,
          "Overall Enjoyment": 3.48,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "The instrumental compositions are getting even more creative OMG!!!",
          },
          {
            author: null,
            body: "PLEASE get a mic bro this is so good but the audio quality :sob:",
          },
          {
            author: null,
            body: "The theme was expressed very well - I think the use of percussion in particular made sections in this song contrast. There was some interesting and memorable melodies too, maybe these could've been repeated a bit more.",
          },
          {
            author: null,
            body: "That groove was NEFARIOUS ! ! ! 🔥🔥🔥",
          },
          {
            author: null,
            body: "Great playing and very enjoyable. Even though the quality could be better, the acoustic ringing in the room by itself sounds really calm and comforting. Really like the vibe of it. Melodies, chord structure, and phrases are interesting and harmonically rich.",
          },
          {
            author: null,
            body: "GET THIS MAN A MIC 😭😭😭",
          },
          {
            author: null,
            body: "Someone get this guy a recording studio! I loved the composition",
          },
          {
            author: null,
            body: "Very Marcin like for me, something I'd hear in a medieval show or monologue. If it was recorded on something better that would be very nice. The composition is definitely the most unique so far. As for replayability I personally would just use this as a BGM or something.",
          },
          {
            author: null,
            body: "It's hard to believe that you've been playing the guitar for less than two years. You are amazing, truly. Keep it up!!",
          },
          {
            author: null,
            body: "mhmm,, its good",
          },
          {
            author: null,
            body: "Everything is so good, just needs better recording. They deserve recording equipment.",
          },
          {
            author: null,
            body: "The guitar-playing is very impressive, I like how some parts are more intense than others, but the song doesn't get messy or jumbled at all! I look forward to seeing you improve even more in the future :D!",
          },
          {
            author: null,
            body: "Recording aside, this is a really good song, and doing everything in one take is super impressive, even if it's not perfect. My only critique being that I couldn't get a sense on what's duality was supposed to mean on this song. Anyways, amazing job Ryo, I'm sure youre going to become even better 💪",
          },
          {
            author: null,
            body: "Okay, this song has such crazy composition I love it so much! The theme is very noticeable through sheer playing and arrangement, and the skills the performer has on his guitar is good enough. I hope someone sends that man a recording rig and a new camera, and I'd love it if this song gets covered by Jose :D",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "Very talented playing",
          },
          {
            author: null,
            body: "skillz 4 days",
          },
          {
            author: null,
            body: "I really enjoyed the chords, the overall song progression is  cool too, my only complaint being, the camera angle is a bit awkward",
          },
        ],
      },
      {
        placement: 12,
        title: "Good-Bad News",
        teamName: "Mavcloud",
        members: ["Mavcloud"],
        youtubeId: "qA6PRP-Wz8A",
        ytTitle: "Good-Bad News",
        ytChannel: "Mavcloud",
        embeddable: false,
        notes: "",
        overall: 3.13,
        scores: {
          "Theme Expression": 3.72,
          Composition: 3.4,
          Performance: 3.16,
          "Production/Mix": 2.6,
          "Overall Enjoyment": 2.76,
        },
        comments: [
          {
            author: "JoseLuRu",
            body: "And here I am wondering why this isn’t in my spotify playlist yet\nI call to introspection and clear up my doubts",
          },
          {
            author: null,
            body: "Nice ideas, though when the singing comes in, I can't really understand a lot to create a theme. It also feels a little off vs the rest of the song. The playing is good though the ideas don't feel too coherent. The mix could be improved, as the instruments sound a little drowned out overall.",
          },
          {
            author: null,
            body: "With the right mix this could be my favorite",
          },
          {
            author: null,
            body: "Nice work!",
          },
          {
            author: null,
            body: "definitely the best submission at displaying duality so far however as a song I didn't enjoy this much.",
          },
          {
            author: null,
            body: "I understand this was your first time using a DAW and I think you did great considering this. I loved the musical ideas and the guitar. Also loved the moody vibe. great work!!",
          },
          {
            author: null,
            body: "its okay",
          },
          {
            author: null,
            body: "Just wasn't for me but its has good composition ideas",
          },
          {
            author: null,
            body: "I've never really listened to Chon so i have no idea what their style of music is, but I fw the melody in this song anyways <3",
          },
          {
            author: null,
            body: "🤘",
          },
          {
            author: null,
            body: "I would be in love with this song had it been given a bit more effort. I have to be honest though, the guitars sound insanely solid and cool, mixing is also spot on. I wish the producer put a bit more time into the vocal, correcting timing issues, and adding some more percussions, that would've made me give this song an instant 25/25.",
          },
          {
            author: null,
            body: "Really nice song!",
          },
          {
            author: null,
            body: "nice guitar lines",
          },
          {
            author: null,
            body: "Really nice guitar playing, there was some effort on the singing and mixing too, nice work.",
          },
        ],
      },
    ],
  },
];
