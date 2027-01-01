"use strict";
(() => {
  const routine = document.getElementById("routine");
  const progress = document.getElementById("progress");
  const label = document.getElementById("progress-label");
  if (!routine || !progress || !label) return;
  const boxes = [...routine.querySelectorAll("[data-step]")];
  const update = () => {
    const count = boxes.filter(box => box.checked).length;
    progress.value = count;
    label.value = count + "/" + boxes.length + " " + label.dataset.completed;
  };
  routine.addEventListener("change", update);
  routine.addEventListener("reset", () => { setTimeout(update, 0); });
  routine.addEventListener("submit", event => event.preventDefault());
  update();
})();
