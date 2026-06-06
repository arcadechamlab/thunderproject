// Math.random() and String Immutability Visualizer Labs
export function initMathStringLab() {
  // --- Math.random Simulator ---
  const minInput = document.getElementById("random-min");
  const maxInput = document.getElementById("random-max");
  const btnRoll = document.getElementById("btn-roll-random");
  const mathSteps = document.getElementById("random-math-steps");
  
  if (btnRoll) {
    btnRoll.addEventListener("click", () => {
      let min = parseInt(minInput.value);
      let max = parseInt(maxInput.value);
      
      if (Number.isNaN(min)) min = 1;
      if (Number.isNaN(max)) max = 10;
      if (min > max) {
        // Swap if min > max
        const temp = min;
        min = max;
        max = temp;
        minInput.value = min;
        maxInput.value = max;
      }
      
      const rand = Math.random();
      const range = max - min + 1;
      const scaled = rand * range;
      const floored = Math.floor(scaled);
      const result = floored + min;
      
      mathSteps.innerHTML = `
        <div style="color: var(--text-muted); margin-bottom: 8px;">// Executing: Math.floor(Math.random() * (${max} - ${min} + 1)) + ${min}</div>
        <div class="console-line"><span class="console-prefix">1.</span> Math.random() = <span style="color: var(--secondary); font-weight:700;">${rand.toFixed(5)}</span></div>
        <div class="console-line"><span class="console-prefix">2.</span> Scale range (${max} - ${min} + 1 = ${range} outcomes):<br>&nbsp;&nbsp;&nbsp;${rand.toFixed(5)} * ${range} = <span style="color: var(--secondary); font-weight:700;">${scaled.toFixed(5)}</span></div>
        <div class="console-line"><span class="console-prefix">3.</span> Round down to integer:<br>&nbsp;&nbsp;&nbsp;Math.floor(${scaled.toFixed(5)}) = <span style="color: var(--warning); font-weight:700;">${floored}</span></div>
        <div class="console-line"><span class="console-prefix">4.</span> Shift to start at min (${min}):<br>&nbsp;&nbsp;&nbsp;${floored} + ${min} = <span style="color: var(--accent); font-weight:700; font-size: 1.1rem; text-shadow: var(--shadow-accent-glow);">${result}</span></div>
      `;
    });
  }
  
  // --- String Immutability Visualizer ---
  const strInput = document.getElementById("string-input");
  const btnModify = document.getElementById("btn-str-modify");
  const btnUpper = document.getElementById("btn-str-upper");
  const strOriginalBox = document.getElementById("str-original-box");
  const strResultBox = document.getElementById("str-result-box");
  const strResultWrapper = document.getElementById("str-result-wrapper");
  const strConsoleOut = document.getElementById("str-console-out");
  
  if (strInput) {
    function renderStringCells(container, str, isHighlightFirst = false, flashClass = "") {
      container.innerHTML = "";
      str.split("").forEach((char, i) => {
        const cell = document.createElement("div");
        cell.className = "bit-cell";
        cell.style.width = "32px";
        cell.style.height = "38px";
        cell.style.borderRadius = "var(--border-radius-md)";
        
        if (i === 0 && isHighlightFirst) {
          cell.className += ` ${flashClass}`;
        } else {
          cell.style.borderColor = "var(--border-color)";
        }
        
        cell.innerHTML = `
          <span class="bit-val" style="color:#fff;">${char}</span>
          <span class="bit-idx">${i}</span>
        `;
        container.appendChild(cell);
      });
    }
    
    function updateOriginal() {
      const val = strInput.value || "empty";
      renderStringCells(strOriginalBox, val);
      strResultWrapper.style.display = "none";
      strConsoleOut.innerHTML = `<div class="console-line system"><span class="console-prefix">></span>State initialized. Original string value stored in memory.</div>`;
      
      // Update button text to match string input
      btnModify.textContent = `${val.slice(0, 5)}[0] = 'A'`;
    }
    
    strInput.addEventListener("input", updateOriginal);
    
    btnModify.addEventListener("click", () => {
      const val = strInput.value || "empty";
      
      // Rerender original with flash/red warning on cell 0
      renderStringCells(strOriginalBox, val, true, "sign active");
      
      strResultWrapper.style.display = "none";
      strConsoleOut.innerHTML = `
        <div class="console-line error"><span class="console-prefix">x</span> TypeError: Cannot assign to read only property '0' of string '${val}' (Fails silently in non-strict mode)</div>
        <div style="color: var(--text-muted); font-size: 0.85rem; margin-top: 4px;">// Strings are primitives (immutable). Individual indexes cannot be modified in memory.</div>
      `;
      
      // Remove red active class after 1 second
      setTimeout(() => {
        renderStringCells(strOriginalBox, val);
      }, 1000);
    });
    
    btnUpper.addEventListener("click", () => {
      const val = strInput.value || "empty";
      const upperVal = val.toUpperCase();
      
      // Render result box
      renderStringCells(strResultBox, upperVal, false);
      strResultWrapper.style.display = "flex";
      
      strConsoleOut.innerHTML = `
        <div class="console-line success"><span class="console-prefix">></span> Returned new string: "${upperVal}"</div>
        <div style="color: var(--text-muted); font-size: 0.85rem; margin-top: 4px;">// toUpperCase() does NOT change the original string in memory. It allocates a BRAND NEW string block in stack memory.</div>
      `;
    });
    
    // Initial render
    updateOriginal();
  }
}
