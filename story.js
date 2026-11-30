/* =========================================================
   STORY FILE: edit this to change the game. No logic here.

   Each scene can have:
     bg      : harbor | tavern | sea | storm | jungle | cave | ship | sunset
     lines   : [ [who, "what they say"], ... ]
     choices : buttons shown after the last line
                 text  = button label
                 next  = scene to go to
                 set   = flag to remember (optional)
                 needs = only show if you have this flag (optional)
     next    : go straight to another scene (no buttons)
     check   : pick the next scene based on a flag
     ending  : { title, summary } finishes the game
   ========================================================= */

// "image" is optional. Put your OWN artwork in an images folder,
// then write e.g. image: "images/my-hero.png"
const CHARACTERS = {
  narrator: { name: "",              color: "#ffffff", image: "" },
  kai:      { name: "Captain Kai",   color: "#157a7e", image: "kai.png" },
  pia:      { name: "Pia",           color: "#2a9d8f", image: "pia.png" },
  gus:      { name: "Old Gus",       color: "#b7791f", image: "gus.png" },
  vell:     { name: "Captain Vell",  color: "#6a4c93", image: "vell.png" }
};

// Friendly messages shown when the player earns a flag
const FLAG_MESSAGES = {
  fed:   "Kai is full of energy!",
  trust: "Pia trusts you.",
  bell:  "You got the Tide Bell!"
};

const START_SCENE = "arrival";

const STORY = {
  arrival: {
    bg: "harbor",
    lines: [
      ["narrator", "A tiny boat bumps into the dock of Bellwater Port. Someone inside it is snoring."],
      ["kai", "Huh? Land! Great. I'm so hungry I could eat the dock."],
      ["pia", "You there! You came in through the reef? Nobody has managed that all week!"],
      ["pia", "I'm Pia. I draw maps. Captain Vell stole our Tide Compass, and without it our fishing boats are stuck."],
      ["narrator", "At that moment, the smell of roasting meat drifts out of a nearby tavern."]
    ],
    choices: [
      { text: "“Show me where that captain went!”", next: "promise", set: "trust" },
      { text: "“Food first. Then we talk.”", next: "tavern", set: "fed" },
      { text: "Follow that smell to wherever it leads!", next: "endMeat" }
    ]
  },

  promise: {
    bg: "harbor",
    lines: [
      ["pia", "Just like that? You haven't even asked about a reward."],
      ["kai", "You look like you're in trouble. That's enough."],
      ["pia", "...Thank you. Vell is anchored at Crescent Rock. There are two ways to get there."]
    ],
    next: "crossroads"
  },

  tavern: {
    bg: "tavern",
    lines: [
      ["narrator", "Seventeen plates later, Kai's belly is as round as a barrel."],
      ["gus", "I kept the lighthouse here for forty years, lad. Vell wasn't always a thief."],
      ["gus", "As a boy, he loved the song of the old Tide Bell. It's hidden in the cave beyond the jungle."],
      ["kai", "A singing bell? Cool! Thanks for the food, old man!"],
      ["pia", "So you ARE going to help? Then let's choose a route."]
    ],
    next: "crossroads"
  },

  crossroads: {
    bg: "harbor",
    lines: [
      ["pia", "The open sea is fast, but a storm is brewing. The jungle path is slower and much quieter."]
    ],
    choices: [
      { text: "Sail straight into the storm!", next: "storm" },
      { text: "Sneak through the jungle.", next: "jungle" }
    ]
  },

  storm: {
    bg: "storm",
    lines: [
      ["narrator", "Waves taller than houses toss the little boat around."],
      ["kai", "Ha ha! This is fun!"],
      ["pia", "It is NOT fun! The mast is cracking, and my map case is sliding overboard!"]
    ],
    choices: [
      { text: "Throw your rope hook to catch Pia's map case.", next: "saveMaps", set: "trust" },
      { text: "Hold the mast and charge ahead.", next: "ship" }
    ]
  },

  saveMaps: {
    bg: "sea",
    lines: [
      ["narrator", "Kai swings his rope hook far over the water and reels the case back in."],
      ["pia", "These were my mother's maps. I won't forget this."],
      ["pia", "Here, I packed rice balls. You'll need your strength."],
      ["kai", "You're the best!"]
    ],
    // Eating here also gives the "fed" flag
    gain: "fed",
    next: "ship"
  },

  jungle: {
    bg: "jungle",
    lines: [
      ["narrator", "Vines hang like curtains. Fireflies blink between the trees."],
      ["pia", "Listen... something is humming inside that cave."],
      ["kai", "I can also see a shortcut straight up the cliff."]
    ],
    choices: [
      { text: "Explore the humming cave.", next: "cave" },
      { text: "Pick some giant fruit, then climb.", next: "ship", set: "fed" }
    ]
  },

  cave: {
    bg: "cave",
    lines: [
      ["narrator", "Blue crystals light up an old bronze bell, small enough to carry."],
      ["pia", "The Tide Bell! I thought it was only a bedtime story."],
      ["kai", "I'll carry it. I promise I won't eat it."]
    ],
    gain: "bell",
    next: "ship"
  },

  ship: {
    bg: "ship",
    lines: [
      ["narrator", "Under the moon, Captain Vell's black-sailed ship waits beside Crescent Rock."],
      ["vell", "A boy and a mapmaker? You came all this way for my compass?"],
      ["kai", "It isn't yours. Give it back."],
      ["vell", "Then come and take it."]
    ],
    choices: [
      { text: "Fight him head-on!", next: "fight" },
      { text: "Grab the compass and run.", next: "grab" },
      { text: "Ask Pia what she knows about him.", next: "talk", needs: "trust" },
      { text: "Ring the Tide Bell.", next: "ringBell", needs: "bell" }
    ]
  },

  fight: {
    bg: "ship",
    lines: [["kai", "Compass..."]],
    check: { flag: "fed", yes: "endVictory", no: "endHungry" }
  },

  grab: {
    bg: "storm",
    lines: [["narrator", "Kai snatches the compass and leaps for the little boat as the tide turns wild."]],
    check: { flag: "trust", yes: "endEscape", no: "endLost" }
  },

  talk: {
    bg: "ship",
    lines: [
      ["pia", "My mother's maps have a note: a boy named Vell once got lost beyond the reef."],
      ["vell", "...I never found my way home. I thought the compass would show me."],
      ["kai", "Then just ask! Pia's great with maps."]
    ],
    next: "endFriend"
  },

  ringBell: {
    bg: "cave",
    lines: [
      ["narrator", "One clear note rolls across the water. The sea becomes as smooth as glass."],
      ["vell", "That song... my family rang it so I could find the harbor."],
      ["kai", "Sounds like home is calling you."]
    ],
    next: "endSong"
  },

  /* ---------- ENDINGS ---------- */
  endSong: {
    bg: "sunset",
    lines: [["narrator", "Vell returns the compass and takes over the lighthouse, ringing the bell every evening."]],
    ending: { title: "Song of the Tides", summary: "The best ending: everyone finds a way home." }
  },
  endFriend: {
    bg: "sunset",
    lines: [["narrator", "Pia draws Vell a route home. He hands over the compass with a quiet bow."]],
    ending: { title: "A Map Home", summary: "Trust solved what fighting couldn't." }
  },
  endVictory: {
    bg: "sunset",
    lines: [["narrator", "...CRASH! Kai's spinning rope hook strikes. Vell lands in a pile of sails. Bellwater Port throws a huge feast."]],
    ending: { title: "Hero's Feast", summary: "A full stomach makes a mighty swing." }
  },
  endHungry: {
    bg: "ship",
    lines: [
      ["narrator", "GRRRMBLE. Kai's stomach roars, and his knees wobble."],
      ["kai", "No... meat... no power..."],
      ["vell", "Come back after lunch, boy."]
    ],
    ending: { title: "Running on Empty", summary: "Hint: eat something before the big fight." }
  },
  endEscape: {
    bg: "sea",
    lines: [["pia", "Left at the twin rocks! Now straight! We made it!"]],
    ending: { title: "Great Escape", summary: "Pia's steering saves the day, but Vell is still out there." }
  },
  endLost: {
    bg: "storm",
    lines: [["narrator", "Without a navigator he trusts, Kai drifts far past the reef, compass in hand."]],
    ending: { title: "Lost at Sea", summary: "Hint: earn Pia's trust." }
  },
  endMeat: {
    bg: "jungle",
    lines: [["narrator", "The smell leads past the tavern, over a hill and deep into the woods. It was a picnic. Kai stays all week."]],
    ending: { title: "The Meat Detour", summary: "Delicious, but the compass is long gone." }
  }
};
