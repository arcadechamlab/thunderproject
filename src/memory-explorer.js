// JavaScript Memory Explorer Visualizer Engine

const presets = {
  primitive: `// Example 1: Primitive Copying
let a = 5;
let b = a;`,
  
  array: `// Example 2: Array References
const arr1 = [1, 2];
const arr2 = arr1;`,
  
  object: `// Example 3: Object References
const user = { name: "John" };
const copy = user;`,
  
  mutation: `// Example 4: Mutation Behavior
const arr1 = [1, 2];
const arr2 = arr1;
arr2.push(3);`
};

// Simple HTML escaping helper
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Memory Address Simulation & Execution Engine
export function parseAndExecuteCode(codeText) {
  const rawLines = codeText.split('\n');
  const steps = [];
  
  let currentStack = [];
  let currentHeap = [];
  let heapAddrCounter = 1;
  let stackAddrCounter = 16; // 0x10, 0x14, etc.
  
  steps.push({
    codeLine: "Start",
    lineIdx: -1,
    description: "Simulator ready. Click 'Next Step' to execute the code line-by-line.",
    stack: [],
    heap: []
  });
  
  const getHeapAddrString = (num) => "0x00" + num;
  const getStackAddrString = (num) => "0x" + num.toString(16).toUpperCase();
  
  rawLines.forEach((line, idx) => {
    const trimmedLine = line.trim();
    // Ignore empty lines or pure comments
    if (trimmedLine.length === 0 || trimmedLine.startsWith('//')) {
      return;
    }
    
    // Extract inline comments
    const cleanLine = trimmedLine.split('//')[0].trim();
    if (cleanLine.length === 0) return;
    
    let nextStack = JSON.parse(JSON.stringify(currentStack));
    let nextHeap = JSON.parse(JSON.stringify(currentHeap));
    let desc = "";
    
    // Parsers
    const primDeclMatch = cleanLine.match(/^(?:let|const|var)\s+(\w+)\s*=\s*(true|false|null|undefined|\d+|'[^']*'|"[^"]*");?$/);
    const arrDeclMatch = cleanLine.match(/^(?:let|const|var)\s+(\w+)\s*=\s*\[(.*?)\];?$/);
    const objDeclMatch = cleanLine.match(/^(?:let|const|var)\s+(\w+)\s*=\s*\{(.*?)\};?$/);
    const refCopyMatch = cleanLine.match(/^(?:let|const|var)\s+(\w+)\s*=\s*(\w+);?$/);
    
    const primAssignMatch = cleanLine.match(/^(\w+)\s*=\s*(true|false|null|undefined|\d+|'[^']*'|"[^"]*");?$/);
    const pushMutationMatch = cleanLine.match(/^(\w+)\.push\((.*?)\);?$/);
    const propMutationMatch = cleanLine.match(/^(\w+)\.(\w+)\s*=\s*(.*?);?$/);
    const refAssignMatch = cleanLine.match(/^(\w+)\s*=\s*(\w+);?$/);

    if (primDeclMatch) {
      const varName = primDeclMatch[1];
      const valStr = primDeclMatch[2];
      const addr = getStackAddrString(stackAddrCounter);
      stackAddrCounter += 4;
      nextStack.push({ name: varName, type: 'primitive', value: valStr, address: addr });
      desc = `Variable <code>${varName}</code> is declared and allocated in the Stack. Since <code>${valStr}</code> is a primitive value, its actual contents are stored directly inside its Stack slot.`;
    } 
    else if (arrDeclMatch) {
      const varName = arrDeclMatch[1];
      const arrContent = arrDeclMatch[2].trim();
      const elements = arrContent ? arrContent.split(',').map(x => x.trim()) : [];
      const heapAddr = getHeapAddrString(heapAddrCounter++);
      const stackAddr = getStackAddrString(stackAddrCounter);
      stackAddrCounter += 4;
      
      nextHeap.push({ address: heapAddr, type: 'array', value: '[' + elements.join(', ') + ']' });
      nextStack.push({ name: varName, type: 'reference', value: heapAddr, address: stackAddr });
      desc = `An array <code>[${elements.join(', ')}]</code> is created. Since arrays are reference types, they are allocated dynamically in the **Heap** at address <code>${heapAddr}</code>. The stack variable <code>${varName}</code> only holds the **pointer address** <code>${heapAddr}</code>.`;
    } 
    else if (objDeclMatch) {
      const varName = objDeclMatch[1];
      const objContent = objDeclMatch[2].trim();
      const heapAddr = getHeapAddrString(heapAddrCounter++);
      const stackAddr = getStackAddrString(stackAddrCounter);
      stackAddrCounter += 4;
      
      nextHeap.push({ address: heapAddr, type: 'object', value: '{ ' + objContent + ' }' });
      nextStack.push({ name: varName, type: 'reference', value: heapAddr, address: stackAddr });
      desc = `A plain object <code>{ ${objContent} }</code> is allocated in the **Heap** at address <code>${heapAddr}</code>. Variable <code>${varName}</code> is allocated in the Stack, holding the reference address pointer <code>${heapAddr}</code>.`;
    } 
    else if (refCopyMatch) {
      const varName = refCopyMatch[1];
      const sourceVarName = refCopyMatch[2];
      const sourceVar = nextStack.find(v => v.name === sourceVarName);
      const stackAddr = getStackAddrString(stackAddrCounter);
      stackAddrCounter += 4;
      
      if (sourceVar) {
        nextStack.push({ name: varName, type: sourceVar.type, value: sourceVar.value, address: stackAddr });
        if (sourceVar.type === 'reference') {
          desc = `Variable <code>${varName}</code> is initialized with <code>${sourceVarName}</code>. Because objects are reference types, only the reference pointer address <code>${sourceVar.value}</code> is copied. Both variables now point to the exact same Heap object!`;
        } else {
          desc = `Variable <code>${varName}</code> is initialized with primitive variable <code>${sourceVarName}</code>. The literal value <code>${sourceVar.value}</code> is cloned directly. Both variables remain completely independent.`;
        }
      } else {
        nextStack.push({ name: varName, type: 'primitive', value: sourceVarName, address: stackAddr });
        desc = `Variable <code>${varName}</code> is declared.`;
      }
    } 
    else if (primAssignMatch) {
      const varName = primAssignMatch[1];
      const valStr = primAssignMatch[2];
      const variable = nextStack.find(v => v.name === varName);
      if (variable) {
        variable.type = 'primitive';
        variable.value = valStr;
        desc = `Primitive reassignment! Variable <code>${varName}</code>'s Stack slot value is updated to <code>${valStr}</code>.`;
      }
    } 
    else if (pushMutationMatch) {
      const varName = pushMutationMatch[1];
      const valToPush = pushMutationMatch[2].trim();
      const variable = nextStack.find(v => v.name === varName);
      
      if (variable && variable.type === 'reference') {
        const heapObj = nextHeap.find(h => h.address === variable.value);
        if (heapObj && heapObj.type === 'array') {
          let content = heapObj.value.slice(1, -1).trim();
          let elements = content ? content.split(',').map(x => x.trim()) : [];
          elements.push(valToPush);
          heapObj.value = '[' + elements.join(', ') + ']';
          desc = `Array mutation via <code>${varName}.push(${valToPush})</code>. This updates the Heap data structure at address <code>${variable.value}</code> in-place. Note that no stack pointer changes, and any other variables holding this pointer also reflect the change.`;
        }
      }
    } 
    else if (propMutationMatch) {
      const varName = propMutationMatch[1];
      const propName = propMutationMatch[2];
      const propVal = propMutationMatch[3].trim();
      const variable = nextStack.find(v => v.name === varName);
      
      if (variable && variable.type === 'reference') {
        const heapObj = nextHeap.find(h => h.address === variable.value);
        if (heapObj && heapObj.type === 'object') {
          let content = heapObj.value.slice(1, -1).trim();
          let pairs = content ? content.split(',').map(x => x.trim()) : [];
          let updated = false;
          pairs = pairs.map(p => {
            let parts = p.split(':');
            let k = parts[0].trim();
            if (k === propName) {
              updated = true;
              return `${k}: ${propVal}`;
            }
            return p;
          });
          if (!updated) {
            pairs.push(`${propName}: ${propVal}`);
          }
          heapObj.value = '{ ' + pairs.join(', ') + ' }';
          desc = `Object property mutation! Property <code>${propName}</code> of the object at Heap address <code>${variable.value}</code> is updated to <code>${propVal}</code>.`;
        }
      }
    }
    else if (refAssignMatch) {
      const varName = refAssignMatch[1];
      const sourceVarName = refAssignMatch[2];
      const variable = nextStack.find(v => v.name === varName);
      const sourceVar = nextStack.find(v => v.name === sourceVarName);
      if (variable && sourceVar) {
        variable.type = sourceVar.type;
        variable.value = sourceVar.value;
        if (sourceVar.type === 'reference') {
          desc = `Stack variable <code>${varName}</code> is reassigned to point to heap address <code>${sourceVar.value}</code> (same as <code>${sourceVarName}</code>).`;
        } else {
          desc = `Stack variable <code>${varName}</code> is reassigned to copy primitive value <code>${sourceVar.value}</code> from <code>${sourceVarName}</code>.`;
        }
      }
    }
    else {
      desc = `Executing line: <code>${cleanLine}</code>.`;
    }
    
    steps.push({
      codeLine: cleanLine,
      lineIdx: idx,
      description: desc,
      stack: nextStack,
      heap: nextHeap
    });
    
    currentStack = nextStack;
    currentHeap = nextHeap;
  });
  
  return steps;
}

// Arrow Renderer using SVG overlay
export function drawMemoryArrows() {
  const svg = document.getElementById("memory-arrows-svg");
  if (!svg) return;
  svg.innerHTML = ""; // Clear existing arrows
  
  // Make sure svg has markers for arrowheads
  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
  const marker = document.createElementNS("http://www.w3.org/2000/svg", "marker");
  marker.setAttribute("id", "arrowhead");
  marker.setAttribute("viewBox", "0 0 10 10");
  marker.setAttribute("refX", "7");
  marker.setAttribute("refY", "5");
  marker.setAttribute("markerWidth", "6");
  marker.setAttribute("markerHeight", "6");
  marker.setAttribute("orient", "auto-start-reverse");
  
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M 0 0 L 10 5 L 0 10 z");
  path.setAttribute("fill", "var(--primary)");
  marker.appendChild(path);
  defs.appendChild(marker);
  svg.appendChild(defs);
  
  const svgRect = svg.getBoundingClientRect();
  if (svgRect.width === 0 || svgRect.height === 0) return;
  
  // Find all stack values that hold a reference pointer
  const stackValNodes = document.querySelectorAll(".stack-val-node[data-type='reference']");
  
  stackValNodes.forEach(valNode => {
    const heapAddr = valNode.getAttribute("data-val");
    const targetHeapCell = document.getElementById(`heap-cell-${heapAddr}`);
    
    if (targetHeapCell) {
      const valRect = valNode.getBoundingClientRect();
      const heapRect = targetHeapCell.getBoundingClientRect();
      
      const x1 = valRect.right - svgRect.left;
      const y1 = (valRect.top + valRect.bottom) / 2 - svgRect.top;
      const x2 = heapRect.left - svgRect.left;
      const y2 = (heapRect.top + heapRect.bottom) / 2 - svgRect.top;
      
      // Create path for connection
      const arrowPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      
      // Control points for bezier curve to make a nice smooth flow
      const controlX1 = x1 + 50;
      const controlY1 = y1;
      const controlX2 = x2 - 50;
      const controlY2 = y2;
      
      arrowPath.setAttribute("d", `M ${x1} ${y1} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${x2} ${y2}`);
      arrowPath.setAttribute("stroke", "var(--primary)");
      arrowPath.setAttribute("stroke-width", "2.5");
      arrowPath.setAttribute("fill", "none");
      arrowPath.setAttribute("marker-end", "url(#arrowhead)");
      arrowPath.setAttribute("style", "filter: drop-shadow(0 0 4px rgba(var(--primary-rgb), 0.45)); transition: stroke 0.3s ease;");
      
      svg.appendChild(arrowPath);
    }
  });
}

// Lab Initializer
export function initMemoryExplorer() {
  const presetSelect = document.getElementById("memory-preset-select");
  const codeInput = document.getElementById("memory-code-input");
  const codeViewer = document.getElementById("memory-code-viewer");
  const btnRun = document.getElementById("btn-memory-run");
  const btnReset = document.getElementById("btn-memory-reset");
  const btnPrev = document.getElementById("btn-memory-prev");
  const btnNext = document.getElementById("btn-memory-next");
  
  const stackCells = document.getElementById("memory-stack-cells");
  const heapCells = document.getElementById("memory-heap-cells");
  const explanationBox = document.getElementById("memory-explanation-box");
  const stepIndicator = document.getElementById("memory-step-indicator");
  const addressesToggle = document.getElementById("memory-addresses-toggle");
  
  const challengeCard = document.getElementById("memory-challenge-card");
  
  if (!codeInput) return;
  
  let steps = [];
  let currentStepIdx = 0;
  let isRunning = false;
  
  // Set default code preset
  codeInput.value = presets.primitive;
  
  function renderStep(index) {
    currentStepIdx = index;
    const step = steps[currentStepIdx];
    
    // Enable/disable navigation buttons
    btnPrev.disabled = currentStepIdx === 0;
    btnNext.disabled = currentStepIdx === steps.length - 1;
    
    // Update step indicator
    stepIndicator.textContent = `Step ${currentStepIdx} / ${steps.length - 1}`;
    
    // Update code line highlighting in viewer
    const lines = codeViewer.querySelectorAll(".code-line-row");
    lines.forEach(row => {
      row.style.backgroundColor = "";
      row.style.borderLeft = "";
      row.style.paddingLeft = "";
      row.style.color = "var(--text-muted)";
    });
    
    if (step.lineIdx >= 0) {
      const activeRow = document.getElementById(`memory-line-${step.lineIdx}`);
      if (activeRow) {
        activeRow.style.backgroundColor = "rgba(var(--primary-rgb), 0.15)";
        activeRow.style.borderLeft = "3px solid var(--primary)";
        activeRow.style.paddingLeft = "5px";
        activeRow.style.color = "var(--text-main)";
      }
    }
    
    // Render Stack Cells
    stackCells.innerHTML = "";
    if (step.stack.length === 0) {
      stackCells.innerHTML = `<div style="color: var(--text-dark); font-size: 0.85rem; text-align: center; margin-top: 20px; font-style: italic;">Stack is empty.</div>`;
    } else {
      step.stack.forEach(cell => {
        const cellDiv = document.createElement("div");
        cellDiv.className = "mem-cell stack-cell-node";
        cellDiv.setAttribute("data-var-name", cell.name);
        
        // Hide or show addresses based on checkbox
        const addrStyle = addressesToggle.checked ? "display: inline-block;" : "display: none;";
        const pointerIndicator = cell.type === 'reference' ? `<span class="mem-cell-pointer" style="right: -10px; font-size: 0.8rem;">➔</span>` : '';
        
        cellDiv.innerHTML = `
          <span class="mem-cell-addr" style="${addrStyle}">${cell.address}</span>
          <span class="mem-cell-name" style="font-family: var(--font-mono); font-weight: 700; color: var(--secondary);">${cell.name}</span>
          <span class="mem-cell-val stack-val-node" data-val="${cell.value}" data-type="${cell.type}" style="font-family: var(--font-mono);">${cell.value}</span>
          ${pointerIndicator}
        `;
        stackCells.appendChild(cellDiv);
      });
    }
    
    // Render Heap Cells
    heapCells.innerHTML = "";
    if (step.heap.length === 0) {
      heapCells.innerHTML = `<div style="color: var(--text-dark); font-size: 0.85rem; text-align: center; margin-top: 20px; font-style: italic;">Heap is empty. No dynamic allocations.</div>`;
    } else {
      step.heap.forEach(cell => {
        const cellDiv = document.createElement("div");
        cellDiv.className = "mem-cell heap-cell-node";
        cellDiv.id = `heap-cell-${cell.address}`;
        cellDiv.setAttribute("data-address", cell.address);
        cellDiv.style.borderColor = "var(--primary)";
        
        const addrStyle = addressesToggle.checked ? "display: inline-block;" : "display: none;";
        
        cellDiv.innerHTML = `
          <span class="mem-cell-addr" style="${addrStyle}">${cell.address}</span>
          <span class="mem-cell-val" style="color: var(--text-main); font-family: var(--font-mono); font-weight: 600;">${cell.value}</span>
        `;
        heapCells.appendChild(cellDiv);
      });
    }
    
    // Render Explanation Box
    explanationBox.innerHTML = `
      <div class="console-line success"><span class="console-prefix">></span>${step.codeLine !== 'Start' ? 'Executing: ' + step.codeLine : 'Execution Frame Initialized'}</div>
      <div style="margin-top: 6px; color: var(--text-muted); line-height: 1.5; font-size: 0.9rem;">${step.description}</div>
    `;
    
    // Draw arrows
    setTimeout(drawMemoryArrows, 100);
  }
  
  function compileAndStart() {
    const code = codeInput.value.trim();
    if (!code) return;
    
    steps = parseAndExecuteCode(code);
    
    // Generate code viewer layout
    codeViewer.innerHTML = "";
    const lines = code.split('\n');
    let displayIdx = 0;
    
    lines.forEach((line) => {
      const trimmed = line.trim();
      const isContent = trimmed.length > 0 && !trimmed.startsWith('//');
      
      const lineDiv = document.createElement("div");
      lineDiv.className = "code-line-row";
      if (isContent) {
        lineDiv.id = `memory-line-${displayIdx++}`;
      }
      lineDiv.style.display = "flex";
      lineDiv.style.gap = "12px";
      lineDiv.style.padding = "2px 8px";
      lineDiv.style.borderRadius = "4px";
      lineDiv.style.transition = "var(--transition-smooth)";
      
      lineDiv.innerHTML = `
        <span style="color: var(--text-dark); width: 20px; text-align: right; user-select: none; font-size: 0.85rem;">${displayIdx}</span>
        <span class="code-line-text" style="font-family: var(--font-mono); font-size: 0.9rem;">${escapeHtml(line)}</span>
      `;
      codeViewer.appendChild(lineDiv);
    });
    
    // Switch views
    codeInput.style.display = "none";
    codeViewer.style.display = "block";
    
    btnRun.disabled = true;
    isRunning = true;
    
    renderStep(0);
  }
  
  function resetSimulator() {
    codeInput.style.display = "block";
    codeViewer.style.display = "none";
    
    btnRun.disabled = false;
    btnPrev.disabled = true;
    btnNext.disabled = true;
    isRunning = false;
    
    stepIndicator.textContent = "Step 0 / 0";
    stackCells.innerHTML = `<div style="color: var(--text-dark); font-size: 0.85rem; text-align: center; margin-top: 20px; font-style: italic;">Stack is empty. Click 'Run Code'.</div>`;
    heapCells.innerHTML = `<div style="color: var(--text-dark); font-size: 0.85rem; text-align: center; margin-top: 20px; font-style: italic;">Heap is empty. Click 'Run Code'.</div>`;
    explanationBox.innerHTML = `<div class="console-line system"><span class="console-prefix">></span>Simulator ready. Choose a preset or write code and click 'Run Code'.</div>`;
    
    const svg = document.getElementById("memory-arrows-svg");
    if (svg) svg.innerHTML = "";
  }
  
  // Event listeners
  presetSelect.addEventListener("change", () => {
    codeInput.value = presets[presetSelect.value] || "";
    resetSimulator();
  });
  
  btnRun.addEventListener("click", compileAndStart);
  btnReset.addEventListener("click", resetSimulator);
  
  btnPrev.addEventListener("click", () => {
    if (currentStepIdx > 0) {
      renderStep(currentStepIdx - 1);
    }
  });
  
  btnNext.addEventListener("click", () => {
    if (currentStepIdx < steps.length - 1) {
      renderStep(currentStepIdx + 1);
    }
  });
  
  addressesToggle.addEventListener("change", () => {
    if (isRunning) {
      renderStep(currentStepIdx);
    }
  });
  
  // Setup ResizeObserver for drawing connections dynamically
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(() => {
      if (isRunning) {
        drawMemoryArrows();
      }
    });
    observer.observe(document.getElementById("view-lab-valref"));
  }
  
  // Connect Challenge buttons
  const challengeBtns = challengeCard.querySelectorAll(".memory-challenge-btn");
  const challengeExplanation = document.getElementById("memory-challenge-explanation");
  
  challengeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      if (challengeCard.classList.contains("solved")) return;
      
      challengeCard.classList.add("solved");
      const chosenVal = btn.getAttribute("data-val");
      
      challengeBtns.forEach(b => {
        if (b.getAttribute("data-val") === "5") {
          b.classList.add("correct");
        } else {
          b.classList.remove("selected");
        }
      });
      
      if (chosenVal === "5") {
        btn.innerHTML += ` <span style="color: var(--accent); font-weight:700;">✓ Correct</span>`;
      } else {
        btn.classList.add("incorrect");
        btn.innerHTML += ` <span style="color: var(--danger); font-weight:700;">✗ Incorrect</span>`;
      }
      
      challengeExplanation.style.display = "block";
    });
  });
}
