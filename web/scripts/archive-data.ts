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
  community?: string | null;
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
  // --- Rat Cave community archive editions (#5, #6, #7) ---
  {
    number: 5,
    slug: "beatoff-5",
    theme: "Sad Teto Slop",
    community: "Rat Cave",
    description:
      "The first Rat Cave BeatOff — an unofficial community event inspired by JoseLuRu's Beat-Offs. Teams were assigned to write an original song on the wheel-picked theme “Sad Teto Slop”, with an optional second solo entry.",
    rules:
      "Make an original song matching the theme “Sad Teto Slop” with your assigned team (optional second solo submission allowed). No generative AI (lyrics or audio). Scored 0–5 across five equal-weight categories.",
    announcedAt: "2025-12-20T18:00:00Z",
    submissionsOpenAt: "2025-12-20T18:00:00Z",
    submissionsCloseAt: "2026-01-11T22:00:00Z",
    votingOpenAt: "2026-01-12T19:00:00Z",
    votingCloseAt: "2026-01-17T23:59:00Z",
    resultsPublishedAt: "2026-01-18T18:00:00Z",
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
        name: "Theme execution",
        description: "How well the song executes the theme.",
        weight: 1,
      },
      {
        name: "Production/Mix",
        description: "How well the track is recorded, mixed and mastered.",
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
        title: "Sad Teto Sloppy",
        teamName: "Erikk (DJ Slopper)",
        members: ["Erikk"],
        youtubeId: "d3zB8int5QY",
        ytTitle: "\"Sad Teto Sloppy\" - Original Song by 'DJ Slopper' feat. Kasane Teto",
        ytChannel: "Erikk",
        embeddable: true,
        notes: "Solo submission by Erikk as DJ Slopper.",
        overall: 4.54,
        scores: {
          Originality: 4.77,
          Composition: 4.46,
          "Theme execution": 4.35,
          "Production/Mix": 4.77,
          "Overall Enjoyment": 4.54,
        },
        comments: [
          {
            author: null,
            body: "Erih likes to pinch a lot",
          },
          {
            author: null,
            body: "Hella",
          },
          {
            author: null,
            body: "Lesgooo TetoSlop diss track! I’m waiting for the response. This fire",
          },
          {
            author: null,
            body: "It feels like a joke but hits just as hard as the others lol. Amazing song.",
          },
          {
            author: null,
            body: "Peak",
          },
          {
            author: null,
            body: "this is peak slop (cool guitar solo btw)",
          },
          {
            author: null,
            body: "DJ SLOPPA",
          },
          {
            author: null,
            body: "Yes",
          },
          {
            author: null,
            body: "very teto very slop DJ sloppy sweep",
          },
          {
            author: null,
            body: "Absolute cinema 💀🤞🤫💔😭🍪😔😩🍋🤧😛😇😭👿😈☝️\nBaka baka baka\nNani ga koko made anata o ugokasu no?\n(uugookaasuu noo)\nMichi naru sekai e tobitatsu\nKibou nose\nBaka baka baka\nHoka ni yaru koto madamada arun ja nai?\n(taakuusaann noo)\nNaite waratte okoru koto\nMakasete ne!\nWatashi no iro ni shite ageru",
          },
          {
            author: null,
            body: "DDDDDJ SLOPPA ON THE MIX",
          },
          {
            author: null,
            body: "why is it actually good, the guitar solo is crazy good slop",
          },
          {
            author: null,
            body: "Very nice song!",
          },
          {
            author: null,
            body: "Dj sloppa ftw",
          },
          {
            author: null,
            body: "Surprisingly a banger. It is lowkey well written. The theme feels off at first but the more i listen to it, it sound still somewhat sad i think (other than the last part). I will give this a 7/10",
          },
          {
            author: null,
            body: "man🐴",
          },
          {
            author: null,
            body: "talking teto ain't real:",
          },
          {
            author: null,
            body: "This one was a surprise among the other tetoslop songs",
          },
          {
            author: null,
            body: "amazing.",
          },
          {
            author: null,
            body: "fits the theme",
          },
          {
            author: null,
            body: "I really liked this as a joke song",
          },
          {
            author: null,
            body: "DJ SLOPPER ON THE BEAT",
          },
        ],
      },
      {
        placement: 2,
        title: "OUT OF TIME",
        teamName: "Cheezee, venvn & Skuff 5T",
        members: ["Cheezee", "venvn", "Skuff 5T"],
        youtubeId: "_2WcoF2TkTY",
        ytTitle: "OUT OF TIME (w/ @Cheezeeeee & @Skuff5T) ft. Kasane Teto",
        ytChannel: "venvn",
        embeddable: true,
        notes:
          "Team 1 · Composition, Mix/Master, Guitar & Drums: Cheezee · MV, Art, Lyrics & SynthV: venvn · Piano & Bass: Skuff 5T.",
        overall: 4.5,
        scores: {
          Originality: 4.12,
          Composition: 4.5,
          "Theme execution": 4.42,
          "Production/Mix": 4.5,
          "Overall Enjoyment": 4.62,
        },
        comments: [
          {
            author: null,
            body: "I'm sorry, I'll just say it, this is my favorite song from the competition. I only wish it was longer.",
          },
          {
            author: null,
            body: "Ngl The Epstien version is better, this mf Skuff always ruined the fun man, fuck that bitch ass",
          },
          {
            author: null,
            body: "Teto whisper into full voice is ear candy big dawg. Holy mix",
          },
          {
            author: null,
            body: "Short and sweet! Breathy teto is always a vibe",
          },
          {
            author: null,
            body: "Should’ve went for the Epstein version 🥀",
          },
          {
            author: null,
            body: "I enjoyed listening to this a lot. It totally encapsulated the theme and the the feel was really cool. Good job!",
          },
          {
            author: null,
            body: "Og lyrics better",
          },
          {
            author: null,
            body: "The vocals are either too breathy, or drowned, no inbetween",
          },
          {
            author: null,
            body: "I know skuff likes them longer so this must be a real shame to him",
          },
          {
            author: null,
            body: "Not long enough",
          },
          {
            author: null,
            body: "I love it but it’s just yorushika with Teto in it lowk 😭✌️Pretty breathy Teto voice and very relaxing (guitars are nice too)",
          },
          {
            author: null,
            body: "might be best vocal melody out of the bunch",
          },
          {
            author: null,
            body: "pretty clean western sounding pop, needs to be longer",
          },
          {
            author: null,
            body: "Could be longer like madihh",
          },
          {
            author: null,
            body: "Please make this peak longer 😭",
          },
          {
            author: null,
            body: "Its tuff, the chorus is nice but the verse its kinda bland. Overall i give 7.5/10",
          },
          {
            author: null,
            body: "Ronaldo and Messi .·´¯`(>▂<)´¯`·.",
          },
          {
            author: null,
            body: "Liked the vocal harmonies, very rich sounding. The drums need more work, but the other instruments are produced well.",
          },
          {
            author: null,
            body: "honestly IF skuff permitted the brainrot lyrics it would be 5 points for lyrics",
          },
          {
            author: null,
            body: "The lyrics on this hits hard, the guitars towards the end sound really nice. Very well mixed. I wish the song was longer...",
          },
          {
            author: null,
            body: "U guys should release goddamn",
          },
          {
            author: null,
            body: "Love this a lot. It sounds like something Yorushika would do (to some extent). Everything is on point",
          },
          {
            author: null,
            body: "very calming song",
          },
          {
            author: null,
            body: "too short imo but really cute music video",
          },
          {
            author: null,
            body: "certified banger and hood classic but needs to be longer",
          },
        ],
      },
      {
        placement: 3,
        title: "uhmmm uhhh",
        teamName: "5 am decisions",
        members: ["khalil", "kiwi 4T", "Omega"],
        youtubeId: "HSeKqdWjk2Y",
        ytTitle: 'VEVO - 5 am decisions (team 3): "uhmmm uhhh" (OFFICIAL MUSIC VIDEO)',
        ytChannel: "itzumi",
        embeddable: true,
        notes:
          "Team 3 · khalil (bass, drums, mix), kiwi 4T (lyrics, chords, mathrock section), Omega (lead guitar, piano, brass section).",
        overall: 4.38,
        scores: {
          Originality: 4.04,
          Composition: 4.46,
          "Theme execution": 4.38,
          "Production/Mix": 4.5,
          "Overall Enjoyment": 4.35,
        },
        comments: [
          {
            author: null,
            body: "Nice J-rock ballad type shi. Highkirkenuinely fw this.",
          },
          {
            author: null,
            body: "Holy solo and pinch big dawg",
          },
          {
            author: null,
            body: "hell ya on the choruses! they feels very anthemic",
          },
          {
            author: null,
            body: "Nice search history and browser, also fire",
          },
          {
            author: null,
            body: "Overall nice composition. No real complaints, instead it just felt like the only special or unique thing was the feel change near the ending.",
          },
          {
            author: null,
            body: "Horrible",
          },
          {
            author: null,
            body: "Could have better stereo separation on the guitars",
          },
          {
            author: null,
            body: "truly a masterpiece that has a little bit of everything (I had fun and loss sleep making this)",
          },
          {
            author: null,
            body: "The main vocal gets kinda lost in the mix at the higher energy parts (and not enough sax :( )",
          },
          {
            author: null,
            body: "Is this mygo inspired 😭 just say you couldn't pay an artists 💔\n\nSo I really liked the breathy vocals you gave Teto and that change up in 4:00 on the guitar vibe caught me off guard 😭",
          },
          {
            author: null,
            body: "Peak mv",
          },
          {
            author: null,
            body: "THE SAX IS THE SECRET WEAPON I NEED MORE SAX",
          },
          {
            author: null,
            body: "Very nice song!",
          },
          {
            author: null,
            body: "The math rock section was really nice but the transition to it could've been a bit better, and the sax part was pretty lacking in the melodic department it felt like it took spotlight and still remained in a supporting context.",
          },
          {
            author: null,
            body: "Very good. I liked the melody and the vibe of the song. Overall a solid 9/10",
          },
          {
            author: null,
            body: "wow",
          },
          {
            author: null,
            body: "Mix needs more work (outside of guitars, those sound fine)",
          },
          {
            author: null,
            body: "2 for originality cuz I know khalil be plagiarizing from something but EVERYTHING ELSE? ABSOLUTE PEAK",
          },
          {
            author: null,
            body: "The music video is funny. I took the time to listen to the properly mixed version and it's sounds decent, fuller and clearer.",
          },
          {
            author: null,
            body: "Loved it.",
          },
          {
            author: null,
            body: "super cool",
          },
          {
            author: null,
            body: "This is definitely my favorite song on this",
          },
          {
            author: null,
            body: "truly is one of the mvs of all time",
          },
        ],
      },
      {
        placement: 3,
        title: "Liar's Reason and Regret",
        teamName: "Gintoki, Dragincody & Tonic",
        members: ["Gintoki", "Dragincody", "Tonic"],
        youtubeId: "BDnG99HBP1Q",
        ytTitle: "Liar's Reason and Regret MV (feat. Kasane Teto & Hayden SV)",
        ytChannel: "Jayden Elnas",
        embeddable: true,
        notes: "Team 4 · Gintoki, Dragincody & Tonic (feat. Kasane Teto & Hayden SV).",
        overall: 4.38,
        scores: {
          Originality: 4.62,
          Composition: 4.69,
          "Theme execution": 3.81,
          "Production/Mix": 4.31,
          "Overall Enjoyment": 4.38,
        },
        comments: [
          {
            author: null,
            body: "How can you guys be this cracked at playing!? Defo the most impressive performance wise out of all submissions imo!",
          },
          {
            author: null,
            body: "The lead tone could be a little less gain heavy to aid with clarity and reduce some muddiness, along with an uneven sound change going into each breakdown portion. Also seems like the lead could be a little tighter during the rolling diminished part before the 2nd chorus. Overall, sleep deprivation and 100% enough prep time created this. I don't like whoever played rhythm guitar. Bro sucks with that dumb blue tele and he should quit guitar",
          },
          {
            author: null,
            body: "Maybe MV needs more action, also fire",
          },
          {
            author: null,
            body: "Really cool song. I love the style and feel that was kept throughout the song on top of the random sounds layered throughout the song. It really makes it stand out uniquely. I really wish there was more harmony between Hayden and Teto but otherwise I really enjoyed it.",
          },
          {
            author: null,
            body: "Fuck team 4 theyre so bad so bad..\n\nFor real though drums cojldve been better, and chorus couldve had like an impact effect at the start bc it falls kind of flat for me. Thats my only complaint because holy fuck they killed it. Thank you for gracing us with this peak music, team 4. Thank you, thank you, thank you ⬆️⬇️⬆️⬇️\n\nIm rewriting drums for this. If they dont mind lol.",
          },
          {
            author: null,
            body: "Give cody more time to mix bro, this shi muddy as hell",
          },
          {
            author: null,
            body: "it gives an oral cigarettes feeling and is overall good but teto is a lot more angry than sad",
          },
          {
            author: null,
            body: "The 7 string gets a lil too mid heavy for me, not really really letting the riff hit as hard as i know it can. Now where's the spotify link I NEED to bump this daily (0/10)",
          },
          {
            author: null,
            body: "Okay so first of all mixing is really good here tonih 😭\n\nDid not expect metal guitar but I liked it.        I liked Teto’s singing but lowk I fw more with Hayden here. Drumming is peak here(I heard that mini amen break drumming you added for a moment)🙏\n\nAll will be revealed in due time 👆 we are Charlie Kirk gintoki 😔",
          },
          {
            author: null,
            body: "ts more like angry than sad idk",
          },
          {
            author: null,
            body: "super j rock vibe, has so much potential. give my man more time to mix",
          },
          {
            author: null,
            body: "Very nice song!",
          },
          {
            author: null,
            body: "Amazing execution and use of 2 utaus instead of just teto.",
          },
          {
            author: null,
            body: "I really enjoyed the 2 different voices. It kinda creates a back and forth and also a sort of narrative? The song is very creative and well written. Im not too sure about the theme. The other 3 had very sad and low energy songs so i'd say this one is not too accurate in terms of theme. Overall i give this a 8/10",
          },
          {
            author: null,
            body: "Anime Opening",
          },
          {
            author: null,
            body: "It has serious potential, but the mix... yeah...",
          },
          {
            author: null,
            body: "the two vocals being their counterparts is pretty damn sick ngl 😩🔥",
          },
          {
            author: null,
            body: "Absolute peak everything, but i don't think it fits the theme hence 1 on theme execution. The bassline goes crazy hard and instruments are stellar work. 3 for originality since I feel like I've heard of it from an anime opening before.",
          },
          {
            author: null,
            body: "Absolute banger from start to finish, extremely solid composition imho. Altough, it deserves a proper mix. tetoslop2026",
          },
          {
            author: null,
            body: "SO WELL MADE??",
          },
          {
            author: null,
            body: "I dislike some of the piano parts",
          },
          {
            author: null,
            body: "I didn't love this one personally but I can recognize that it's well put together",
          },
        ],
      },
      {
        placement: 5,
        title: "冷たい新年",
        teamName: "Team 5",
        members: ["kiaRAN", "Ruu1", "Lakken"],
        youtubeId: "JA5Onu4vQl4",
        ytTitle: "冷たい新年 / Team5 feat.重音テト",
        ytChannel: "きあらん / kiaRAN",
        embeddable: true,
        notes: "Team 5 · Music: kiaRAN · Guitar & Strings: Ruu1 · Bass: Lakken.",
        overall: 4.19,
        scores: {
          Originality: 3.81,
          Composition: 4.38,
          "Theme execution": 4.38,
          "Production/Mix": 4.12,
          "Overall Enjoyment": 4.19,
        },
        comments: [
          {
            author: null,
            body: "The MV did not have to go this hard, I'm so wishing I learned how to edit rn. Goated song, it really felt like a typical J-rock ballad that would pop up in my recommended out of nowhere, (compliment).",
          },
          {
            author: null,
            body: "Pretty solid though that one ringing note in the solo is Anf. Teto is sad though so maybe the solo is her getting slimed out by the premium slopper.",
          },
          {
            author: null,
            body: "What a solid composition! Feels very classic, very much within the canon of this genre",
          },
          {
            author: null,
            body: "Who did this MV man, sheesh… This is fire",
          },
          {
            author: null,
            body: "Feels like an anime ed. I love this, overall it really feels like it fits the theme on the dot. My current gripe is not understanding the lyrics so it would've been cool to fit some translation lyrics on top of the MV if you had time. I feel like that would help connect me to the actual idea of the song rather than the feel.",
          },
          {
            author: null,
            body: "Chorus melody is boring to me, sorry. I can hear it being better with a few suspended chords and maybe some purposely off-key notes (idk how to explain here). Pretty awesome mv though",
          },
          {
            author: null,
            body: "Thank you john synthesizer V for the mix",
          },
          {
            author: null,
            body: "That solo lowk is the only thing holding this back for me :'(  (9/10)",
          },
          {
            author: null,
            body: "Christmas?  Everything’s pretty solid here so I have nothing to add (so much Teto used in this beatoff so I have Teto fatigue I liked the chill vibes though)",
          },
          {
            author: null,
            body: "should have done eurobeats",
          },
          {
            author: null,
            body: "very familiar jpop ballad sound with nice piano and strings. the vocals are probably best out of every song. Very good sense of melody and phrasing. the guitar solo....super slop tone.",
          },
          {
            author: null,
            body: "Very nice song!",
          },
          {
            author: null,
            body: "It's pretty good like the rest of the submissions but the guitar solo felt pretty lacking. The theme referencing Christmas is also just not my cup of tea. Amazing mv though",
          },
          {
            author: null,
            body: "I think the song is very nice. The song had a feel to it that matched the theme. I personally really loved the chorus but also the melody. It didn't feel very repetitive and bland. Overall i rate this a 9/10",
          },
          {
            author: null,
            body: "I enjoyed the composition. The drum mixing need some more work. The vocals IMO have to be more dynamic in terms of volume. Also please get that poor guitar checked, it's way too out of tune 🥀",
          },
          {
            author: null,
            body: "nice MV! :)",
          },
          {
            author: null,
            body: "Thank you John Synthesizer V for the mix. The theme execution is perfect. It's sad and a Christmas song.",
          },
          {
            author: null,
            body: "I like the vibes of this one, only complaint is the slightly out of tune lead guitar. Very slop song overrall, i also enjoyed it.",
          },
          {
            author: null,
            body: "Why ts so emotional 💔",
          },
          {
            author: null,
            body: "my favorite!",
          },
          {
            author: null,
            body: "THE KAZOO SOLO 😭😭😭😭😭😭",
          },
          {
            author: null,
            body: "I really liked the shitty guitar solo. it fit the song really well",
          },
        ],
      },
      {
        placement: 6,
        title: "Sighs of Sorrow",
        teamName: "Erikk, Euphy & Amanita",
        members: ["Erikk", "Euphy", "Amanita"],
        youtubeId: "X3voqfyvcG4",
        ytTitle: '"Sighs of Sorrow", (With @euphorium6 and @amanita2264) - Original Song ft. Kasane Teto',
        ytChannel: "Erikk",
        embeddable: true,
        notes: "Team 6 · Erikk, Euphy & Amanita.",
        overall: 4.15,
        scores: {
          Originality: 4.23,
          Composition: 4.15,
          "Theme execution": 4.31,
          "Production/Mix": 4.08,
          "Overall Enjoyment": 4.04,
        },
        comments: [
          {
            author: null,
            body: "How is bro so good at gtr.",
          },
          {
            author: null,
            body: "Half time choruses are always a staple!",
          },
          {
            author: null,
            body: "Get Aimer to feature on this. This fire",
          },
          {
            author: null,
            body: "Great piece. Truly fits the theme and has an amazing feel behind it to back it up. No complaints to talk about. Maybe finding something more to make it feel that bit more special or unique to push it into greater heights.",
          },
          {
            author: null,
            body: "Best mix for me, though i think kick couldve sounded more realistic but i forgot to reply to erikk, so sorry oops.... Prechorus got an audible gasp out of me, gasssssss\n\nTHIS IS WHAT IM TALKING ABOUT WITH SUSPENDED CHORDS AND OUT OF KEY NOTES FOR TEAM 5 BTW, YES. YES. YES.\n\nAlso wtf chronostasis??\n\nThis wins for me, im sorry team 4. You can take 2nd place. But this is the best for me in all aspects aside originality (it IS a bit generic but most songs are and we are restricted by the theme, so..)",
          },
          {
            author: null,
            body: "Guitars are being too upfront",
          },
          {
            author: null,
            body: "The vocals piano breakdown at like 3 mins in should sit a bit higher than the piano. (I'm partially coping)",
          },
          {
            author: null,
            body: "Ok bro seishun complex riff really 😭\n\nReally chill vibes here (everything’s pretty solid and I liked the tetos vocals and piano)",
          },
          {
            author: null,
            body: "best guitar melody out of the bunch </3",
          },
          {
            author: null,
            body: "pretty nice instrumental and I noticed the chronostasis solo, peak. the vocal melody is just a bit odd on the phrasing in the chorus.",
          },
          {
            author: null,
            body: "Very nice song!",
          },
          {
            author: null,
            body: "I looked at a picture of her while listening to it for the first time and cried right from the start.",
          },
          {
            author: null,
            body: "Very nice song. Clearly a lot of time has been put into this. I love all the variety and the complexity of the background track. It followed the theme right. I personally feel the the lyrics is often overpowered by the bgm. I think the instruments should be toned down a tiny bit but definitely a solid song. I will give this a 9.5/10",
          },
          {
            author: null,
            body: "the face i made when that first guitar intro dropped... 😩😩 but srs the guitars go fuking ham",
          },
          {
            author: null,
            body: "It feels like a song from 2005-2012 vocaloid which I like, or maybe something Orangestar or Aqu3ra would make. I didn't feel the sadness and everything though. The composition was well done and everything.",
          },
          {
            author: null,
            body: "The lyrics are so tetoslop, the instrumental work towards the end before it calms down is very cool here too.",
          },
          {
            author: null,
            body: "TS SLAPS",
          },
          {
            author: null,
            body: "very cool guitar parts",
          },
          {
            author: null,
            body: "I like guitar solo's",
          },
        ],
      },
      {
        placement: 7,
        title: "From under the elm tree",
        teamName: "country + sport",
        members: ["AlnicoGC", "NauticalShrimp", "Domadla"],
        youtubeId: "Yjj7vnWx1I8",
        ytTitle: "country + sport - From under the elm tree (feat. Kasane Teto)",
        ytChannel: "AlnicoGC",
        embeddable: true,
        notes: "Team 2 · AlnicoGC, NauticalShrimp & Domadla.",
        overall: 4.12,
        scores: {
          Originality: 4.23,
          Composition: 4.08,
          "Theme execution": 4.35,
          "Production/Mix": 3.81,
          "Overall Enjoyment": 4.12,
        },
        comments: [
          {
            author: null,
            body: "Nice work, the lyrics are very poetic, I like them.",
          },
          {
            author: null,
            body: "Shirh",
          },
          {
            author: null,
            body: "The developing chorus slap so damn hard! + the section after the 2nd chorus is baller",
          },
          {
            author: null,
            body: "Why is this fire",
          },
          {
            author: null,
            body: "I really enjoy the composition, instrumental wise was an amazing experience. The lyrics mainly in the verses felt really off or rushed both melody wise and lyric wise. The chorus fits much better into place however. I love the feel swaps and all. Really nice song.",
          },
          {
            author: null,
            body: "The transition to weird section at the end feels super off, it just sounds like new song starts playing in my playlist",
          },
          {
            author: null,
            body: "I feel that some syllables don't quite fall well under the tree, and the mixing is a bit weird but not bad. I like it.",
          },
          {
            author: null,
            body: "Okay, the vibrato that you guys gave to Teto was so satisfying especially the good timing. I like the guitars too and that heavenly section at the end section. \n\nTLDR: Those Teto vocals are beautiful",
          },
          {
            author: null,
            body: "i lowkey cried",
          },
          {
            author: null,
            body: "Very nice song.",
          },
          {
            author: null,
            body: "Preferred the mix of Dom on this one ngl, other than that it's still peak",
          },
          {
            author: null,
            body: "The song is nice, but some parts repeat themselves a little too much (the i'll keep waiting part before the solo). Overall i'd say a 6.5/10",
          },
          {
            author: null,
            body: "The lyrics need more rhythmic and melodic structure. The drums need more presence (messing with wider panning, stereo enhancer, chorus effect, reverb, delay, saturation, compression, EQ).",
          },
          {
            author: null,
            body: "The song structure and musical ideas are very interesting, i enjoyed listening to it",
          },
          {
            author: null,
            body: "It's really inspiring to me.",
          },
          {
            author: null,
            body: "very cool guitars",
          },
          {
            author: null,
            body: "I liked the mix domadla sent much more than the other one that was sent, that mix won this song over for me.",
          },
        ],
      },
      {
        placement: 8,
        title: "Teto Cake",
        teamName: "JoJoe",
        members: ["JoJoe"],
        youtubeId: "Y7zcny5h-jo",
        ytTitle: "Teto Cake (ft. Kasane Teto)",
        ytChannel: "jojoe",
        embeddable: true,
        notes: "Team 7 · Solo submission by JoJoe.",
        overall: 4.08,
        scores: {
          Originality: 4,
          Composition: 4.08,
          "Theme execution": 4.31,
          "Production/Mix": 3.88,
          "Overall Enjoyment": 4.12,
        },
        comments: [
          {
            author: null,
            body: "It's very tetoslop but genuinely good. I think it really encompasses the theme perfectly.",
          },
          {
            author: null,
            body: "The vocals are a little low in the mix, feel a bit drowned out",
          },
          {
            author: null,
            body: "Not my typical style of production I enjoy but the song is a great vibe!",
          },
          {
            author: null,
            body: "Impressive for solo. This fire",
          },
          {
            author: null,
            body: "I like this piece a lot as it distinguishes itself a bit further from the other pieces while still holding it's own. I wish that the EPiano had more backing it up during the choruses and bigger parts to help match the drums and bass as it felt a bit separate from them.",
          },
          {
            author: null,
            body: "chill :)) i enjoyed it\n\n4 on composition cuz of the bg vocals. Reminds me of city pop kinda",
          },
          {
            author: null,
            body: "cleanest mix fr",
          },
          {
            author: null,
            body: "It's catchy and easy to listen",
          },
          {
            author: null,
            body: "1. I NEED MOREEEEEEEEE\n2. Insane this was a solo act, VERY nicely done\n3. the bass is a just a bit over powering than I think it should be on a song like this\n4. Seriously I NEED MOREEEEEEEEEEEEE",
          },
          {
            author: null,
            body: "So I really love the variety use of instruments and the piano here is so fluffy mixed with the soft vocals\n\nAlso bro why the fuh did you add random dude talking at the start 😭",
          },
          {
            author: null,
            body: "great work for one man actually",
          },
          {
            author: null,
            body: "nice job for 1 day, pretty clean mix. a bit repetitive",
          },
          {
            author: null,
            body: "Very nice song!",
          },
          {
            author: null,
            body: "It's really nice but compared to the rest of the submissions it's really lacking. Nice use of japanese though instead of English.",
          },
          {
            author: null,
            body: "Unlike the other songs, this one i think might be written by a single person. No matter the case i think its a nice song. It fit the theme and was somewhat interesting. Its not very long and doesn't stand out as much compared to the others. (suppose it was written by a solo artist) I rate the song a good 6.5/10",
          },
          {
            author: null,
            body: "chill asf cake 😎",
          },
          {
            author: null,
            body: "The lofi vibe is a good choice for the sad theme the event's going for.",
          },
          {
            author: null,
            body: "Very chill song, Such a vibe. i like it",
          },
          {
            author: null,
            body: "so cozyy",
          },
          {
            author: null,
            body: "Rhodes 🤤",
          },
          {
            author: null,
            body: "kinda forgettable...",
          },
        ],
      },
    ],
  },
  {
    number: 6,
    slug: "beatoff-6",
    theme: "Triumphant",
    community: "Rat Cave",
    description:
      "The second Rat Cave BeatOff (“Beat Off Part 69”), challenging participants to write an original song on the theme “Triumphant”. Originally scored on a 0–10 scale with Theme Development weighted 3×, normalized here to the standard 0–5 scale.",
    rules:
      "Create an original track capturing the theme “Triumphant”. Theme Development carries a 3× weight multiplier (original 0–10 scores normalized to 0–5).",
    announcedAt: "2026-02-08T18:00:00Z",
    submissionsOpenAt: "2026-02-16T06:00:00Z",
    submissionsCloseAt: "2026-03-14T04:59:00Z",
    votingOpenAt: "2026-03-14T05:00:00Z",
    votingCloseAt: "2026-03-21T05:00:00Z",
    resultsPublishedAt: "2026-03-22T18:00:00Z",
    criteria: [
      {
        name: "Creativity",
        description: "Fresh musical ideas and originality.",
        weight: 1,
      },
      {
        name: "Composition",
        description: "Arrangement, structure, and songwriting.",
        weight: 1,
      },
      {
        name: "Theme Development",
        description: "How strongly the track expresses “Triumphant” (3× weight).",
        weight: 3,
      },
      {
        name: "Production",
        description: "Recording quality, mixing, and mastering.",
        weight: 1,
      },
      {
        name: "Overall Enjoyment",
        description: "Final impression and replayability.",
        weight: 1,
      },
    ],
    entries: [
      {
        placement: 1,
        title: "REVELRY",
        teamName: "Type Shit",
        members: ["AzureP", "venvn", "Gintoki", "itzumi"],
        youtubeId: "p_ZYtugvBWs",
        ytTitle: "REVELRY ft. GUMI and Yi Xi",
        ytChannel: "venvn",
        embeddable: true,
        notes:
          "Composition, Mix/Master & Art: AzureP · MV, Lyrics & SynthV: venvn · Guitar: Gintoki · Research: itzumi (feat. GUMI & Yi Xi).",
        overall: 3.82,
        scores: {
          Creativity: 4.31,
          Composition: 4.45,
          "Theme Development": 2.98,
          Production: 4.63,
          "Overall Enjoyment": 4.43,
        },
        comments: [
          {
            author: null,
            body: "The MV was done very well and it also reflects how good the song is.",
          },
          {
            author: null,
            body: "It was hell to produce this song, but we made it",
          },
          {
            author: null,
            body: "this is not triumphant at all but its a banger",
          },
          {
            author: null,
            body: "cccexcdzfggsssdvgskkxkndkeknxbxbxhdkkkx skih 💔🥀",
          },
          {
            author: null,
            body: "Gintoki",
          },
          {
            author: null,
            body: "awesome tune! vocal is alittle lifeless and the esses are such are abit much but i love the inst track, i need to learn how yall on how to do all the cool noises typical in electronic vocaloid music",
          },
          {
            author: null,
            body: "high tempo banger!",
          },
          {
            author: null,
            body: "it feels more like betraying as the theme then triumph",
          },
          {
            author: null,
            body: "love the song but oh my god where did the triumph go 😭",
          },
          {
            author: null,
            body: "The mix is really good, and I felt that transitions could be better. No triumph theme at all that represented.",
          },
          {
            author: null,
            body: "lyrics too basic and don't rhyme that much",
          },
          {
            author: null,
            body: "Thank you John Synthesizer V for the mix",
          },
          {
            author: null,
            body: "Honestly, i really like this. The melody is so uplifting. Great job! I’ve already listened to it like four times.",
          },
          {
            author: null,
            body: "This feels like your J-rock ost that appears in a fight scene. Everything sounds good. Sounded like the character is winning the fight but to me, could sound more triumphant. I did come back and listen again so that’s a plus. Solid.",
          },
          {
            author: null,
            body: "9 because of kenshi yonezu vibes",
          },
          {
            author: null,
            body: "i like the tempo and electronic music combined with the guitar pacing with a lyric video, very home made which is a good thing.",
          },
          {
            author: null,
            body: "Guys I don't think killing skuff was part of the challenge 😭",
          },
          {
            author: null,
            body: "don't recommend listening to this while eating  💪10/10",
          },
          {
            author: null,
            body: "Ahh love it! Such catchy tune and arrangement production is top!",
          },
          {
            author: null,
            body: "holy mix on this one, gonna have to give it a 10 on the production\n\nso in terms of creativity, I LOVE the hook part of this song (left right down up) but I'll have to give a 7 because this style of music already has it's place, especially with the release cut piano and the switch up to a trap beat on the 2nd verse. It is though, executed very well, judging from the clean asf composition and arrangement on this song. I have to give an 8 though, because I feel like some the writing on some lines didn't feel like it fits(?) to the melody, if that makes any sense, such as the first 3 lines of the chorus. On the other hand, the 'come eat it up' part perfectly fits, and I absolutely dig that part!!\n\nalso I have to give a 3 to the theme development because I can't seem to grasp where the triumphant part of this song lies in lyrically and musically (sorry if I misinterpreted it 😭), I guess the chase for love toxically can make it up",
          },
        ],
      },
      {
        placement: 2,
        title: "Victory Graces the Heroes",
        teamName: "Koyomi",
        members: ["Koyomi"],
        youtubeId: "I9kQZUqWL_Q",
        ytTitle: "Victory Graces the Heroes",
        ytChannel: "Koyomi",
        embeddable: true,
        notes: "Orchestral solo entry by Koyomi.",
        overall: 3.77,
        scores: {
          Creativity: 3.58,
          Composition: 3.62,
          "Theme Development": 4.13,
          Production: 3.46,
          "Overall Enjoyment": 3.32,
        },
        comments: [
          {
            author: null,
            body: "Someone put this on an actual production its so well done that it doesn't feel real.",
          },
          {
            author: null,
            body: "I felt that i was flying peak!",
          },
          {
            author: null,
            body: "Cinema",
          },
          {
            author: null,
            body: "drums lowk waytoodank but its fire",
          },
          {
            author: null,
            body: "I'm really more into fast paced songs, so I didn't not really vibing with, but I can clearly sense the triumph as the king befalls the kingdom stepping all over his enemies as the bishop strikes from the corner sniping my queen.",
          },
          {
            author: null,
            body: "Absolutely love the vibe. The way you build using the tension and release with diminished chords is dope. Good work",
          },
          {
            author: null,
            body: "cool song! the production unfortunately distracts me from the song atm. the panning is a little extreme and distracting, its currently feels less like a complete orchestra and more so multiple isolated sound sources being played (try less extreme panning and more group processing). and the distortion due to clipping at the section is very uncharacteristic of a orchestral tune (try reducing your base line volume so your peak dosnt need to clip/distort). besides the production side of things, I did enjoy the journey you tried taking us through!",
          },
          {
            author: null,
            body: "music is really nice, but it feels a bit rushed and somewhat similar to other war games in some parts, try adding some more melody to it ?",
          },
          {
            author: null,
            body: "4:50 onwards closing felt short",
          },
          {
            author: null,
            body: "A stronger melody can be used, and more variations in the instrument",
          },
          {
            author: null,
            body: "It was a nice piece, I like the motif in the coda. Nice work!",
          },
          {
            author: null,
            body: "Nice job",
          },
          {
            author: null,
            body: "All good. I like it. It's like in rpg's game when i heard this. And so calming. Great job!",
          },
          {
            author: null,
            body: "I see the vision. All the challenges the protagonist facing in the middle ish and the triumphant part at the end. Solid. Idk man. Maybe OST is what gives it an advantage to the others if we were to get a sense of triumph.",
          },
          {
            author: null,
            body: "the sound is like an anime about kings, queens, kingdom, medieval.",
          },
          {
            author: null,
            body: "i like war-themed orchestra, and a bit of fantasy flare with the flute as its theme and drums used as a cresendo at the final part.",
          },
          {
            author: null,
            body: "In the high energy parts, the mix ends up being right leaning. Something to give the right side a little more body would make it a better for replayability.",
          },
          {
            author: null,
            body: "Beethoven has reawakened 🔥😭",
          },
          {
            author: null,
            body: "Epic video game fight music! Very cinematic! 👏🔥",
          },
          {
            author: null,
            body: "yo so I'm not really versed in orchestral music so take my feedback with a grain of salt lol\n\nthis piece really encapsulates triumph so I'm giving that 10\n\nngl for the other ratings I don't have feedback so the ratings are based on the vibes I got, but I'll give the production a critique. I'm comparing this to rachmaninoff piano concerto 2 btw\n\nuhhh this piece was overall too dynamic for me, especially the low end, maybe using a multiband compressor would result in a better mix",
          },
        ],
      },
      {
        placement: 3,
        title: "模倣者",
        teamName: "Scrambled",
        members: ["Scrambled"],
        youtubeId: "p9bAJXIs3zU",
        ytTitle: "模倣者 - scrambled | Submission",
        ytChannel: "Scrambled",
        embeddable: true,
        notes: "Solo entry by Scrambled (feat. Mai V2).",
        overall: 3.67,
        scores: {
          Creativity: 3.73,
          Composition: 3.96,
          "Theme Development": 3.42,
          Production: 3.73,
          "Overall Enjoyment": 3.99,
        },
        comments: [
          {
            author: null,
            body: "Definitely a anime op tv size would do this justice",
          },
          {
            author: null,
            body: "i really love the gtr solo omg!",
          },
          {
            author: null,
            body: "could be a bit more dynamic but i really like the sound",
          },
          {
            author: null,
            body: "Just like the last one this also feels more like an anime song. Specifically an anime song from a girl band anime like girl's band cry which may be the vision.",
          },
          {
            author: null,
            body: "Good job.",
          },
          {
            author: null,
            body: "classic jrock sound! the vocal tuning is abit lifeless but a overall solid!",
          },
          {
            author: null,
            body: "it sticks to the theme, but lack excitement ?",
          },
          {
            author: null,
            body: "i really like it!! even though it sticks to more of a theme of the acceptance phase of greiving, i still really like the lyrics, melody, and overall composition. not overly complicated and easy to listen to",
          },
          {
            author: null,
            body: "The structure is really good",
          },
          {
            author: null,
            body: "Is it just me or is the vocal a bit too loud?",
          },
          {
            author: null,
            body: "Oh wow, it's cool. Great job! It's really fit for anime's closing hahaha",
          },
          {
            author: null,
            body: "The guqin at the start is a way to start. Kind of feels like a J-pop track to dance to. I think I see the vision of it being triumph but I don’t feel like it’s triumphant enough. I would definitely bop to this track tho.",
          },
          {
            author: null,
            body: "This banger deserves an MV :fire:",
          },
          {
            author: null,
            body: "10/10 anime intro",
          },
          {
            author: null,
            body: "i love the heavy Japanese-inspired rock that i didn't know that was sung by a vocaloid and was not expecting a guitar solo in it.",
          },
          {
            author: null,
            body: "FLSTUDIO MAXXING!!!!!!!!!!",
          },
          {
            author: null,
            body: "sexy ahh submission",
          },
          {
            author: null,
            body: "okay yeah so this is my favorite submission, despite this one being one of the simpler ones, I fw this one HARD\n\nusing strings and a koto(?) in this song makes it unique in a style of music that's already done a million times. I know incorporating strings and koto to rock stuff isn't new, but I still dig it a lot in this song. I still have to give it a 7 though since I can't say these musical ideas are fresh.\n\ncomposition and arrangement is 9 for me, I absolutely love it. The only parts I say could be better is the bridge. I'm gonna be honest, that bridge part is straight HEAT, but the drum pattern could defo be better!! (give it a fill, ghost notes, or maybe something that's different from the rest of the song!). I want to give a 10 but it is still unpolished though (especially the MIDI strings hahaha)\n\nI don't understand japanese, so I'm going to be basing this off of the music, which you nailed! From the desc of your video it seems like you were aware of trying to make it triumphant, so I hope you wrote the lyrics with that intent :) GIVE ME A 9\n\nI think we can agree this still sounds a bit unpolished (production and mix-wise), but I still think it's very enjoyable and VERY listenable.\n\noverall I enjoyed this song very much, a 10 from me, it has potential",
          },
        ],
      },
      {
        placement: 4,
        title: "Normalcy",
        teamName: "Team Halation",
        members: ["AlnicoGC", "NauticalShrimp", "kiwi 4T", "Dragincody"],
        youtubeId: "TWY-SyHN-4E",
        ytTitle: "Normalcy ft. Hayden SV",
        ytChannel: "Jayden Elnas",
        embeddable: true,
        notes: "Team Halation · AlnicoGC, NauticalShrimp, kiwi 4T & Dragincody (feat. Hayden SV).",
        overall: 3.59,
        scores: {
          Creativity: 3.7,
          Composition: 3.71,
          "Theme Development": 3.42,
          Production: 3.58,
          "Overall Enjoyment": 3.87,
        },
        comments: [
          {
            author: null,
            body: "Skuff carried the MV with the dancing",
          },
          {
            author: null,
            body: "The MV is peak. skuff world domination",
          },
          {
            author: null,
            body: "winner for best mv",
          },
          {
            author: null,
            body: "very funny skihh video, mix felt a bit muddy to me(?) and lacked a bit of loudness. Also it felt a bit more nostalgic to me instead of triumph, BUT I can hear the vision. It felt like an anime opening and anime openings are naturally triumphant, after all.",
          },
          {
            author: null,
            body: "Strings sat a little low in the mix. The guitars could have been balanced a little more.",
          },
          {
            author: null,
            body: "perfect song",
          },
          {
            author: null,
            body: "it's nice but still not too much about triumph",
          },
          {
            author: null,
            body: "skuff thank you for dancing on the job",
          },
          {
            author: null,
            body: "This was one was really funny. Lyrics could have been much better.  The instrumental is really good. Mixing and master needs some work to make it sound fuller.",
          },
          {
            author: null,
            body: "lyrics are idk",
          },
          {
            author: null,
            body: "Insane guitar solo, I like the coda. We becoming real with this one!",
          },
          {
            author: null,
            body: "Great job! I like this kind of song too. i like when the up tempo become down tempo, it so fit.",
          },
          {
            author: null,
            body: "Skuffy Wuffy. Ur dancing is so good it distracted me. Anyways, without the music video, sounded like the character is more suffering from success from the second half rather than feeling satisfied with winning",
          },
          {
            author: null,
            body: "Not criticise but i love the MV",
          },
          {
            author: null,
            body: "awesome overall, i like the lyrics",
          },
          {
            author: null,
            body: "j-pop rock inspired music, i like the guitar solo and the structure of drums and bass with the chorus expresses as the lyrics made. the video is memey and cute it looks like a home made video that edits it from Canvas.",
          },
          {
            author: null,
            body: "GUESS WHO'S BEING REAL!!!!!!!!!!!!!!!!!!!! 0/10",
          },
          {
            author: null,
            body: "I'd say this song has some pretty fresh musical ideas for my ears, I dig the slow bridge before the final chorus, gives the listener time to think about their life choices and if they have succumbed to normalcy (say that again?!?!)\n\nLove the writing here, absolutely fire lyrics which fits the theming. Although some lyrics could probably be rephrased/rewrote to make it fit(?) more nicely with the melody.\n\nFire production and mix, I'd have to say that clarity on each instruments could be better, but this is very much listenable.\n\nThis song isn't exactly my cup of tea style-wise, but it still absolutely slaps",
          },
        ],
      },
      {
        placement: 5,
        title: "Boulder",
        teamName: "Aura, Domadla & Euphy",
        members: ["Aura", "Domadla", "Euphy"],
        youtubeId: "Z66lMXycEJ8",
        ytTitle: "Boulder ft. Kasane Teto [Original Song]",
        ytChannel: "Domadla",
        embeddable: true,
        notes:
          "Lyrics & Melody: Aura · Guitar & Illustration: Euphy · Guitar, Arrangement & Mix: Domadla (feat. Kasane Teto SV).",
        overall: 3.43,
        scores: {
          Creativity: 3.54,
          Composition: 3.56,
          "Theme Development": 3.34,
          Production: 3.4,
          "Overall Enjoyment": 3.46,
        },
        comments: [
          {
            author: null,
            body: "Domadla pls dom me 😳",
          },
          {
            author: null,
            body: "Wow what a song! the guitars gonna make me buzz-----",
          },
          {
            author: null,
            body: "Feels like Asian Kung-fu Generation, specifically Re:Re, which I love. I do feel the triumph too. The mix also lacks some high frequencies(?) for me.",
          },
          {
            author: null,
            body: "fun jrock song! the parts seems abit isolated but it serves the song",
          },
          {
            author: null,
            body: "it's nice, lyrics are direct, but it can be presented in a more poetic way",
          },
          {
            author: null,
            body: "\"I'm not the best but I've got more heart than a prompt labeled as 'art'\", lmaooo, I love it. The DomAdla character arc has been a joy to watch, keep improving brother!!",
          },
          {
            author: null,
            body: "Woww cool. Great job! I love the melody, made me feel up-down haha.",
          },
          {
            author: null,
            body: "Very unique chords (idk, I’m just feeling something I haven’t heard from the others.). Solid solo riff. I feel like mix could be better and I think the sense of triumph needs to be heard more.",
          },
          {
            author: null,
            body: "strong vibes",
          },
          {
            author: null,
            body: "teto's pitch was a bit low and the lyric was centered around sisyphus and the boulder and reflecting on oneself. I didn't get struck with the message.",
          },
          {
            author: null,
            body: "I BETTER HEAR AURA VOCALS SOON",
          },
          {
            author: null,
            body: "we love the j-rock 🎸🎸",
          },
          {
            author: null,
            body: "so for this one, I'll have to give a 5 on creativity, because while it still is heat, I can't call most of this song having fresh ideas. That guitar solo lowk unique and bangin tho\n\nin terms of production and mixing, I would say it sounds cohesive, although there was too much high end for me and the mix wasn't thicc enough for my taste, needs some low mid warmth!\n\nLove the writing on this one, very relatable lyrics and on point with the theming.",
          },
        ],
      },
      {
        placement: 6,
        title: "elated",
        teamName: "Elation",
        members: ["Shionumi", "Ruu1"],
        youtubeId: "aF-lb6GHii0",
        ytTitle: "shionumi, ruu1 - elated (original song)",
        ytChannel: "ruu1",
        embeddable: true,
        notes: "Shionumi & Ruu1.",
        overall: 3.36,
        scores: {
          Creativity: 3.56,
          Composition: 3.49,
          "Theme Development": 3.22,
          Production: 3.35,
          "Overall Enjoyment": 3.45,
        },
        comments: [
          {
            author: null,
            body: "Reminds me of a old time in my life, and looking forward to overcoming the days ahead",
          },
          {
            author: null,
            body: "i like the theme of it",
          },
          {
            author: null,
            body: "penis",
          },
          {
            author: null,
            body: "I love the porter robinson vibes with the piano. This one is peak, but it's not really triumphant though, I don't sense a feel of winning against someone, and the song feels a bit out of place with the drums and muddy with the mix on the snares in the middle.",
          },
          {
            author: null,
            body: "OMG AMEN BREAK, i love the amen break so much",
          },
          {
            author: null,
            body: "it sounds nice, could have a more diverse melody ?",
          },
          {
            author: null,
            body: "sooo fun especially in a competition thats usually dominated by j-rock influence. its like the soundtrack to an edit with clips of a bunch of things that bring up nostalgia. old roblox game type beat and i love it",
          },
          {
            author: null,
            body: "Im not the biggest fan of the kick, but otherwise i think this is as peak as possible",
          },
          {
            author: null,
            body: "Porter Robinson vibes, I like it!",
          },
          {
            author: null,
            body: "All good. I hope it has a lyric haha. Bcs the song is so fun to hear. Great job!",
          },
          {
            author: null,
            body: "Sounds more like a gacha game bop. I get where the triumphant sense is coming from but it’s feeling more as if I’m playing a gacha game rather than feeling triumph. I think the mix with the kick drum kind of overshadowed the melody. Still, solid work. I would bop to this.",
          },
          {
            author: null,
            body: "nice beat",
          },
          {
            author: null,
            body: "reminds me of a porter robinson song like what he did with the synths but it does lack something in there, i was expecting vocals and the bass from the build up didn't get me and it is simple",
          },
          {
            author: null,
            body: "It just takes me back to a simpler time",
          },
          {
            author: null,
            body: "insane headbop sesh at the last part!!!!!!",
          },
          {
            author: null,
            body: "this submission actually kinda goated \n\nit's probably just my poser ahh and the lack of edm in my personal listening discography, but this sounded pretty unique and fresh to me! The beginning reminds me of hopecore, it was executed very well! That drop was also a good surprise!\n\nsounds pretty matching with the theme here, love that it also gives off bittersweet at times.\n\nproduction and mixing here sounds cohesive, personally I would like a bit more stereo depth though, which for me this lacks (especially in the drops)",
          },
        ],
      },
    ],
  },
  {
    number: 7,
    slug: "beatoff-7",
    theme: "Longing",
    community: "Rat Cave",
    description:
      "The third Rat Cave BeatOff — free-form teams of up to 4 people writing an original song on the theme “Longing”. Originally scored on a 0–7 scale with Theme Development weighted 1.4× (vs 0.9× for other categories), normalized here to the standard 0–5 scale.",
    rules:
      "Free-form teams of up to 4 people creating an original track on the theme “Longing”. Theme Development carries a 1.4× weight multiplier vs 0.9× for other criteria (original 0–7 scores normalized to 0–5).",
    announcedAt: "2026-05-12T18:00:00Z",
    submissionsOpenAt: "2026-05-19T06:00:00Z",
    submissionsCloseAt: "2026-06-21T05:00:00Z",
    votingOpenAt: "2026-06-21T06:00:00Z",
    votingCloseAt: "2026-06-28T05:00:00Z",
    resultsPublishedAt: "2026-06-29T18:00:00Z",
    criteria: [
      {
        name: "Creativity",
        description: "Fresh musical ideas and originality.",
        weight: 0.9,
      },
      {
        name: "Composition",
        description: "Arrangement, structure, and songwriting.",
        weight: 0.9,
      },
      {
        name: "Theme Development",
        description: "How strongly the track expresses “Longing” (1.4× weight).",
        weight: 1.4,
      },
      {
        name: "Production",
        description: "Recording quality, mixing, and mastering.",
        weight: 0.9,
      },
      {
        name: "Overall Enjoyment",
        description: "Final impression and replayability.",
        weight: 0.9,
      },
    ],
    entries: [
      {
        placement: 1,
        title: "Will you know me?",
        teamName: "Erikk",
        members: ["Erikk"],
        youtubeId: "Z_KzQP8JGAw",
        ytTitle: "Will you know me?",
        ytChannel: "Erikk",
        embeddable: true,
        notes: "Solo entry by Erikk.",
        overall: 4.13,
        scores: {
          Creativity: 3.31,
          Composition: 3.98,
          "Theme Development": 4.64,
          Production: 4.29,
          "Overall Enjoyment": 4.14,
        },
        comments: [
          {
            author: null,
            body: "generational, best mix in the whole contest",
          },
          {
            author: null,
            body: "The most longing song. Erik the goat always cooking",
          },
          {
            author: null,
            body: "Erikk cooked on this one the GOAT 🙏🙏🙏🙏🙏🙏🔥🔥🔥🔥🔥🔥🔥",
          },
          {
            author: null,
            body: "Very strong vocal performance and lovely melody! The guitars are distracting imo but love the overall vibe, def longing frfr",
          },
          {
            author: null,
            body: "I enjoyed this one a lot, the singing was very good and i liked the lyrics",
          },
          {
            author: null,
            body: "Really fun composition, hits that longing amazingly. I just feel like the first guitar solo placement feels like a slap on the face with how abrupt it shows up and hence feels almost like a time filler rather than an actual solo. It still sounds good nevertheless. A harmony line in that last chorus would go hard. GG DJ Longer",
          },
        ],
      },
      {
        placement: 2,
        title: "north star",
        teamName: "Fih",
        members: ["Aura", "NauticalShrimp", "Skuff 5T", "JoJoe"],
        youtubeId: "SGQeRtQ0o_A",
        ytTitle: "north star",
        ytChannel: "aura",
        embeddable: true,
        notes:
          "Vocals, Lyrics, Melody & Video: Aura · Composition, Mix & Backing Vocals: NauticalShrimp · Research/Support: Skuff 5T & JoJoe.",
        overall: 3.95,
        scores: {
          Creativity: 4.34,
          Composition: 4.05,
          "Theme Development": 4.16,
          Production: 3.09,
          "Overall Enjoyment": 3.99,
        },
        comments: [
          {
            author: null,
            body: "certified hood classic, the vocal harmonies felt like they were a little out of place in the mix though",
          },
          {
            author: null,
            body: "never stop shrimping",
          },
          {
            author: null,
            body: "I really like the time signature changes, especially between the main and backing vocals. A very unique sounding track to say the least.",
          },
          {
            author: null,
            body: "I PERSONALLY hate whoever wrote this",
          },
          {
            author: null,
            body: "Sick! I like the vocal melody decisions made! and the cool form sections are very sick! Drum mixing is abit dry but otherwise production is sweet!",
          },
          {
            author: null,
            body: "I really enjoyed this one, the midwest emo instrumental was pretty fire also i liked the singing and all the vocal effects you guys did, i  think some lyrics don't flow super well but it happens, definitely a cook",
          },
          {
            author: null,
            body: "call me biased but i like this one a lot 👍",
          },
          {
            author: null,
            body: "I told shrimpy poo, if you are Aura lemme know if you want it (it was mostly instrumental, I can't comment shit on vocals :P)",
          },
          {
            author: null,
            body: "My favorite composition of the whole bunch but I ain't even gonna sugarcoat it, the mix on the vocals could use some (a lot of) work.",
          },
          {
            author: null,
            body: "This entire song was excellently composed but its unfortunately hurt a lot by the production. I think this could easily be an amazing song with an improved mix",
          },
          {
            author: null,
            body: "skuff on research duty 🗣️",
          },
        ],
      },
      {
        placement: 3,
        title: "an episode long forgotten.",
        teamName: "Ruu1",
        members: ["Ruu1"],
        youtubeId: "zFrxVpdS9Bw",
        ytTitle: "an episode long forgotten.",
        ytChannel: "ruu1",
        embeddable: true,
        notes: "Produced, composed & guitars by Ruu1 · Cello recorded by zos_music2468.",
        overall: 3.71,
        scores: {
          Creativity: 3.67,
          Composition: 3.83,
          "Theme Development": 3.78,
          Production: 3.42,
          "Overall Enjoyment": 3.83,
        },
        comments: [
          {
            author: null,
            body: "I guess with instrumentals it'll be a bit harder to capture the exact feeling of longing, as the theme is (imo) quite nuanced and open to interpretation, so it can be easy to just slip into a sadder feeling type song.",
          },
          {
            author: null,
            body: "Love the rock part coming from the subtle orchestral vibe of the song at the start.",
          },
          {
            author: null,
            body: "YOU GOT GOLD HERE PLZ FINISH IT",
          },
          {
            author: null,
            body: "super cool intro with the pno and strings! the 2 gtrs are pretty sick but are pretty in your face in a non musical way imo, esp with the right guitar having a peak at 3khz making the guitars seem unbalanced",
          },
          {
            author: null,
            body: "I think it's cool but goes on for way too long and with a purely instrumental piece like this not enough stuff happens to keep it interesting",
          },
          {
            author: null,
            body: "i will 100% be listening to this during my free time. you killed it bro",
          },
          {
            author: null,
            body: "I wish you played a little deeper into the piano and cello setup earlier. The heavy guitar section hit a little weirder and out of place. Drums otherwise felt a little heavy for me during the second verse specifically cymbals. Really cool arrangement, I hope I get to see a finished version soon.",
          },
          {
            author: null,
            body: "Great composition, captures the bittersweet feeling. Mix at the crescendo could have been better, I feel like som of the impact was lost.",
          },
          {
            author: null,
            body: "the glitchy synth was weird, good song",
          },
        ],
      },
      {
        placement: 4,
        title: "思いのトリコ (Omoi no Toriko)",
        teamName: "Aver (Prawn Stars)",
        members: ["AlnicoGC", "Xavier", "kiaRAN", "fizzypaste"],
        youtubeId: "2HdbEBjpDX8",
        ytTitle: "[Original Song] Aver - 思いのトリコ(Omoi no Toriko)",
        ytChannel: "AlnicoGC",
        embeddable: true,
        notes: "Composition/Arrangement: AlnicoGC, fizzypaste & Xavier · Mix/Master: Xavier · SynthV Tuning: kiaRAN.",
        overall: 3.7,
        scores: {
          Creativity: 3.19,
          Composition: 4.18,
          "Theme Development": 3.74,
          Production: 3.84,
          "Overall Enjoyment": 3.51,
        },
        comments: [
          {
            author: null,
            body: "lowk wish the mix was a little fuller, strings couldve probably been a little more interesting in the voicings",
          },
          {
            author: null,
            body: "it reminds me of like the backing track on karaoke songs im sorry 💔🥀 but it's still hella good so it has high ratings from me since the quality and composition is on par with most japanese songs in this style.",
          },
          {
            author: null,
            body: "Hella good mix for a first time! Overall great part writing and great vibes!!! Melody isnt the most catchy but I love the harmony and arr",
          },
          {
            author: null,
            body: "For a slow song it was pretty cool to listen to, the mix could definitely be improved but it's still enjoyable to listen to, I liked the arrangement",
          },
          {
            author: null,
            body: "I'm better than shrimp",
          },
          {
            author: null,
            body: "Thank you for the mix John Synthesizer V",
          },
          {
            author: null,
            body: "love the part around 3:30, great song but uhhh it's kind of just a ballad so I don't really enjoy it. Overall great mix, composition, dont know about the lyrics, and everything else.",
          },
        ],
      },
      {
        placement: 5,
        title: "Another Rock Song",
        teamName: "head-emptyP gang",
        members: ["Omega", "Joffa", "Shionumi"],
        youtubeId: "d-hbPZJkVqM",
        ytTitle: "head-emptyP gang - Another Rock Song",
        ytChannel: "Shionumi",
        embeddable: true,
        notes:
          "Guitar & Drums: Omega · Bass & Mix/Master: Joffa · Piano, Composition, Art & Tuning: Shionumi (feat. Otomachi Una EN).",
        overall: 3.11,
        scores: {
          Creativity: 3.13,
          Composition: 3.51,
          "Theme Development": 2.91,
          Production: 2.8,
          "Overall Enjoyment": 3.3,
        },
        comments: [
          {
            author: null,
            body: "piano had too much reverb but everything else was a banger",
          },
          {
            author: null,
            body: "I feel like the lyrics were the only driver of the theme, and were then sung on top of a more familiar j-rock sound, so imo the theme wasn't captures by the music as a whole and was more there as an afterthought.",
          },
          {
            author: null,
            body: "Ts is hella good 🔥💔🥀🕊🔥🔥🔥🔥🔥🔥🙏🙏🙏🙏",
          },
          {
            author: null,
            body: "Love the freaky bass thing! Chorus hits pretty hard and is quite catchy! Production is abit distracting but otherwise its great",
          },
          {
            author: null,
            body: "I feel like the mix doesn't join anything together, Each section doesn't lead into the next and some parts felt undermixed. The guitar's didn't really hit for me, very harsh and a lot of the time take away from the other instruments/voice. Bass is really nice except the solo jumped out of nowhere and didn't really get context until the second verse. I kind of wish you played deeper into the piano rhythm at the intro, as it would make such an interesting song. Otherwise good job writing another rock song.",
          },
          {
            author: null,
            body: "Reminded me a bit of Tuyu, the breakdown was very creative but could have hit harder in my opinion. Maybe it would have if the bass played in it's lowest register.",
          },
          {
            author: null,
            body: "it sometimes feels like the left guitar is running away from the metronome, great bass, the piano sounds too midi but I love it overall",
          },
          {
            author: null,
            body: "Really like the bass tones",
          },
        ],
      },
    ],
  },
];
