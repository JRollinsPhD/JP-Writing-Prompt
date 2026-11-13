(function () {
  "use strict";

  var DEFAULT_TEXT = "Spin to see a random prompt";
  var TICK_MS = 85;        // how fast the reel flips through prompts
  var FIRST_STOP_MS = 900; // when the first row lands
  var STAGGER_MS = 450;    // each later row lands this much after the one before

  var bank = window.PROMPTS || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var rows = Array.prototype.map.call(document.querySelectorAll(".row"), function (el) {
    return {
      category: el.dataset.category,
      label: el.querySelector(".row-label").textContent.trim(),
      field: el.querySelector(".field"),
      text: el.querySelector(".field-text"),
      freezeBtn: el.querySelector(".freeze"),
      freezeLabel: el.querySelector(".freeze-label"),
      value: null,
      frozen: false
    };
  });

  var spinBtn = document.getElementById("spin");
  var copyBtn = document.getElementById("copy");
  var resetBtn = document.getElementById("reset");
  var status = document.getElementById("status");
  var result = document.getElementById("result"); // read aloud by screen readers only
  var spinning = false;
  var copyTimer = null;

  function pick(list, not) {
    if (!list || !list.length) return DEFAULT_TEXT;
    if (list.length === 1) return list[0];
    var choice;
    do {
      choice = list[Math.floor(Math.random() * list.length)];
    } while (choice === not);
    return choice;
  }

  function say(message) {
    status.textContent = message;
  }

  function setFrozen(row, frozen) {
    row.frozen = frozen;
    row.field.classList.toggle("is-frozen", frozen);
    row.freezeBtn.classList.toggle("is-on", frozen);
    row.freezeLabel.textContent = frozen ? "Unfreeze" : "Freeze";
  }

  function setBusy(busy) {
    spinning = busy;
    spinBtn.disabled = busy;
    resetBtn.disabled = busy;
    copyBtn.disabled = busy;
    rows.forEach(function (row) {
      row.freezeBtn.disabled = busy || row.value === null;
    });
  }

  function land(row, value) {
    row.value = value;
    row.text.textContent = value;
    row.field.classList.remove("is-spinning", "is-empty");
    if (!reduceMotion.matches && row.text.animate) {
      row.text.animate(
        [
          { transform: "rotateX(-90deg)", opacity: 0 },
          { transform: "rotateX(18deg)", opacity: 1, offset: 0.6 },
          { transform: "rotateX(-8deg)", offset: 0.8 },
          { transform: "rotateX(0deg)" }
        ],
        { duration: 480, easing: "ease-out" }
      );
    }
  }

  function spinRow(row, stopAfter) {
    var list = bank[row.category];
    var finalValue = pick(list, row.value);

    if (reduceMotion.matches || !row.text.animate) {
      land(row, finalValue);
      return Promise.resolve();
    }

    return new Promise(function (resolve) {
      var shown = row.value;
      row.field.classList.add("is-spinning");
      row.field.classList.remove("is-empty");

      function tick() {
        shown = pick(list, shown);
        row.text.textContent = shown;
        row.text.animate(
          [
            { transform: "translateY(-85%)", opacity: 0.2 },
            { transform: "translateY(0)", opacity: 1 }
          ],
          { duration: TICK_MS, easing: "linear" }
        );
      }

      tick();
      var timer = setInterval(tick, TICK_MS);
      setTimeout(function () {
        clearInterval(timer);
        land(row, finalValue);
        resolve();
      }, stopAfter);
    });
  }

  function spin() {
    if (spinning) return;
    var active = rows.filter(function (row) { return !row.frozen; });
    if (!active.length) {
      say("Every row is frozen. Unfreeze one to spin again.");
      return;
    }
    say("");
    setBusy(true);
    var jobs = active.map(function (row, i) {
      return spinRow(row, FIRST_STOP_MS + i * STAGGER_MS);
    });
    Promise.all(jobs).then(function () {
      setBusy(false);
      result.textContent = rows
        .map(function (row) { return row.label + " " + row.text.textContent; })
        .join(". ");
    });
  }

  function reset() {
    if (spinning) return;
    rows.forEach(function (row) {
      row.value = null;
      row.text.textContent = DEFAULT_TEXT;
      row.field.classList.add("is-empty");
      row.field.classList.remove("is-spinning");
      setFrozen(row, false);
      row.freezeBtn.disabled = true;
    });
    result.textContent = "";
    say("");
  }

  function copyText() {
    return rows
      .map(function (row) { return row.label + " " + row.text.textContent.trim(); })
      .join("\n");
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copied(ok) {
    clearTimeout(copyTimer);
    copyBtn.textContent = ok ? "Copied!" : "Copy";
    say(ok ? "All three fields copied." : "Couldn't copy. Select the text and copy it by hand.");
    copyTimer = setTimeout(function () { copyBtn.textContent = "Copy"; }, 1600);
  }

  function copy() {
    var text = copyText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { copied(true); },
        function () { copied(fallbackCopy(text)); }
      );
    } else {
      copied(fallbackCopy(text));
    }
  }

  rows.forEach(function (row) {
    row.freezeBtn.addEventListener("click", function () {
      if (spinning || row.value === null) return;
      setFrozen(row, !row.frozen);
      say("");
    });
  });

  spinBtn.addEventListener("click", spin);
  copyBtn.addEventListener("click", copy);
  resetBtn.addEventListener("click", reset);
})();
