(function () {
  "use strict";
  // Sample-preview chat engine: scripted answers only, no network, no API keys.
  var BIZ = { biz: window.TD_BIZ };
  var current = "biz";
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

  reset("biz");
})();
