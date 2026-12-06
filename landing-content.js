/* =====================================================================
   PREMIERE LANDING PAGE — ALL TEXT & PICTURES LIVE HERE
   ---------------------------------------------------------------------
   Change any value below, save, refresh. No HTML or CSS needed.
   • Wrap a word in <em>…</em> to make it italic + accent colour in a headline.
   • {days} is replaced with TRIAL_DAYS from cloud-config.js.
   • Delete an item from a list to remove it; copy one to add another.
   • Two audiences: "couple" and "friends". Link straight to one with
     index.html?for=couple  or  index.html?for=friends  (great for ads).
   ===================================================================== */
window.SITE = {
  brand: {
    name: 'premiere',
    mark: 'P',
    tagline: 'A little cinema for the people who matter most.',
  },

  links: {
    create: 'netflix.html?edit=1', // straight into the real page: customise → Save & publish → sign in → pay → share
    sample: 'netflix.html',
    signIn: 'login.html',
    myGifts: 'my-gifts.html',
  },

  nav: [
    { label: 'How it works', href: '#how' },
    { label: 'Two ways', href: '#ways' },
    { label: 'The experience', href: '#experience' },
    { label: 'Stories', href: '#stories' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],

  // Which audience shows first when someone arrives without ?for=
  defaultAudience: 'couple',
  switchLabel: 'Who is it for?',

  /* -------------------------------------------------------------------
     AUDIENCES — everything that changes when the visitor flips the switch
     ------------------------------------------------------------------- */
  audiences: {
    couple: {
      label: 'For my partner',
      icon: '♥',
      hero: {
        eyebrow: 'For the one you love',
        title: 'Their birthday. <em>Your love story.</em>',
        lead: 'Turn your photos, videos and inside jokes into a private, cinematic birthday page — a love letter they can press play on.',
        primaryCta: 'Make it for my partner',
        chips: ['Private — just the two of you', 'A love note as the finale', 'Ready before midnight'],
        previewTitle: 'Happy Birthday',
        previewDefaultName: 'My Love',
        previewPlaceholder: 'Their name or nickname',
        // Replace with real photos of the two of you for the best result.
        images: ['assets/netflix/slide-2.jpg', 'assets/netflix/slide-7.jpg', 'assets/netflix/slide-4.jpg', 'assets/netflix/slide-6.jpg'],
      },
      steps: {
        title: 'Three steps to <em>“you did this for me?”</em>',
        lead: 'No design skills, no editing apps. Just your favourite moments together.',
        items: [
          { icon: '♥', title: 'Start your love story', text: 'Add their name or nickname and a love note. Your private gift link is ready instantly.' },
          { icon: '＋', title: 'Add your moments', text: 'Upload photos and videos of you two — first dates, trips, silly selfies. Invite their best friends to add a surprise or two.' },
          { icon: '▶', title: 'Send it at midnight', text: 'Share one link when the clock strikes twelve. They get an intro, your story in rows, and your message as the finale.' },
        ],
      },
      roles: {
        title: 'Made by you, <em>starring them.</em>',
        items: [
          { tag: 'You', title: 'The storyteller', points: ['Pick the moments that tell your story', 'Write the note they’ll read last', 'Change any photo or line, any time'] },
          { tag: 'Close friends', title: 'Surprise guests (optional)', points: ['Send them the upload link', 'They add a video message or old photo', 'No app, no sign-up, no passwords'] },
          { tag: 'Your partner', title: 'The star of the show', points: ['A cinematic intro with their name', 'Your memories, like their own streaming app', 'Your love note as the finale'] },
        ],
      },
      ideas: {
        title: 'Ideas for <em>your story.</em>',
        lead: 'Not sure what to add? Start with these.',
        items: ['The first photo of you two', 'The day you met', 'Your first trip together', 'Every “us” selfie', 'Date nights', 'A video saying why you love them', 'Their favourite song moment', 'Places you’ll go next'],
      },
      messagePlaceholder: 'Happy birthday, my love. Here’s every moment I never want to forget…',

      // The guided chat (see `chat` further down). {name} = the name they typed.
      chat: {
        option: 'My partner',
        picked: 'It’s for my partner ♥',
        reply: 'A love story — the best genre. I’ll set it up as a private page, just for the two of you.',
        askName: 'What do you call them? A name or a nickname is perfect.',
        ready: 'Lovely. “Happy Birthday {name}” goes up on the big screen. Ready when you are.',
        readyNoName: 'No problem — you can add their name in the next step. Ready when you are.',
        cta: 'Start {name}’s love story',
        ctaNoName: 'Make it for my partner',
        ticketFor: 'My partner',
      },

      /* The animated film in the hero (film.js). {name} = the name typed
         under the film (or hero.previewDefaultName). Keep lines short —
         they sit on small cards inside the film.
         Chapters 4–6 (intro, home screen, player) are real screenshots of
         the birthday page, so their look is not set here; only the name
         and the end-credit lines below are written over them. */
      film: {
        chapters: ['Start your love story', 'Add your moments', 'Send it at midnight', 'The big reveal', 'Their own streaming page', 'The love-note finale'],
        formTitle: 'A birthday gift for…',
        nameLabel: 'Who’s the birthday star?',
        noteLabel: 'Your love note — it plays last',
        note: 'Happy birthday, my love. Here’s every moment I never want to forget ♥',
        link: 'premiere.gift/just-for-you',
        uploadTitle: 'Our moments, for {name}',
        uploadSub: 'Just you — or a few of their best friends too',
        friend: 'Riya',
        friendAction: 'added a surprise video 🎥',
        clockKicker: 'Midnight',
        clockLine: 'It’s officially their birthday.',
        chatWith: '♥ {name}',
        sent: 'Happy birthday, my love ♥ press play',
        reply: 'wait… you made this?? 😭❤️',
        creditsLines: ['Thank you for every single moment.', 'Here’s to another year of us.'],
        creditRows: [['Starring', '{name}'], ['Written & directed by', 'Someone who loves you']],
        endLine: 'Make theirs in two minutes.',
        endCta: 'Create a gift',
        hero: 'assets/netflix/slide-7.jpg',
        avatar: 'assets/netflix/profile-2.jpg',
        images: ['assets/netflix/slide-2.jpg', 'assets/netflix/slide-7.jpg', 'assets/netflix/slide-4.jpg', 'assets/netflix/slide-6.jpg', 'assets/netflix/slide-1.jpg', 'assets/netflix/slide-9.jpg', 'assets/netflix/moment-1.jpg', 'assets/netflix/slide-5.jpg'],
      },
    },

    friends: {
      label: 'For friends & family',
      icon: '✦',
      hero: {
        eyebrow: 'For the people who make life a story',
        title: 'Every life deserves a <em>premiere.</em>',
        lead: 'Collect photos and videos from everyone who loves them, and turn it all into a private, cinematic birthday page they can press play on.',
        primaryCta: 'Create their gift',
        chips: ['Everyone adds their photos', 'Guests need no app or login', { text: 'Free for {days} days', when: 'free' }, { text: 'From ₹199', when: 'paid' }],
        previewTitle: 'Happy Birthday',
        previewDefaultName: 'Nuel',
        previewPlaceholder: 'Type a name',
        images: ['assets/netflix/hero-1.jpg', 'assets/netflix/moment-6.jpg', 'assets/netflix/moment-2.jpg', 'assets/netflix/moment-1.jpg'],
      },
      steps: {
        title: 'Three small steps. <em>One very big feeling.</em>',
        lead: 'You set the scene. Friends and family bring the memories. Then you share the surprise.',
        items: [
          { icon: '✧', title: 'Start their story', text: 'Sign in, add their name and a short note. You get a private gift link and a QR code instantly.' },
          { icon: '＋', title: 'Bring everyone in', text: 'Share the link in the group chat. Anyone can drop in photos and videos from their phone — no account needed.' },
          { icon: '▶', title: 'Press play together', text: 'On the big day, send them the link. They get an intro, their own profile, rows of memories and a finale.' },
        ],
      },
      roles: {
        title: 'One gift, <em>a whole crowd of love.</em>',
        items: [
          { tag: 'The organiser', title: 'You set it up', points: ['Create the gift in under two minutes', 'Share one link or a QR code', 'Edit any text or picture right on the page'] },
          { tag: 'Friends & family', title: 'They add the memories', points: ['Open the link, tap upload, done', 'Photos and videos straight from the camera roll', 'Grandparents included — it opens in any browser'] },
          { tag: 'The birthday star', title: 'They press play', points: ['A cinematic intro made just for them', 'Browse every memory like a streaming app', 'A slideshow and a personal finale message'] },
        ],
      },
      ideas: {
        title: 'Ideas to ask <em>everyone for.</em>',
        lead: 'Drop these into the group chat with the upload link.',
        items: ['Childhood photos from family', 'Old school & college pics', 'The best night out', 'Group trips', 'Birthday video wishes', 'Messages from people far away', 'Family celebrations', 'That one photo they hate (lovingly)'],
      },
      messagePlaceholder: 'Happy birthday! We all put this together for you…',

      chat: {
        option: 'A friend or family member',
        picked: 'It’s for a friend or family member ✦',
        reply: 'A crowd-pleaser! I’ll set it up so everyone who loves them can add photos — no app, no login.',
        askName: 'Who’s the birthday star?',
        ready: 'Perfect. “Happy Birthday {name}” goes up on the big screen. Ready when you are.',
        readyNoName: 'No problem — you can add their name in the next step. Ready when you are.',
        cta: 'Create {name}’s gift',
        ctaNoName: 'Create their gift',
        ticketFor: 'Friends & family',
      },

      // Chapters 4–6 are real screenshots of the birthday page (see the note in "couple" above).
      film: {
        chapters: ['Start their story', 'Everyone adds memories', 'Share one link', 'The big reveal', 'Their own streaming page', 'The grand finale'],
        formTitle: 'A birthday gift for…',
        nameLabel: 'Who’s the birthday star?',
        noteLabel: 'A note from everyone — it plays last',
        note: 'Happy birthday! Everyone who loves you put this together ✦',
        link: 'premiere.gift/our-surprise',
        uploadTitle: 'Memories for {name}',
        uploadSub: 'Friends & family are adding theirs right now',
        friend: 'Mum',
        friendAction: 'added 12 childhood photos 📸',
        clockKicker: 'The big day',
        clockLine: 'It’s their birthday. Send the link.',
        chatWith: '{name}',
        sent: 'Happy birthday!! 🎉 we made you something — press play',
        reply: 'I’m actually crying 😭 thank you all!!',
        creditsLines: ['Thank you for every single moment.', 'Here’s to another year of memories together.'],
        creditRows: [['Starring', '{name}'], ['Produced by', 'Everyone who loves you']],
        endLine: 'Make theirs in two minutes.',
        endCta: 'Create a gift',
        hero: 'assets/netflix/hero-1.jpg',
        avatar: 'assets/netflix/profile-1.jpg',
        images: ['assets/netflix/moment-1.jpg', 'assets/netflix/moment-2.jpg', 'assets/netflix/moment-6.jpg', 'assets/netflix/slide-1.jpg', 'assets/netflix/moment-3.jpg', 'assets/netflix/moment-5.jpg', 'assets/netflix/slide-9.jpg', 'assets/netflix/moment-4.jpg'],
      },
    },
  },

  /* -------------------------------------------------------------------
     THE GUIDED CHAT — two questions, then one button that carries the
     answers into the gift form (the audience and the name are filled in
     for them). Each audience's own replies live in audiences.<key>.chat.
     ------------------------------------------------------------------- */
  chat: {
    eyebrow: 'Start here',
    title: 'Two questions. <em>Then it’s showtime.</em>',
    lead: 'Answer in ten seconds and the stage is set — your answers are filled in for you on the gift form.',
    host: 'Premiere',
    hostStatus: 'Your birthday concierge',
    hello: 'Hi! Let’s plan a birthday surprise.',
    askWho: 'First things first — who is it for?',
    nameLabel: 'Their name or nickname',
    send: 'Send',
    skipName: 'I’ll add it later',
    skipped: 'I’ll add the name later',
    restart: 'Start over',
    sampleCta: 'See the sample page first',
    // The little ticket beside the chat fills in as they answer.
    ticket: {
      kicker: 'Admit one',
      title: 'A birthday premiere',
      forLabel: 'Made for',
      starLabel: 'Starring',
      priceLabel: 'Price',        // the value comes from pricing.ticketPrice below
      empty: '· · ·',
      foot: 'Private link · no app needed',
    },
  },

  // Small labels and button texts used around the page
  labels: {
    skip: 'Skip to content',
    signIn: 'Sign in',
    menu: 'Open navigation',
    watchSample: 'Watch the sample',
    nowShowing: 'Now showing',
    previewAria: 'A 30-second video of the sample birthday page: Who’s watching, the home screen, the rows of memories, the slideshow and the end credits',
    previewPlay: 'Play the preview',
    previewPause: 'Pause the preview',
    previewFull: 'Watch the preview full screen',
    previewChapter: 'Jump to',
    nameTry: 'Type their name — this is the title on their page',
    openSample: 'Open the full sample page',
    factsAria: 'Premiere at a glance',
    stepsEyebrow: 'How it works',
    stepWord: 'Act',
    rolesEyebrow: 'Who’s involved',
    ideasEyebrow: 'What to put in it',
    previewVersion: 'Preview this version',
    wayActive: 'Showing now',
    comingSoon: 'Coming soon',
  },

  /* -------------------------------------------------------------------
     THE HERO VIDEO — a real screen recording of the sample birthday page
     (netflix.html), exactly as the birthday person sees it. It is a normal
     video file, so it plays on every phone and opens full screen.
     If the birthday page design changes, record it again and replace the
     three files (same names). `chapters` are the tappable parts under the
     video: `at` is the second each part starts.
     ------------------------------------------------------------------- */
  preview: {
    video: 'assets/landing/preview-720.mp4',        // laptops and tablets
    videoSmall: 'assets/landing/preview-480.mp4',   // phones (a much smaller download)
    poster: 'assets/landing/preview-poster.jpg',    // shown before it plays
    posterAlt: 'The sample birthday page: “Happy Birthday Nuel” written over a party photo, with a Play button and a Top 5 Trending row',
    seconds: 30,
    bigPlay: 'Play the 30-second preview',
    chapters: [
      { at: 0, label: 'Who’s watching?' },
      { at: 2.7, label: 'Their own home screen' },
      { at: 6.0, label: 'Rows of memories' },
      { at: 13.5, label: 'Press play' },
      { at: 23.0, label: 'The end credits' },
    ],
  },

  /* -------------------------------------------------------------------
     SOCIAL PROOF — facts strip, testimonials and the "gifts being made" feed
     -------------------------------------------------------------------
     isSample: true  → the page shows a small "Illustrative examples" line
     under that block, because these entries are written examples, not
     real customer quotes. When you have REAL customers: replace the
     entries with their real words (with permission) and set isSample to
     false. Never leave invented quotes presented as real reviews.
     ------------------------------------------------------------------- */
  // `when: 'free'` = shown only while pricing.paymentsLive is false; `when: 'paid'` = only once it is true.
  facts: [
    { value: '2 min', label: 'to create a gift' },
    { value: '0', label: 'apps to install' },
    { value: '₹0', label: 'to start, for {days} days', when: 'free' },
    { value: '₹199', label: 'to start, for 24 hours', when: 'paid' },
    { value: '100%', label: 'private — link-only access' },
  ],

  testimonials: {
    eyebrow: 'Kind words',
    title: 'The reactions are <em>the whole point.</em>',
    lead: 'What it feels like to send — and to receive.',
    isSample: true,
    sampleTag: 'Illustrative examples',   // short label shown above the quotes while isSample is true
    sampleNote: 'Illustrative examples of the kind of reaction Premiere is made for.',
    items: [
      { audience: 'couple', quote: 'I sent it at 12:00 sharp. She called me in tears before I could even say happy birthday. Best gift I have ever given.', name: 'Aarav', role: 'Made it for his girlfriend', place: 'Hyderabad', image: 'assets/netflix/profile-1.jpg' },
      { audience: 'friends', quote: 'Forty of us added photos from the group chat and nobody had to install anything. Mum cried at the childhood row.', name: 'Meera', role: 'Organised a 30th birthday', place: 'Bengaluru', image: 'assets/netflix/profile-2.jpg' },
      { audience: 'couple', quote: 'It felt like a real streaming show about us. The love note at the end got me every single time.', name: 'Kavya', role: 'Received it from her partner', place: 'Chennai', image: 'assets/netflix/profile-3.jpg' },
      { audience: 'friends', quote: 'My grandparents uploaded their old wedding photos straight from the phone. That was the moment of the party.', name: 'Rohan', role: 'Surprised his sister', place: 'Pune', image: 'assets/netflix/profile-4.jpg' },
      { audience: 'couple', quote: 'Our long-distance anniversary, our first video call, every trip. In two minutes it looked like a film.', name: 'Ishita', role: 'Made it from another city', place: 'Mumbai', image: 'assets/netflix/profile-2.jpg' },
      { audience: 'friends', quote: 'Way better than a card and a cake. We played it on the TV and the whole room went quiet.', name: 'Dev', role: 'Best friend & organiser', place: 'Delhi', image: 'assets/netflix/profile-1.jpg' },
    ],
  },

  activity: {
    title: 'Gifts being made right now',
    isSample: true,
    sampleTag: 'Example',                 // short label shown beside the feed while isSample is true
    sampleNote: 'Example feed, shown to illustrate the experience.',
    items: [
      'Someone in Hyderabad just started a gift for their partner ♥',
      'A family in Chennai added 14 childhood photos 📸',
      'A birthday premiere went out in Pune 🎬',
      'Friends in Bengaluru are filling a surprise page ✦',
      'A love note was just sent at midnight ♥',
      'A gift was opened — and someone cried 😭',
    ],
  },

  // The "Two ways to celebrate" cards
  ways: {
    eyebrow: 'Two ways to celebrate',
    title: 'Who are you <em>making it for?</em>',
    cards: [
      {
        audience: 'couple',
        image: 'assets/netflix/slide-2.jpg',
        tag: 'For couples',
        title: 'A love letter they can press play on',
        text: 'Your relationship, told like a series. Just you, or with a little help from their best friends.',
        points: ['Your story in rows: firsts, trips, date nights', 'A love note as the grand finale', 'Perfect for a midnight surprise'],
        cta: 'Make it for my partner',
      },
      {
        audience: 'friends',
        image: 'assets/netflix/hero-1.jpg',
        tag: 'For friends & family',
        title: 'Everyone’s memories, one premiere',
        text: 'One link in the group chat. Friends, cousins and grandparents all add their favourite moments.',
        points: ['Unlimited contributors, no sign-up', 'Photos & videos from every phone', 'Great for milestone birthdays'],
        cta: 'Create a group gift',
      },
    ],
  },

  // The scrolling strip of memories under the hero
  reel: [
    'assets/netflix/moment-1.jpg', 'assets/netflix/slide-2.jpg', 'assets/netflix/moment-2.jpg',
    'assets/netflix/slide-7.jpg', 'assets/netflix/moment-6.jpg', 'assets/netflix/slide-4.jpg',
    'assets/netflix/slide-1.jpg', 'assets/netflix/slide-9.jpg', 'assets/netflix/moment-5.jpg',
    'assets/netflix/slide-5.jpg', 'assets/netflix/moment-3.jpg', 'assets/netflix/slide-6.jpg',
  ],

  experience: {
    eyebrow: 'The experience',
    title: 'Their story, <em>on the big screen.</em>',
    lead: 'From the first logo reveal to the final “Happy Birthday”, the page turns a pile of photos into something they’ll want to watch twice.',
    /* The pictures below are REAL screenshots of the sample birthday page
       (netflix.html), as the birthday person sees it — not drawings. If the
       birthday page design changes, take new screenshots and replace the
       files in assets/landing/ (same names) so this section never shows an
       out-of-date look. `screenshot` is the one used when a feature has no
       picture of its own. */
    screenshot: 'assets/landing/real-home.webp',
    screenshotAlt: 'The sample birthday page: “Happy Birthday Nuel” written over a party photo, with Play and More Info buttons and a Top 5 Trending row',
    screenLabel: 'premiere / sample birthday page',
    sampleNote: 'Real screenshots of the sample page. Yours shows their name, your photos and your message.',
    features: [
      { title: 'Intro reveal', text: 'A logo animation that opens the show.', image: 'assets/landing/real-intro.webp', alt: 'The intro of the sample birthday page: a red logo glowing on a black screen' },
      { title: 'Who’s watching?', text: 'Profiles with the faces that love them.', image: 'assets/landing/real-profiles.webp', alt: 'The “Who’s watching?” screen of the sample page with four profile pictures' },
      { title: 'Rows of memories', text: 'Top 5 Trending, Continue Watching, My List.', image: 'assets/landing/real-rows.webp', alt: 'Rows of photos on the sample page: Top 5 Trending, Continue Watching and My List' },
      { title: 'Slideshow player', text: 'Photos and videos play like an episode.', image: 'assets/landing/real-player.webp', alt: 'The slideshow player of the sample page showing a party photo with player controls' },
      { title: 'The finale', text: 'Their name and your closing message.', image: 'assets/landing/real-finale.webp', alt: 'The end credits of the sample page: “Happy Birthday, Nuel” and a closing message' },
      { title: 'Works on any screen', text: 'Phone, tablet, laptop or TV browser.', image: 'assets/landing/real-home.webp', phone: 'assets/landing/real-phone-home.webp', alt: 'The sample birthday page on a laptop and on a phone' },
    ],
    cta: 'Open the sample page',
  },

  /* -------------------------------------------------------------------
     PRICING — three plans, one price per birthday page.
     paymentsLive: false → checkout is NOT connected yet. The page then says
       so (freeNote), every plan button reads freeCta, and the lines marked
       `when: 'free'` around this file are shown — because today a gift
       really is free for {days} days and nobody can pay.
     paymentsLive: true  → set this ONLY when people can actually pay and the
       backend keeps a page online for 24 hours / 7 days / without limit.
       The buttons then read each plan's own `cta` and the `when: 'paid'`
       lines replace the free ones. Never show a price people cannot pay,
       or a duration the backend does not keep.
     `key` is remembered when a plan button is clicked (premiere-plan), so
     the gift form can pre-select it once checkout exists.
     ------------------------------------------------------------------- */
  pricing: {
    eyebrow: 'Pricing',
    title: 'Pick how long <em>the show runs.</em>',
    lead: 'One birthday page, three ways to keep it online.',
    paymentsLive: false,
    freeNote: 'Checkout is not open yet — today every gift is free for {days} days.',
    freeCta: 'Start free today',
    sameNote: 'Every plan is the same full birthday page. The only difference is how long it stays online.',
    ticketLabel: 'Admit everyone',        // the small print on the ticket stub
    ticketPrice: { free: '₹0 <small>for {days} days, for now</small>', paid: 'From ₹199' },   // on the little ticket beside the chat
    plans: [
      {
        key: '24h',
        name: '24 hours',
        price: '₹199',
        period: 'for 24 hours',
        text: 'For the big day itself.',
        features: ['Online for 24 hours', 'Photos & videos', 'Private link + QR code', 'Friends can add memories'],
        cta: 'Choose 24 hours',
      },
      {
        key: '7d',
        name: '7 days',
        price: '₹399',
        period: 'for 7 days',
        badge: 'Our pick',
        featured: true,
        text: 'A whole birthday week — time for everyone to watch it twice.',
        features: ['Online for 7 days', 'Photos & videos', 'Private link + QR code', 'Friends can add memories'],
        cta: 'Choose 7 days',
      },
      {
        key: 'unlimited',
        name: 'Unlimited',
        price: '₹599',
        period: 'no time limit',
        text: 'A keepsake they can open again every year.',
        features: ['Online with no time limit', 'Photos & videos', 'Private link + QR code', 'Friends can add memories'],
        cta: 'Choose unlimited',
      },
    ],
  },

  faq: {
    eyebrow: 'Good to know',
    title: 'A few things you might be wondering.',
    items: [
      { q: 'Can I make it just from me, for my partner?', a: 'Yes. You can add every photo and video yourself — inviting friends is completely optional.' },
      { q: 'Does the birthday person need an account?', a: 'No. They just open the viewing link and press play.' },
      { q: 'Do friends and family need to sign in to upload?', a: 'No. Anyone with the upload link can add photos and videos from any phone browser — no app, no account.' },
      { q: 'Who can see the gift?', a: 'Only people with the link. Each gift has a long, random code and there is no public gallery or search.' },
      { q: 'Can I preview it before sharing?', a: 'Yes. After creating a gift you get a link to open its birthday page, and you can <a href="netflix.html">explore the sample</a> right now.' },
      { q: 'What does it cost right now?', a: 'Nothing. Checkout is not open yet, so today every gift is free for {days} days. The plans above show what it will cost once payment is switched on.', when: 'free' },
      { q: 'What happens after {days} days?', a: 'The gift expires and its uploads are deleted automatically, so save your favourite photos before then.', when: 'free' },
      { q: 'How long does the page stay online?', a: 'As long as the plan you pick: 24 hours, 7 days, or with no time limit.', when: 'paid' },
      { q: 'What happens when my plan ends?', a: 'The page goes offline and its uploads are deleted automatically, so save your favourite photos before then. The unlimited plan has no end date.', when: 'paid' },
      { q: 'Can I change the text and photos later?', a: 'Yes. Open the birthday page, tap Edit, then click any text or picture to change it.' },
    ],
  },

  closing: {
    eyebrow: 'The credits start with you',
    title: 'Make their next birthday <em>unforgettable.</em>',
    text: 'For the love of your life, or everyone who loves them.',
    // small line under the buttons — keep it true (free = while pricing.paymentsLive is false)
    note: { free: 'Free for {days} days for now · No payment needed', paid: 'From ₹199 · Private link · No app needed' },
    // The "end credits" shown above the buttons. {name} = the name they typed.
    credits: [
      { role: 'Starring', name: '{name}' },
      { role: 'Directed by', name: 'You' },
      { role: 'Memories by', name: 'Everyone who loves them' },
    ],
    creditsNoName: 'Someone you love',    // shown in place of {name} until they type one
  },

  footer: {
    links: [
      { label: 'How it works', href: '#how' },
      { label: 'For couples', href: 'index.html?for=couple' },
      { label: 'For friends & family', href: 'index.html?for=friends' },
      { label: 'Sample page', href: 'netflix.html' },
      { label: 'My gifts', href: 'my-gifts.html' },
      { label: 'Sign in', href: 'login.html' },
    ],
    note: 'Made for birthdays, not feeds.',
    copyright: '© 2026 Premiere',
  },
};
