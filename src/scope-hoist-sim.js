const hoistSteps = [
  {
    title: "Phase 1: Scope Compilation (Scanning)",
    desc: "Before executing any code, the engine scans the scope for variable declarations. It adds them to memory, but handles them differently:",
    code: `// --- Compile Phase ---
// var x;  --> Hoisted and initialized as undefined
// let y;  --> Hoisted but UNINITIALIZED (enters TDZ)

console.log(x); 
console.log(y); 
var x = 5;
let y = 10;`,
    memory: [
      { name: "x (var)", val: "undefined", status: "hoisted" },
      { name: "y (let)", val: "Uninitialized (TDZ active)", status: "tdz" }
    ],
    highlightLines: [2, 3]
  },
  {
    title: "Phase 2: Line 1 Execution",
    desc: "Executing <code>console.log(x)</code>. The engine looks up <code>x</code> in memory and finds it is <code>undefined</code>. It prints <code>undefined</code> without throwing an error.",
    code: `// --- Execution Phase ---
console.log(x); // Output: undefined
console.log(y); 
var x = 5;
let y = 10;`,
    memory: [
      { name: "x (var)", val: "undefined", status: "hoisted" },
      { name: "y (let)", val: "Uninitialized (TDZ active)", status: "tdz" }
    ],
    highlightLines: [2]
  },
  {
    title: "Phase 3: Line 2 Execution (The Crash)",
    desc: "Executing <code>console.log(y)</code>. The engine looks up <code>y</code> but sees it is still <strong>uninitialized (in the Temporal Dead Zone)</strong>. It halts execution and throws a <code>ReferenceError</code>!",
    code: `console.log(x); 
console.log(y); // CRASH: ReferenceError!
var x = 5;
let y = 10;`,
    memory: [
      { name: "x (var)", val: "undefined", status: "hoisted" },
      { name: "y (let)", val: "Uninitialized (TDZ active)", status: "tdz" }
    ],
    highlightLines: [3]
  },
  {
    title: "Phase 4: Line 3 (Reaching Declaration)",
    desc: "If we bypassed the crash: <code>var x = 5</code> assigns the value <code>5</code> to <code>x</code> in memory.",
    code: `console.log(x); 
console.log(y); 
var x = 5;      // x in memory is updated to 5
let y = 10;`,
    memory: [
      { name: "x (var)", val: "5", status: "initialized" },
      { name: "y (let)", val: "Uninitialized (TDZ active)", status: "tdz" }
    ],
    highlightLines: [4]
  },
  {
    title: "Phase 5: Line 4 (Exiting the TDZ)",
    desc: "The engine reaches <code>let y = 10</code>. Variable <code>y</code> is initialized to <code>10</code>. <strong>The TDZ for y officially ends!</strong>",
    code: `console.log(x); 
console.log(y); 
var x = 5;
let y = 10;     // y is initialized to 10 (TDZ ends)`,
    memory: [
      { name: "x (var)", val: "5", status: "initialized" },
      { name: "y (let)", val: "10", status: "initialized" }
    ],
    highlightLines: [5]
  }
];

export function initHoistLab() {
  const container = document.getElementById("hoist-timeline-steps");
  const btnPrev = document.getElementById("btn-hoist-prev");
  const btnNext = document.getElementById("btn-hoist-next");
  const btnReset = document.getElementById("btn-hoist-reset");
  
  if (!container) return;
  
  let currentStep = 0;
  
  function render() {
    container.innerHTML = "";
    
    // Enable/disable buttons
    btnPrev.disabled = currentStep === 0;
    btnNext.disabled = currentStep === hoistSteps.length - 1;
    
    const step = hoistSteps[currentStep];
    
    // Create Step header
    const header = document.createElement("div");
    header.style.marginBottom = "16px";
    header.innerHTML = `
      <h3 style="font-size: 1.15rem; font-weight:700; margin-bottom: 6px; color: var(--secondary);">${step.title}</h3>
      <p style="color: var(--text-muted); font-size: 0.95rem; line-height:1.5;">${step.desc}</p>
    `;
    container.appendChild(header);
    
    // Create layout grid for Code + Memory state
    const grid = document.createElement("div");
    grid.style.display = "flex";
    grid.style.flexDirection = "column";
    grid.style.gap = "20px";
    grid.style.width = "100%";
    
    // Code card
    const codeCard = document.createElement("div");
    codeCard.className = "hoist-step-card";
    codeCard.style.opacity = "1";
    codeCard.style.backgroundColor = "#020104";
    codeCard.style.border = "1px solid var(--border-focus)";
    
    const lines = step.code.split("\n");
    const pre = document.createElement("pre");
    pre.style.margin = "0";
    pre.style.fontFamily = "var(--font-mono)";
    pre.style.fontSize = "0.9rem";
    pre.style.lineHeight = "1.5";
    
    lines.forEach((line, idx) => {
      const lineSpan = document.createElement("span");
      lineSpan.style.display = "block";
      lineSpan.textContent = line;
      
      // Highlight lines
      if (step.highlightLines && step.highlightLines.includes(idx + 1)) {
        lineSpan.style.backgroundColor = "rgba(var(--primary-rgb), 0.15)";
        lineSpan.style.borderLeft = "3px solid var(--primary)";
        lineSpan.style.paddingLeft = "4px";
        lineSpan.style.color = "#fff";
      } else {
        lineSpan.style.color = "var(--text-muted)";
      }
      pre.appendChild(lineSpan);
    });
    codeCard.appendChild(pre);
    grid.appendChild(codeCard);
    
    // Memory Status card
    const memCard = document.createElement("div");
    memCard.innerHTML = `<h4 style="font-size: 0.85rem; text-transform: uppercase; color: var(--text-dark); margin-bottom: 8px; letter-spacing:1px;">Scope Environment Record</h4>`;
    
    const cellsDiv = document.createElement("div");
    cellsDiv.className = "mem-cells";
    cellsDiv.style.minHeight = "auto";
    cellsDiv.style.gap = "8px";
    
    step.memory.forEach(cell => {
      const cellDiv = document.createElement("div");
      cellDiv.className = "mem-cell";
      
      let badgeStyle = "color: var(--text-dark); border-color: var(--border-color);";
      if (cell.status === "hoisted") {
        badgeStyle = "color: var(--warning); border-color: rgba(245, 158, 11, 0.4); background-color: rgba(245, 158, 11, 0.05);";
      } else if (cell.status === "tdz") {
        badgeStyle = "color: var(--danger); border-color: rgba(239, 68, 68, 0.4); background-color: rgba(239, 68, 68, 0.05);";
      } else if (cell.status === "initialized") {
        badgeStyle = "color: var(--accent); border-color: rgba(16, 185, 129, 0.4); background-color: rgba(16, 185, 129, 0.05);";
      }
      
      cellDiv.innerHTML = `
        <span class="mem-cell-name" style="color: #fff;">${cell.name}</span>
        <span class="mem-cell-val" style="padding: 2px 8px; border-radius: var(--border-radius-sm); border: 1px solid; font-size:0.8rem; ${badgeStyle}">${cell.val}</span>
      `;
      cellsDiv.appendChild(cellDiv);
    });
    memCard.appendChild(cellsDiv);
    grid.appendChild(memCard);
    
    container.appendChild(grid);
  }
  
  // Controls
  btnPrev.addEventListener("click", () => {
    if (currentStep > 0) {
      currentStep--;
      render();
    }
  });
  
  btnNext.addEventListener("click", () => {
    if (currentStep < hoistSteps.length - 1) {
      currentStep++;
      render();
    }
  });
  
  btnReset.addEventListener("click", () => {
    currentStep = 0;
    render();
  });
  
  // Initial run
  render();
}
