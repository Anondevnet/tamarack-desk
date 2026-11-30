(function () {
  "use strict";

  // ---- Settings you will change before launch ----
  var CONTACT_EMAIL = "kbgysfnq@mail.grokbot.com"; // temporary contact inbox: replace with a branded address when ready

  // ---- Mobile nav ----
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  });

  // ---- Plan buttons prefill the contact form ----
  document.querySelectorAll("[data-plan]").forEach(function (a) {
    a.addEventListener("click", function () {
      var sel = document.querySelector("#contactForm select[name=plan]");
      if (sel) sel.value = a.getAttribute("data-plan");
    });
  });

  // ---- Contact form -> mailto (no backend) ----
  var form = document.getElementById("contactForm");
  var note = document.getElementById("formNote");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    ["name", "business", "email"].forEach(function (n) {
      var f = form.elements[n];
      var bad = !f.value.trim() || (n === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim()));
      f.classList.toggle("err", bad);
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = "Please fill in your name, business name and a valid email."; return; }
    var v = function (n) { return form.elements[n].value.trim(); };
    var body = "Name: " + v("name") + "\nBusiness: " + v("business") + "\nWebsite: " + (v("site") || "(not given)") +
      "\nEmail: " + v("email") + "\nInterested in: " + v("plan") + "\n\n" + (v("msg") || "");
    var href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent("Free preview request: " + v("business")) +
      "&body=" + encodeURIComponent(body);
    note.textContent = "Opening your email app. If nothing opens, email " + CONTACT_EMAIL + " with the same details.";
    window.location.href = href;
  });

  // ---- Demo chat: scripted answers, no network, no API keys ----
  var BIZ = {
    cafe: {
      name: "Maple Street Café", owner: "the café", phone: "(231) 555-0100", bookWord: "a table",
      greet: "Hi! I'm the café's AI assistant. I can answer questions about hours, the menu and groups, or request a table. If you'd rather talk to a person, call (231) 555-0100.",
      chips: ["What are your hours?", "Gluten-free options?", "Can I bring a group?", "Reserve a table"],
      slots: ["Sat 9:00 a.m.", "Sat 10:30 a.m.", "Sun 9:30 a.m.", "Sun 11:00 a.m."],
      intents: [
        { k: ["hour", "open", "close", "sunday", "saturday", "monday", "when"], a: "We're open Tuesday to Sunday, 8 a.m. to 3 p.m. We're closed on Mondays." },
        { k: ["menu", "eat", "breakfast", "lunch", "food", "brunch", "coffee"], a: "Breakfast is served all day: egg sandwiches, pancakes with Michigan maple syrup and a daily quiche. Lunch has soups, salads and sandwiches." },
        { k: ["gluten", "vegan", "vegetarian", "allerg", "dairy"], a: "We have gluten-free bread and several vegetarian and vegan dishes. Please tell your server about any allergy. We can't promise a gluten-free kitchen." },
        { k: ["group", "party", "large", "people", "catering", "bring"], a: "We take reservations for groups of 6 or more. Catering orders need 3 days' notice." },
        { k: ["park", "where", "address", "located", "find you"], a: "We're on Maple Street, with a small lot behind the building and street parking nearby." },
        { k: ["dog", "pet", "patio", "outdoor"], a: "Dogs are welcome on the patio in season." }
      ],
      bookWords: ["reserve", "reservation", "book", "table"]
    },
    salon: {
      name: "Cedar & Sage Salon", owner: "the salon", phone: "(231) 555-0120", bookWord: "an appointment",
      greet: "Hi! I'm the salon's AI assistant. I can share prices and hours, explain our policies, or request an appointment. To talk to a person, call (231) 555-0120.",
      chips: ["How much is a haircut?", "Cancellation policy", "I'm a new client", "Book an appointment"],
      slots: ["Tue 2:00 p.m.", "Thu 4:00 p.m.", "Fri 10:00 a.m.", "Sat 11:30 a.m."],
      intents: [
        { k: ["price", "cost", "haircut", "color", "balayage", "how much", "service"], a: "Haircuts start at $55, color at $95 and balayage at $180. Final price depends on length and time, and your stylist confirms it at your consult." },
        { k: ["hour", "open", "close", "when", "evening"], a: "We're open Tuesday to Saturday, 9 a.m. to 6 p.m., and Thursday evenings by appointment." },
        { k: ["cancel", "late", "no-show", "deposit", "policy", "resched"], a: "Please give 24 hours' notice. Late cancellations may be charged half the service price." },
        { k: ["new", "first", "consult"], a: "Welcome! New clients get a 15-minute consult before any color service. I can request one for you." },
        { k: ["product", "shampoo", "gift", "card"], a: "We carry salon shampoo and styling products, and we sell gift cards at the front desk." },
        { k: ["park", "where", "address", "located"], a: "There's free parking behind the building. The entrance is off the alley." }
      ],
      bookWords: ["book", "appointment", "schedule", "reserve"]
    },
    builder: {
      name: "Bayview Builders", owner: "the owner", phone: "(231) 555-0140", bookWord: "a free site visit",
      greet: "Hi! I'm the AI assistant for Bayview Builders. I can answer questions about our services, area and process, or request a free site visit. To talk to a person, call (231) 555-0140.",
      chips: ["What do you build?", "Do you serve Leelanau?", "Do you give estimates?", "Request a site visit"],
      slots: ["Mon 9:00 a.m.", "Tue 1:00 p.m.", "Wed 3:30 p.m.", "Fri 10:00 a.m."],
      intents: [
        { k: ["build", "service", "remodel", "kitchen", "bath", "deck", "addition", "garage", "what do you"], a: "We do kitchen and bath remodels, additions, decks and garages." },
        { k: ["area", "serve", "leelanau", "benzie", "antrim", "town", "county", "location"], a: "We work in Grand Traverse, Leelanau, Benzie and Antrim counties." },
        { k: ["estimate", "quote", "price", "cost", "how much"], a: "Estimates are free for most projects. The owner visits your site first, and a written quote usually follows within about a week." },
        { k: ["how long", "timeline", "start", "schedule", "when can"], a: "We're booking larger projects about 8 to 10 weeks out. Smaller jobs sometimes start sooner." },
        { k: ["license", "insur", "bond"], a: "We're licensed and insured, and can send certificates on request." },
        { k: ["pay", "payment", "deposit", "financ"], a: "A deposit secures your start date, and the rest is paid in stages as work is finished." }
      ],
      bookWords: ["visit", "book", "appointment", "schedule", "site"]
    }
  };

  var current = "cafe";
  var log = document.getElementById("chatLog");
  var chips = document.getElementById("chips");
  var title = document.getElementById("chatTitle");
  var chatForm = document.getElementById("chatForm");
  var chatText = document.getElementById("chatText");
  var ownerCards = document.getElementById("ownerCards");
  var ownerEmpty = document.getElementById("ownerEmpty");
  var pendingSlot = "";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function say(who, text) {
    var m = el("div", "msg " + who, text);
    log.appendChild(m); scroll(); return m;
  }
  function botSay(text, delay) {
    var t = el("div", "msg bot typing", "Typing...");
    log.appendChild(t); scroll();
    return new Promise(function (res) {
      setTimeout(function () { t.className = "msg bot"; t.textContent = text; scroll(); res(t); }, delay == null ? 450 : delay);
    });
  }

  function reset(key) {
    current = key;
    var b = BIZ[key];
    title.textContent = b.name;
    log.innerHTML = "";
    ownerCards.innerHTML = "";
    ownerEmpty.style.display = "";
    pendingSlot = "";
    chips.innerHTML = "";
    say("bot", b.greet);
    b.chips.forEach(function (c) {
      var btn = el("button", "", c);
      btn.type = "button";
      btn.addEventListener("click", function () { handle(c); });
      chips.appendChild(btn);
    });
  }

  function score(text, words) {
    var s = 0;
    words.forEach(function (w) { if (text.indexOf(w) !== -1) s += w.length > 4 ? 2 : 1; });
    return s;
  }

  function handle(raw) {
    var text = raw.trim();
    if (!text) return;
    var b = BIZ[current];
    say("me", text);
    var low = text.toLowerCase();

    if (/^(hi|hello|hey|good (morning|evening|afternoon))\b/.test(low)) {
      botSay("Hello! What can I help you with?"); return;
    }
    if (/\b(thanks|thank you)\b/.test(low)) {
      botSay("You're welcome! Anything else I can help with?"); return;
    }
    if (/\b(person|human|someone|call you|phone number|talk to)\b/.test(low)) {
      botSay("Of course. You can call " + b.phone + ". Or I can take your name and number and have " + b.owner + " reply.").then(showLeadForm); return;
    }
    if (score(low, b.bookWords) > 0 && !/cancel|policy|hours?\b/.test(low)) {
      startBooking(); return;
    }
    var best = null, bestScore = 0;
    b.intents.forEach(function (it) {
      var s = score(low, it.k);
      if (s > bestScore) { best = it; bestScore = s; }
    });
    if (best) {
      botSay(best.a); return;
    }
    botSay("I don't have that answer yet, and I'd rather not guess. I can take your name and number so " + b.owner + " can reply, or you can call " + b.phone + ".").then(showLeadForm);
  }

  function startBooking() {
    var b = BIZ[current];
    botSay("I can request " + b.bookWord + " for you. Pick a time that works:").then(function () {
      var wrap = el("div", "slots");
      b.slots.forEach(function (s) {
        var btn = el("button", "", s);
        btn.type = "button";
        btn.addEventListener("click", function () {
          pendingSlot = s;
          wrap.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          say("me", s);
          botSay("Got it, " + s + ". What name and phone number or email should I use?").then(showLeadForm);
        });
        wrap.appendChild(btn);
      });
      log.appendChild(wrap); scroll();
    });
  }

  function showLeadForm() {
    var f = el("form", "inline-form");
    f.setAttribute("aria-label", "Leave your details");
    var name = el("input"); name.type = "text"; name.placeholder = "Your name"; name.required = true; name.setAttribute("aria-label", "Your name");
    var contact = el("input"); contact.type = "text"; contact.placeholder = "Phone or email"; contact.required = true; contact.setAttribute("aria-label", "Phone or email");
    var row = el("div", "row");
    var btn = el("button", "btn btn-small", "Send"); btn.type = "submit";
    row.appendChild(btn);
    f.appendChild(name); f.appendChild(contact); f.appendChild(row);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!name.value.trim() || !contact.value.trim()) return;
      var n = name.value.trim().slice(0, 40), c = contact.value.trim().slice(0, 60);
      f.querySelectorAll("input,button").forEach(function (x) { x.disabled = true; });
      say("me", n + ", " + c);
      confirmLead(n, c);
    });
    log.appendChild(f); scroll();
    name.focus({ preventScroll: true });
  }

  function confirmLead(n, c) {
    var b = BIZ[current];
    var what = pendingSlot ? "requested " + b.bookWord + " for " + pendingSlot.replace(/\.$/, "") : "left a message";
    botSay("Thanks, " + n + ". I've passed this to " + b.owner + ". You should get a quick confirmation now, and they'll follow up soon." + (pendingSlot ? " Your requested time is " + pendingSlot.replace(/\.$/, "") + "; it's confirmed once " + b.owner + " approves it." : "")).then(function () {
      ownerEmpty.style.display = "none";
      ownerCards.innerHTML = "";
      var e1 = el("div", "owner-card");
      e1.appendChild(el("h4", "", "1. Email to the owner, right away"));
      e1.appendChild(el("p", "", "Subject: New website lead: " + n));
      e1.appendChild(el("p", "", n + " " + what + "."));
      e1.appendChild(el("p", "", "Contact: " + c));
      e1.appendChild(el("p", "", "Chat summary and full transcript attached."));
      var e2 = el("div", "owner-card");
      e2.appendChild(el("h4", "", "2. Instant reply to the customer"));
      e2.appendChild(el("div", "sms", "Hi " + n + ", thanks for contacting " + b.name + "! We got your message and will reply soon. If it's urgent, call " + b.phone + ". Reply STOP to opt out."));
      var e3 = el("div", "owner-card");
      e3.appendChild(el("h4", "", "3. After the visit"));
      e3.appendChild(el("div", "sms", "Thanks for visiting " + b.name + "! If you have a minute, a Google review helps neighbors find us: [your review link]. Reply STOP to opt out."));
      ownerCards.appendChild(e1); ownerCards.appendChild(e2); ownerCards.appendChild(e3);
      pendingSlot = "";
    });
  }

  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = chatText.value;
    chatText.value = "";
    handle(v);
  });

  document.querySelectorAll(".tabs button").forEach(function (t) {
    t.addEventListener("click", function () {
      document.querySelectorAll(".tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); });
      reset(t.getAttribute("data-biz"));
    });
  });

  reset("cafe");
})();
