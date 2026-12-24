'use strict';
/* The game maker: nine games, twelve topics, one prompt. */
window.GAMES = (() => {
  const LIST = [
    { name: 'Family Feud', who: '2 teams', hat: 'party',
      make: 'a Family Feud style game show for two teams',
      how: 'We type two team names. Six survey rounds, each with 5 to 7 hidden answers worth points. The host taps a number to reveal the answer behind it. Three strikes and the other team can steal. Double points in the last two rounds.',
      look: 'A 1970s TV studio. Warm orange and brown, a big board of numbered tiles that snap open, chase lights around the edge, and a huge red X that slams in with a buzzer on every strike.' },
    { name: 'Jeopardy', who: '2 to 4 players', hat: 'grad',
      make: 'a Jeopardy style quiz board for 2 to 4 players',
      how: 'We type our names. Five categories with five clues each, $200 to $1,000, one hidden Daily Double, and a final round where everyone bets. A clue fills the screen, tap to show the answer, then tap who got it right or wrong.',
      look: 'Deep blue tiles, gold dollar amounts in a heavy condensed font, and each tile zooms up to fill the screen.' },
    { name: 'Wheel of Fortune', who: '2 to 4 players', hat: 'sun',
      make: 'a Wheel of Fortune style word puzzle for 2 to 4 players',
      how: 'We type our names. Swipe to spin a wheel with dollar wedges, Bankrupt and Lose a Turn. Then pick a letter from an on-screen keyboard. Vowels cost $250. Solve the phrase to keep your money. Five puzzles, and the last one is worth double.',
      look: 'A glittering Las Vegas stage at night. A big striped wheel that slows down with a clicking pointer, and white letter tiles that light up and turn one at a time.' },
    { name: 'Millionaire', who: '1 player', hat: 'crown',
      make: 'a Who Wants to Be a Millionaire style quiz for one player',
      how: 'Fifteen questions from $100 to $1,000,000, each harder than the last, four answers each. Three lifelines: 50/50, ask the audience, and switch the question. Safe at $1,000 and $32,000. I can walk away with the money at any time.',
      look: 'A dark studio with two spotlights that close in as the money goes up. Long blue answer bars with pointed ends, a glowing money ladder, and a tense pause before each answer turns green or red.' },
    { name: 'Heads Up', who: 'Everyone', hat: 'band',
      make: 'a Heads Up style guessing game for the whole room',
      how: 'One person holds the phone sideways on their forehead and everyone else gives clues. One giant word at a time, 60 seconds a turn. Someone else taps the right half for "got it" or the left half for "pass". At least 80 words in four decks, no repeats, and a recap of hits and misses after each turn.',
      look: 'Bold party posters. One flat bright colour per card, the word as big as it can possibly fit, a full green flash for a hit, an orange one for a pass, and a loud countdown for the last ten seconds.' },
    { name: 'Escape room', who: 'Alone or together', hat: 'hard',
      make: 'an escape room to solve alone or together',
      how: 'Three connected rooms and a 30 minute clock. Tap things in the room to search them, pick up objects, and use them somewhere else. Six puzzles that build on each other: a code, a pattern, a hidden object, a riddle, a lock and a final twist. Three hints if we get stuck. Every puzzle must be solvable from clues in the rooms.',
      look: 'Illustrated rooms drawn in SVG with lamplight, long shadows and small things that move. Objects glow softly when you find them, and the last door opens with a real moment.' },
    { name: 'Murder mystery', who: 'Alone or together', hat: 'sleuth',
      make: 'a murder mystery to solve alone or together',
      how: 'One victim, six suspects with a secret each, and five places to search. We question suspects, collect clues in a notebook and catch people lying. After ten moves we must accuse someone. Choose the killer at random from three possible solutions, so it can be played again, and make every clue fit the answer.',
      look: 'A 1930s detective novel. Ink portraits drawn in SVG, cream paper, deep green and one blood red, typewriter text for the clues, and a red string board that fills in as we go.' },
    { name: 'Arcade game', who: '1 player', hat: 'cap',
      make: 'a one thumb arcade game for one player',
      how: 'Drag to move. Catch the good things, dodge the bad ones, grab the odd power-up. It gets faster, I have three lives, and it remembers my high score.',
      look: 'Chunky 8-bit pixel art drawn on a canvas in six colours, with a moving background, screen shake on a hit and a proper title screen.' },
    { name: 'Crossword', who: '1 player', hat: 'specs',
      make: 'a crossword for one player',
      how: 'About 16 words that really cross, with clues that go from easy to sneaky. Tap a square to type, tap it again to switch direction. The clue I am on stays in view above the keyboard. Buttons to check a word or show a letter. Place the words with code that checks every crossing, so the grid is never wrong.',
      look: 'A good Sunday newspaper. Black and white, sharp serif headings, one accent colour for the word I am on, and a finished puzzle that stamps itself "Solved" with my time.' }
  ];
  const TOPICS = [
    ['Sports', 'sports'], ['Hockey', 'hockey'], ['Our family', 'our family'], ['Christmas', 'Christmas'], ['Movies', 'movies'], ['Music', 'music'],
    ['Food', 'food'], ['Travel', 'travel'], ['Canada', 'Canada'], ['History', 'history'], ['Animals', 'animals'], ['The 1980s', 'the 1980s']
  ];
  const prompt = (g, t) => {
    const G = LIST[g], [label, about] = TOPICS[t], fam = label === 'Our family';
    return `Build me ${G.make}, all about ${about}.${fam ? ' First ask me ten quick questions about us, one at a time, so everything in it is real.' : ''}\n\n` +
      `How it plays: ${G.how}\n\n` +
      `The look: ${G.look} Make the ${fam ? 'family' : about} theme show in the artwork, the colours and the small details, not just the words.\n\n` +
      `Make it one HTML file I can play by touch on my phone or iPad, upright or sideways. Big buttons, and text I can read from across the room. Animate the big moments, add short sound effects with a mute button, and end with a winner screen and Play again. ` +
      `${fam ? 'Use only what I tell you about us.' : 'Use real, specific, correct facts, easy ones first, with a few surprises.'} No purple gradients, no emoji for pictures, no long instructions. It has to work in Safari on an iPhone, so no 3D card flips, and never put a hidden answer on the page until it is revealed. Before you show me, test it start to finish and fix anything broken, cut off or too small.`;
  };
  return { LIST, TOPICS, prompt };
})();
