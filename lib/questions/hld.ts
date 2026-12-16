import { SOURCES as S } from "./sources";
import type { HldQuestion } from "./types";

export const HLD_QUESTIONS: HldQuestion[] = [
  {
    kind: "hld",
    slug: "design-news-feed",
    title: "Design a social news feed",
    level: "Hard",
    minutes: 45,
    summary: "An endless feed of mixed posts where people can react and publish.",
    asked: [{ company: "meta", source: S.meta }],
    clarify: [
      "Which post types are in scope: text, images, video?",
      "Is the feed ranked or in time order?",
      "Do new posts appear live, or on refresh?",
    ],
    requirements: [
      "Scroll through a personal feed without reaching an end.",
      "React to a post and see the change at once.",
      "Publish a post with text and images.",
      "The first posts show quickly on a mid-range phone.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "Render the shell and first few posts on the server, so content shows before the JavaScript runs. Load the composer and video player on demand.",
          "Split the client into a data layer with a normalized store, a feed list, and one component per post type chosen from a registry.",
        ],
      },
      {
        title: "Data and API",
        points: [
          "Store posts and users by id, with the feed as a list of post ids. A reaction then updates the post everywhere it appears.",
          "GET /feed?cursor=…&limit=10 returns posts and the next cursor. Page numbers would repeat or skip posts in a feed that keeps changing.",
          "POST /posts carries an id made on the client, so a retry can't publish twice.",
        ],
      },
      {
        title: "Performance",
        points: [
          "Keep only posts near the screen in the DOM. Heights vary, so measure each post and remember its height.",
          "Send image dimensions with the data to reserve space and avoid layout shift. Lazy-load everything below the first screen.",
          "Fetch the next page about two screens early.",
        ],
      },
      {
        title: "Reactions and fresh posts",
        points: [
          "Update a reaction immediately and roll it back with a message if the request fails. If someone taps repeatedly, send only the final state.",
          "Don't insert new posts above someone who is reading. Show a \"new posts\" button instead.",
        ],
      },
      {
        title: "Trade-offs to mention",
        points: [
          "Removing off-screen posts saves memory but breaks the browser's find-in-page and complicates focus.",
          "Polling is enough for a \"new posts\" button. A live connection per user is worth it only if other features share it.",
        ],
      },
    ],
    followUps: ["How do you bring users back to the same spot after opening a post?", "What changes for a user on a 2G connection?", "How would you add ads without slowing the feed?"],
  },
  {
    kind: "hld",
    slug: "design-chat-app",
    title: "Design a web chat app",
    level: "Hard",
    minutes: 45,
    summary: "One-to-one and group messaging that stays correct through bad connections and several open tabs.",
    asked: [
      { company: "uber", source: S.uberSenior },
      { company: "airbnb", source: S.airbnb },
      { company: "linkedin", source: S.linkedin },
    ],
    clarify: [
      "One-to-one only, or groups too? How large?",
      "Should people be able to read and write while offline?",
      "Are messages end-to-end encrypted? That rules out searching them on the server.",
    ],
    requirements: [
      "Send and receive messages in real time, in a consistent order.",
      "Show sending, sent, delivered, read and failed states.",
      "Open old conversations instantly and load history on scroll.",
      "Lose nothing when the connection drops.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "The screen reads only from a local store backed by IndexedDB. A sync layer moves data between that store and the server.",
          "Use a WebSocket for live events and plain HTTP for history and uploads, which are easier to cache and retry.",
          "Share one connection between tabs: one tab owns the socket and passes events on through BroadcastChannel.",
        ],
      },
      {
        title: "Data model",
        points: [
          "Message: client id, server id, conversation id, sender, body, status and a per-conversation sequence number from the server.",
          "Order by the server's sequence, not the device clock, which can be wrong. Unsent messages go last.",
          "Conversation: members, last message, unread count and the last sequence read.",
        ],
      },
      {
        title: "Sending a message",
        points: [
          "Save it locally as \"sending\" and show it at once, then send it with its client id.",
          "The server's reply matches on that id and fills in the server id and sequence. A retry with the same id can't create a duplicate.",
          "Keep unsent messages in a stored outbox, so they survive a reload.",
        ],
      },
      {
        title: "Reconnecting",
        points: [
          "Retry with growing, randomised delays, so clients don't all return at once after an outage.",
          "On reconnect, send the last sequence seen per conversation and fetch the gap. A missing number in live events triggers the same fetch.",
        ],
      },
      {
        title: "Rendering and safety",
        points: [
          "Keep only visible messages in the DOM. When older ones load above, adjust the scroll so the text doesn't jump.",
          "Render messages as text, never HTML, and only allow http and https links.",
          "Announce new messages politely to screen readers, without reading out loaded history.",
        ],
      },
    ],
    followUps: ["How do typing indicators avoid flooding the socket?", "What happens on logout on a shared computer?", "How would you search messages?"],
  },
  {
    kind: "hld",
    slug: "design-calendar",
    title: "Design a calendar app",
    level: "Hard",
    minutes: 45,
    summary: "Day, week and month views with repeating events, overlaps and time zones.",
    asked: [{ company: "uber", source: S.uber }],
    clarify: [
      "Which views matter most? Week view has the hardest layout.",
      "Are repeating events and invitations in scope?",
      "Can several people edit the same calendar?",
    ],
    requirements: [
      "Switch between day, week and month, and move through time quickly.",
      "Create events by dragging, then move or resize them.",
      "Show overlapping events side by side.",
      "Show correct times when the user or the event changes time zone.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "Keep the view and date in the URL, so Back, refresh and sharing work.",
          "Use one event store for all views. Each view asks for a date range and only handles layout.",
          "Fetch the visible range plus the one on either side, so moving a week feels instant.",
        ],
      },
      {
        title: "Data model",
        points: [
          "Store start and end in UTC together with the event's time zone name. An offset alone breaks when daylight saving changes.",
          "Store all-day events as dates with no time, or they shift by a day for some users.",
          "Store a repeating event once as a rule plus its exceptions. Expand it only for the range on screen.",
        ],
      },
      {
        title: "Laying out overlaps",
        points: [
          "Sort the day's events by start, then group those that overlap, directly or through a chain.",
          "Inside a group, put each event in the first column that's free. Width is one divided by the number of columns.",
          "Position with top and height from the start time and length. Recalculate only the day that changed.",
        ],
      },
      {
        title: "Editing",
        points: [
          "While dragging, move the event with a transform and snap to 15 minutes. Save only on drop.",
          "For repeating events, ask whether the change is for this one, this and later ones, or all.",
          "Show the change at once. Send the version you edited, so the server can reject it if someone else changed it first.",
        ],
      },
      {
        title: "Accessibility",
        points: [
          "Use a grid with arrow-key movement, and read out each event's title, date and time.",
          "Dragging needs a keyboard alternative. The edit form can be it.",
        ],
      },
    ],
    followUps: ["How do you draw an event that crosses midnight?", "How would you show ten colleagues' calendars together?", "How do reminders work when the tab is closed?"],
  },
  {
    kind: "hld",
    slug: "design-sprint-board",
    title: "Design a sprint board",
    level: "Hard",
    minutes: 45,
    summary: "A drag-and-drop issue board that a whole team edits at the same time.",
    asked: [{ company: "atlassian", source: S.atlassian }],
    clarify: [
      "How many issues can a board hold: 50 or 5,000?",
      "Do teammates' changes need to appear live?",
      "Can some moves be forbidden, such as straight from To do to Done?",
    ],
    requirements: [
      "Show issues in columns by status and drag them between and within columns.",
      "Filter by person, label and text.",
      "See teammates' changes without refreshing.",
      "Everything that can be dragged can also be moved with a keyboard.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "Split the page into a board, columns and cards, with issue details in a panel that loads on demand and has its own URL.",
          "Load the board's structure and card summaries together. Fetch full issue details only when one is opened.",
        ],
      },
      {
        title: "Data model",
        points: [
          "Store issues by id, and work out each column's list from status and rank.",
          "Give each issue a rank that sorts as text. Dropping a card between two others creates a rank between theirs, so a move updates one issue instead of renumbering the column.",
        ],
      },
      {
        title: "Moving a card",
        points: [
          "PATCH /issues/:id sends the new status, its new neighbours and the version the user saw. The server picks the final rank.",
          "Move the card immediately. If the server refuses, return it and say why.",
          "Check forbidden moves on the client to grey out columns, and again on the server because the client can be out of date.",
        ],
      },
      {
        title: "Working together",
        points: [
          "Subscribe to one live channel per board. Each event carries an issue id, the changed fields and a version. Ignore versions you already have.",
          "Hold incoming changes for a card the user is dragging, and apply them on drop.",
          "For most fields, the last write winning is fine. Long descriptions need a conflict warning or real co-editing.",
        ],
      },
      {
        title: "Performance and accessibility",
        points: [
          "Memoize cards and pass ids instead of objects, so one move redraws two columns, not the whole board.",
          "Keep only visible cards in the DOM once columns get long.",
          "Offer a \"Move to\" menu or arrow keys on a picked-up card, and announce where it landed.",
        ],
      },
    ],
    followUps: ["Two people move the same card at once. What does each see?", "How would you support undo?", "What would you measure to know the board is slow?"],
  },
  {
    kind: "hld",
    slug: "design-autocomplete",
    title: "Design an autocomplete component",
    level: "Medium",
    minutes: 40,
    summary: "A suggestion box many teams can reuse, from site search to an emoji picker.",
    asked: [
      { company: "meta", source: S.meta },
      { company: "google", source: S.google },
      { company: "amazon", source: S.amazonReports },
    ],
    clarify: [
      "Is the data small enough to ship to the browser, as with emoji, or does it live on a server?",
      "Are results plain text, or rows with pictures and groups?",
      "Who uses it: one page, or every team in the company?",
    ],
    requirements: [
      "Show relevant suggestions within about 100 ms of the user pausing when data is local or cached.",
      "Never show results for an older query.",
      "Let teams change the data source and the look without copying the component.",
      "Work with a keyboard, a screen reader and a phone.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "Separate three parts: an input, a results list, and a controller that owns the query, the status and the highlighted item.",
          "The controller talks to a data source with one function, search(query, signal). Local data and an API then look the same.",
          "Offer the logic as a hook and a styled component on top, so teams can replace the look and keep the behaviour.",
        ],
      },
      {
        title: "Component API",
        points: [
          "Required: a data source and onSelect. Optional: minimum length, delay, result limit and a function to draw a row.",
          "Good defaults matter more than many options: about 200 ms delay and 10 results.",
        ],
      },
      {
        title: "Cache",
        points: [
          "Cache by normalized query: trimmed and lower case. Going back a letter should never wait for the network.",
          "Give entries a lifetime that suits the data: minutes for products, seconds for stock prices. Cap the size and drop the least recently used.",
          "If the earlier query returned its full set of matches, filter those for a longer query instead of asking again.",
        ],
      },
      {
        title: "Local data, such as emoji",
        points: [
          "Around 4,000 names and keywords can be searched in the browser. Build a prefix index once and load it when the picker is first used.",
          "Rank exact matches first, then prefixes, then keywords, and lift recently used items.",
        ],
      },
      {
        title: "Reliability and accessibility",
        points: [
          "Abort older requests and also compare the query before showing a reply. Some replies arrive despite an abort.",
          "On failure, keep the input usable and let Enter run a normal search.",
          "Follow the combobox pattern: focus stays in the input, and the highlighted option is announced.",
        ],
      },
    ],
    followUps: ["How would you measure whether suggestions are useful?", "What changes for languages typed with an input method, such as Japanese?", "How do you ship a breaking change to 40 teams?"],
  },
  {
    kind: "hld",
    slug: "design-email-client",
    title: "Design an email client",
    level: "Hard",
    minutes: 45,
    summary: "A fast inbox that works offline, shows untrusted HTML safely and never loses a draft.",
    asked: [{ company: "microsoft", source: S.microsoft }],
    clarify: [
      "Is the mail backend given, so we design only the web app?",
      "Does it need to work offline?",
      "How large can a mailbox get?",
    ],
    requirements: [
      "Browse folders, read threads and search.",
      "Write, save and send mail with attachments.",
      "Archive or delete many messages at once, with undo.",
      "Show an email safely, whatever its sender put in it.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "Use three panes driven by the URL: folders, message list and reading pane. The composer is separate and loads on demand.",
          "Keep recent mail in IndexedDB and read from there first. A sync layer updates it in the background.",
        ],
      },
      {
        title: "Data and API",
        points: [
          "Fetch message summaries for the list, and bodies only when needed. Preload the bodies of the few at the top.",
          "Sync with a token: \"give me what changed since this point\". That covers new, moved and deleted mail in one request.",
          "Page the list with cursors and keep only visible rows in the DOM.",
        ],
      },
      {
        title: "Showing email safely",
        points: [
          "Treat the HTML as hostile. Clean it with an allowlist, then show it in a sandboxed iframe without scripts.",
          "Block remote images until the user agrees, because they tell the sender the mail was opened. A proxy is another option.",
          "The iframe also stops an email's styles from leaking into the app.",
        ],
      },
      {
        title: "Writing and sending",
        points: [
          "Save drafts locally as the user types, and to the server every few seconds.",
          "Upload attachments as soon as they're picked, in chunks, so a dropped connection resumes instead of restarting.",
          "Undo send is a short delay before the mail really goes.",
        ],
      },
      {
        title: "Bulk actions",
        points: [
          "Update the list at once and offer undo. Send one batch request with ids, not one per message.",
          "\"Select all 12,000\" can't send ids. Send the folder or search instead, and let the server do it.",
        ],
      },
    ],
    followUps: ["The same draft is open in two tabs. What happens?", "How would you search mail while offline?", "How do keyboard shortcuts avoid clashing with typing?"],
  },
  {
    kind: "hld",
    slug: "design-travel-booking",
    title: "Design a travel booking site",
    level: "Hard",
    minutes: 45,
    summary: "Search stays on a list and a map, view a listing and book it without surprises.",
    asked: [{ company: "airbnb", source: S.airbnb }],
    clarify: [
      "Search, listing and booking, or also the host's side?",
      "How important is search engine traffic?",
      "Which countries, languages and currencies?",
    ],
    requirements: [
      "Search by place, dates and guests, with filters, on a list and a map.",
      "Open a listing with photos, price and availability.",
      "Book and pay without being charged twice.",
      "Listings load fast and can be found through search engines.",
    ],
    answer: [
      {
        title: "Rendering",
        points: [
          "Render listing and search pages on the server for speed and search engines. Cache the listing itself, but not its price or availability.",
          "Make the map, date picker and photo viewer interactive only when needed. Until then, show a plain map image.",
        ],
      },
      {
        title: "Search",
        points: [
          "Keep place, dates, guests, filters and map area in the URL. Searches can then be shared and Back works.",
          "The list and the map read the same results. Hovering a card highlights its pin through a shared id.",
          "When the map moves, wait until it settles, then search that area. Cancel the previous request.",
        ],
      },
      {
        title: "Data and API",
        points: [
          "GET /search returns short listing cards, the total and a cursor. GET /listings/:id returns the rest.",
          "Ask the server for the price every time dates or guests change. Fees and taxes are too complex to repeat in the browser.",
          "Send prices as an amount plus a currency, and format them for the user's locale.",
        ],
      },
      {
        title: "Booking",
        points: [
          "Availability can change between viewing and paying. The server checks again and holds the dates for a few minutes during checkout.",
          "Send the same one-time key with every retry of a payment, so a double click or a timeout can't charge twice.",
          "If the price has changed, show the new one and ask again.",
        ],
      },
      {
        title: "Photos and map",
        points: [
          "Serve several sizes in modern formats. Load the first photo early and the rest as the user swipes.",
          "Group nearby pins into clusters, and draw only those in view.",
        ],
      },
    ],
    followUps: ["How do dates work when the guest and the listing are in different time zones?", "What do you show when a search has no results?", "How would you test a new checkout safely?"],
  },
  {
    kind: "hld",
    slug: "design-food-ordering",
    title: "Design a food ordering app with live tracking",
    level: "Hard",
    minutes: 45,
    summary: "Browse a restaurant, customise dishes, order, then follow the delivery live.",
    asked: [
      { company: "swiggy", source: S.swiggy },
      { company: "amazon", source: S.amazon },
    ],
    clarify: [
      "Which parts: restaurant list, menu and cart, tracking, or all three?",
      "Can dishes be customised, such as size and toppings?",
      "Mobile web first?",
    ],
    requirements: [
      "Browse restaurants and menus, with items going out of stock at any time.",
      "Customise dishes and keep the cart across reloads.",
      "Follow the order from accepted to delivered, with the rider on a map.",
      "Stay usable on a cheap phone with a weak signal.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "Render the restaurant page on the server. Cache the menu briefly, and fetch stock and opening hours fresh.",
          "Split code by page. Tracking brings in a map library that the menu page should never load.",
          "Keep the cart in a small store saved to the device, and sync it to the account after sign-in.",
        ],
      },
      {
        title: "Cart model",
        points: [
          "Identify a line by dish plus chosen options. The same pizza in two sizes is two lines.",
          "Store ids, options and quantity. Let the server work out prices, taxes and offers, and treat any total in the browser as an estimate.",
          "Most apps allow one restaurant per cart. Ask before replacing it.",
        ],
      },
      {
        title: "Placing the order",
        points: [
          "The server checks stock, price and address again, then replies with a clear list of what changed.",
          "Use a one-time key per attempt, so a retry after a timeout can't place two orders.",
          "After payment, read the order's state from the server. The redirect back from the bank may never arrive.",
        ],
      },
      {
        title: "Live tracking",
        points: [
          "Status only flows one way, so server-sent events are enough and reconnect by themselves. Fall back to polling.",
          "Model the order as fixed states with allowed steps, and ignore an event that would move it backwards.",
          "Rider positions arrive every few seconds. Animate between them, and show \"last updated\" when they stop.",
          "Pause updates while the tab is hidden, and fetch the latest state on return.",
        ],
      },
      {
        title: "Weak networks",
        points: [
          "Use skeletons that match the final layout, small images and a tight JavaScript budget.",
          "Let people keep browsing a saved menu offline, and block only the order button.",
        ],
      },
    ],
    followUps: ["A dish sells out while it's in 500 carts. What happens?", "How do you handle the dinner rush?", "How would you add group ordering?"],
  },
  {
    kind: "hld",
    slug: "design-code-playground",
    title: "Design an online code playground",
    level: "Hard",
    minutes: 45,
    summary: "Write HTML, CSS and JavaScript in the browser, run it safely and share a link.",
    asked: [{ company: "google", source: S.google }],
    clarify: [
      "Only HTML, CSS and JavaScript, or frameworks and packages too?",
      "Is shared code fixed, or does it keep changing?",
      "Do several people edit at once?",
    ],
    requirements: [
      "Edit code with highlighting and see the result within a second.",
      "Show console output and errors.",
      "Save and share with a link.",
      "Code someone else wrote can't harm the person opening it.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "Three parts: the editor, a compiler in a web worker, and a preview iframe. They talk only through messages.",
          "The worker keeps typing smooth while code compiles. Drop a compile result if a newer one has started.",
        ],
      },
      {
        title: "Running untrusted code",
        points: [
          "This is the heart of the question. Serve the preview from a different domain from the app, so it can't reach the app's cookies, storage or page.",
          "Sandbox the iframe: allow scripts, but not navigating the main page.",
          "Check where each message came from, and treat its contents as untrusted.",
        ],
      },
      {
        title: "Refreshing the preview",
        points: [
          "Wait for a short pause in typing, then compile. Swap CSS in place, and reload the frame for other changes.",
          "An endless loop can freeze the frame, and sometimes the app. Add a loop limit while compiling, and offer a Stop button that replaces the frame.",
        ],
      },
      {
        title: "Console",
        points: [
          "Wrap the console methods inside the frame and send entries to the app. Objects need a depth limit and care with circular references.",
          "Batch messages and cap the list, or a logging loop will freeze the app.",
          "Use source maps so an error points to the user's line, not the compiled one.",
        ],
      },
      {
        title: "Saving and sharing",
        points: [
          "Save to the device on each change and to the server on request. Each save is a new fixed version with its own link.",
          "Small projects can live compressed in the link itself, which needs no server. Long links get cut off by some apps.",
        ],
      },
    ],
    followUps: ["How would you support npm packages?", "How do you stop people hosting phishing pages on it?", "What changes to support live collaboration?"],
  },
  {
    kind: "hld",
    slug: "design-analytics-sdk",
    title: "Design a browser analytics SDK",
    level: "Hard",
    minutes: 45,
    summary: "A small script other sites add to record events, without slowing or breaking their pages.",
    asked: [
      { company: "google", source: S.google },
      { company: "amazon", source: S.amazon },
      { company: "microsoft", source: S.microsoft },
    ],
    clarify: [
      "Which events: page views, clicks, custom events, errors?",
      "Is losing a few events acceptable? For analytics, usually yes.",
      "Which privacy rules apply?",
    ],
    requirements: [
      "One line to install, and a tiny API to send events.",
      "Never slow down or crash the host page.",
      "Cope with failures, offline periods and pages closing.",
      "Send nothing until the user has agreed, where that's required.",
    ],
    answer: [
      {
        title: "Public API",
        points: [
          "init(key, options), track(name, properties), identify(userId) and setConsent(value). Everything else is private.",
          "A small inline snippet creates a queue, and the real script loads in the background. Calls made early are replayed when it's ready.",
          "Wrap every entry point so an error inside the SDK never reaches the page.",
        ],
      },
      {
        title: "Event pipeline",
        points: [
          "Track adds the time, page and session, then puts the event in a queue and returns at once.",
          "Send in batches: every few seconds, or when the batch is large enough. Do the work when the browser is idle.",
          "Follow page changes in single-page apps, where the browser doesn't reload.",
        ],
      },
      {
        title: "Retries and limits",
        points: [
          "Retry network errors, 429 and 5xx with growing, randomised delays, and follow Retry-After. Don't retry other 4xx: the request itself is wrong.",
          "Give each event an id so the server can drop duplicates from retries.",
          "Limit events per minute and cap the stored queue, dropping the oldest. A bug in the host page shouldn't flood your servers.",
        ],
      },
      {
        title: "When the page closes",
        points: [
          "Send what's left when the page becomes hidden, using sendBeacon or fetch with keepalive. The unload event is unreliable, especially on phones.",
          "Both have a limit of about 64 KB, so keep batches small.",
        ],
      },
      {
        title: "Size, privacy and releases",
        points: [
          "Set a size budget and load extras separately.",
          "Don't collect form values by default. Strip personal details from URLs.",
          "Serve a short-cached loader that points to fixed versions. Release to a small share of sites first, with a quick way back.",
        ],
      },
    ],
    followUps: ["How do you count one user across two tabs?", "Ad blockers stop the script. What do you tell customers?", "How would you test it on sites you don't control?"],
  },
  {
    kind: "hld",
    slug: "design-dashboard",
    title: "Design a dashboard with movable widgets",
    level: "Hard",
    minutes: 45,
    summary: "Users arrange charts from many teams on one page, and one broken widget can't take down the rest.",
    asked: [{ company: "amazon", source: S.amazonReports }],
    clarify: [
      "Who builds widgets: our team, or others too?",
      "How fresh must the data be?",
      "Are layouts personal or shared?",
    ],
    requirements: [
      "Add, remove, move and resize widgets, and save the layout.",
      "Page-wide filters such as a date range apply to every widget.",
      "A slow or broken widget doesn't affect the others.",
      "Stay smooth with 20 or more widgets.",
    ],
    answer: [
      {
        title: "Architecture",
        points: [
          "A shell owns the layout, filters and saving. A registry maps a widget type to code that loads when it's used.",
          "Every widget follows one contract: its type, a settings form, its data needs and a component that receives data, size and filters.",
          "Wrap each widget in its own error boundary with a retry button.",
        ],
      },
      {
        title: "Data model",
        points: [
          "Layout: widget id, column, row, width and height, saved per screen size. Keep it apart from each widget's settings.",
          "Store a version with each widget's settings, so old dashboards can be upgraded when a widget changes.",
          "Keep filters in the URL so a view can be shared.",
        ],
      },
      {
        title: "Fetching data",
        points: [
          "Let widgets declare queries, and have a shared layer run them. Two widgets asking the same thing then make one request.",
          "Load visible widgets first and the rest on scroll. Limit how many requests run at once.",
          "When a filter changes, cancel old requests and keep the old chart dimmed until new data arrives.",
        ],
      },
      {
        title: "Drag and resize",
        points: [
          "Snap to a grid. Move with transforms while dragging, and update the layout only on drop.",
          "Don't redraw charts during a resize. Wait until it ends.",
          "Offer move and resize from a menu for keyboard users.",
        ],
      },
      {
        title: "Heavy charts",
        points: [
          "Reduce points on the server to roughly the chart's width in pixels. More can't be seen.",
          "Use SVG for small charts and canvas for thousands of points, with a data table for screen readers.",
        ],
      },
    ],
    followUps: ["How would you run widgets from outside companies?", "Two people edit a shared layout at once. What happens?", "How do you find out which widget is slow in production?"],
  },
  {
    kind: "hld",
    slug: "design-news-website",
    title: "Design a news website",
    level: "Medium",
    minutes: 40,
    summary: "A public site with heavy traffic spikes, articles that must load fast, and ads that mustn't ruin them.",
    asked: [{ company: "amazon", source: S.amazon }],
    clarify: [
      "How quickly must a correction or breaking story appear?",
      "Is there a paywall or any personal content?",
      "Are video and live blogs included?",
    ],
    requirements: [
      "Home, section and article pages that load fast anywhere.",
      "Good results in search engines and link previews.",
      "Survive a sudden spike on one story.",
      "Show ads without the page jumping around.",
    ],
    answer: [
      {
        title: "Rendering and caching",
        points: [
          "Most visitors see the same page, so build HTML ahead of time and serve it from a CDN.",
          "Serve the cached page while a new one is built in the background. When an editor publishes, clear just the pages that show that story.",
          "Add personal parts, such as \"for you\", in the browser after the page loads, so the main page stays cacheable.",
        ],
      },
      {
        title: "Data model and API",
        points: [
          "Store an article as a list of blocks: paragraph, image, quote, video. The same content can then feed web, app and email.",
          "The home page is a layout of slots chosen by editors, each pointing to article ids.",
          "GET /articles/:slug and GET /sections/:id?cursor=… are enough to start.",
        ],
      },
      {
        title: "Speed",
        points: [
          "The main image and headline decide how fast the page feels. Load that image early and everything below it lazily.",
          "Articles are mostly text, so send little JavaScript. Load comments and video only when reached.",
          "Choose a fallback font with similar proportions, so text doesn't shift when the real one arrives.",
        ],
      },
      {
        title: "Ads and other scripts",
        points: [
          "Reserve each ad's space before it loads. Keep the space if no ad comes back.",
          "Run ads in iframes, after the content, and only once the user has made their consent choice.",
          "Set a budget for outside scripts and watch it. They're the usual reason news sites are slow.",
        ],
      },
      {
        title: "Search engines and live stories",
        points: [
          "Give each story one main URL, article structured data, preview tags and a news sitemap.",
          "For live blogs, poll a small cached file every 10–30 seconds. It handles spikes far better than a connection per reader.",
        ],
      },
    ],
    followUps: ["How would you add a paywall without losing search traffic?", "The CDN goes down during an election. What now?", "How do you test a new home page layout?"],
  },
];
