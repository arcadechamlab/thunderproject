// IEEE-754 Double Precision Float Converter (64-bit)
export function doubleToBits(num) {
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  view.setFloat64(0, num, false); // write in big-endian
  
  let bits = "";
  for (let i = 0; i < 8; i++) {
    const byte = view.getUint8(i);
    bits += byte.toString(2).padStart(8, '0');
  }
  return bits;
}

export function bitsToDouble(bitsStr) {
  if (bitsStr.length !== 64) return NaN;
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  
  for (let i = 0; i < 8; i++) {
    const byteStr = bitsStr.slice(i * 8, (i + 1) * 8);
    const byteVal = parseInt(byteStr, 2);
    view.setUint8(i, byteVal);
  }
  return view.getFloat64(0, false); // read in big-endian
}

// Visual layout rendering for bits
export function initIeeeLab() {
  const valInput = document.getElementById("ieee-val-input");
  const gridSign = document.getElementById("grid-sign");
  const gridExponent = document.getElementById("grid-exponent");
  const gridMantissa = document.getElementById("grid-mantissa");
  
  if (!valInput) return;
  
  // Track 64-bit string state
  let currentBits = doubleToBits(parseFloat(valInput.value));
  
  function updateUI() {
    const num = bitsToDouble(currentBits);
    
    // Update input box (only if it is not currently focused by user to prevent cursor jumping)
    if (document.activeElement !== valInput) {
      valInput.value = Number.isNaN(num) ? "NaN" : num;
    }
    
    // Recalculate components
    const signBit = currentBits[0];
    const exponentBits = currentBits.slice(1, 12);
    const mantissaBits = currentBits.slice(12);
    
    const signVal = signBit === '0' ? 0 : 1;
    const expValRaw = parseInt(exponentBits, 2);
    const expValUnbiased = expValRaw - 1023;
    
    // Calculate fractional mantissa sum
    let mantissaSum = 1.0;
    for (let i = 0; i < 52; i++) {
      if (mantissaBits[i] === '1') {
        mantissaSum += Math.pow(2, -(i + 1));
      }
    }
    
    // Update labels
    document.getElementById("val-sign").textContent = signVal;
    document.getElementById("val-exponent").textContent = expValUnbiased === -1023 ? "-1022 (subnormal)" : expValUnbiased;
    document.getElementById("val-stored").textContent = num.toString();
    
    // Update mathematical formula representation
    const signTerm = signVal === 0 ? "1" : "-1";
    const baseValText = num.toLocaleString('en-US', { maximumFractionDigits: 20 });
    document.getElementById("ieee-exact-val").textContent = baseValText;
    
    document.getElementById("ieee-math-formula").innerHTML = `
      Value = (${signTerm}) &times; 2<sup>${expValUnbiased === -1023 ? -1022 : expValUnbiased}</sup> &times; ${mantissaSum.toFixed(17)}
    `;
    
    // Render bits grids
    renderBitGrid(gridSign, [signBit], 0, "sign");
    renderBitGrid(gridExponent, exponentBits.split(''), 1, "exponent");
    renderBitGrid(gridMantissa, mantissaBits.split(''), 12, "mantissa");
  }
  
  function renderBitGrid(container, bitArr, startIndex, type) {
    container.innerHTML = "";
    bitArr.forEach((bit, i) => {
      const globalIdx = startIndex + i;
      const cell = document.createElement("div");
      cell.className = `bit-cell ${type} ${bit === '1' ? 'active' : ''}`;
      cell.innerHTML = `
        <div class="bit-cell-inner">
          <div class="bit-cell-front">
            <span class="bit-val">0</span>
            <span class="bit-idx">${63 - globalIdx}</span>
          </div>
          <div class="bit-cell-back">
            <span class="bit-val">1</span>
            <span class="bit-idx">${63 - globalIdx}</span>
          </div>
        </div>
      `;
      cell.addEventListener("click", () => {
        // Toggle bit
        const bitList = currentBits.split('');
        bitList[globalIdx] = bitList[globalIdx] === '0' ? '1' : '0';
        currentBits = bitList.join('');
        
        // Add tiny pulse animation
        cell.classList.add("pulse-animation");
        setTimeout(() => cell.classList.remove("pulse-animation"), 400);
        
        updateUI();
      });
      container.appendChild(cell);
    });
  }
  
  // Event listeners
  valInput.addEventListener("input", () => {
    let val = parseFloat(valInput.value);
    if (Number.isNaN(val)) val = 0;
    currentBits = doubleToBits(val);
    updateUI();
  });
  
  document.getElementById("ieee-set-01").addEventListener("click", () => {
    valInput.value = 0.1;
    currentBits = doubleToBits(0.1);
    updateUI();
  });
  
  document.getElementById("ieee-set-02").addEventListener("click", () => {
    valInput.value = 0.2;
    currentBits = doubleToBits(0.2);
    updateUI();
  });
  
  document.getElementById("ieee-set-sum").addEventListener("click", () => {
    valInput.value = 0.1 + 0.2;
    currentBits = doubleToBits(0.1 + 0.2);
    updateUI();
  });
  
  // Initial render
  updateUI();
}

// Value vs Reference Steps Animators
const primitiveSteps = [
  {
    code: "let a = 10;",
    description: "Variable <code>a</code> is created in the Stack with value <code>10</code>.",
    stack: [{ name: "a", val: "10", addr: "0x01" }],
    heap: []
  },
  {
    code: "let b = a;",
    description: "The value of <code>a</code> is copied directly into a new Stack slot for <code>b</code>.",
    stack: [
      { name: "a", val: "10", addr: "0x01" },
      { name: "b", val: "10", addr: "0x02" }
    ],
    heap: []
  },
  {
    code: "b = 20;",
    description: "The value in <code>b</code>'s Stack slot is updated to <code>20</code>. The slot for <code>a</code> is completely unaffected.",
    stack: [
      { name: "a", val: "10", addr: "0x01" },
      { name: "b", val: "20", addr: "0x02" }
    ],
    heap: []
  }
];

const objectSteps = [
  {
    code: "let obj1 = { val: 10 };",
    description: "An object is created in the Heap at address <code>0xFF1</code>. Variable <code>obj1</code> in Stack stores the reference address <code>0xFF1</code>.",
    stack: [{ name: "obj1", val: "0xFF1", addr: "0x01", pointer: "0xFF1" }],
    heap: [{ val: "{ val: 10 }", addr: "0xFF1" }]
  },
  {
    code: "let obj2 = obj1;",
    description: "The reference address <code>0xFF1</code> is copied into variable <code>obj2</code>. Both point to the exact same Heap memory block.",
    stack: [
      { name: "obj1", val: "0xFF1", addr: "0x01", pointer: "0xFF1" },
      { name: "obj2", val: "0xFF1", addr: "0x02", pointer: "0xFF1" }
    ],
    heap: [{ val: "{ val: 10 }", addr: "0xFF1" }]
  },
  {
    code: "obj2.val = 20;",
    description: "We update the object property through <code>obj2</code>. Since <code>obj1</code> points to the same address, reading <code>obj1.val</code> now yields <code>20</code>.",
    stack: [
      { name: "obj1", val: "0xFF1", addr: "0x01", pointer: "0xFF1" },
      { name: "obj2", val: "0xFF1", addr: "0x02", pointer: "0xFF1" }
    ],
    heap: [{ val: "{ val: 20 }", addr: "0xFF1" }]
  }
];

export function initValRefLab() {
  const stepsContainer = document.getElementById("valref-steps-container");
  const stackCells = document.getElementById("stack-cells");
  const heapCells = document.getElementById("heap-cells");
  const codeDesc = document.getElementById("valref-code-desc");
  const heapWrapper = document.getElementById("heap-wrapper");
  
  if (!stepsContainer) return;
  
  let currentTab = "primitive"; // primitive or object
  
  function renderStep(stepIndex) {
    const stepList = currentTab === "primitive" ? primitiveSteps : objectSteps;
    const step = stepList[stepIndex];
    
    // Update active step list selection
    const buttons = stepsContainer.querySelectorAll(".quiz-option");
    buttons.forEach((btn, idx) => {
      btn.className = `quiz-option ${idx === stepIndex ? 'selected' : ''}`;
    });
    
    // Update code desc
    codeDesc.innerHTML = `
      <div class="console-line success"><span class="console-prefix">></span>Executing: ${step.code}</div>
      <div style="margin-top: 6px; color: var(--text-muted);">${step.description}</div>
    `;
    
    // Render Stack
    stackCells.innerHTML = "";
    step.stack.forEach(cell => {
      const cellDiv = document.createElement("div");
      cellDiv.className = "mem-cell";
      cellDiv.innerHTML = `
        <span class="mem-cell-addr">${cell.addr}</span>
        <span class="mem-cell-name">${cell.name}</span>
        <span class="mem-cell-val">${cell.val}</span>
      `;
      if (cell.pointer) {
        // Draw pointer indicator arrow
        cellDiv.innerHTML += `<span class="mem-cell-pointer">➔</span>`;
      }
      stackCells.appendChild(cellDiv);
    });
    
    // Render Heap
    if (currentTab === "primitive") {
      heapWrapper.style.display = "none";
    } else {
      heapWrapper.style.display = "flex";
      heapCells.innerHTML = "";
      step.heap.forEach(cell => {
        const cellDiv = document.createElement("div");
        cellDiv.className = "mem-cell";
        cellDiv.style.borderColor = "var(--primary)";
        cellDiv.innerHTML = `
          <span class="mem-cell-addr">${cell.addr}</span>
          <span class="mem-cell-val" style="color: var(--secondary); font-weight: 700;">${cell.val}</span>
        `;
        heapCells.appendChild(cellDiv);
      });
    }
  }
  
  function initSteps() {
    stepsContainer.innerHTML = "";
    const stepList = currentTab === "primitive" ? primitiveSteps : objectSteps;
    
    stepList.forEach((step, idx) => {
      const btn = document.createElement("div");
      btn.className = "quiz-option";
      btn.innerHTML = `<span>Step ${idx + 1}: <code>${step.code}</code></span>`;
      btn.addEventListener("click", () => renderStep(idx));
      stepsContainer.appendChild(btn);
    });
    
    renderStep(0);
  }
  
  // Tab click listeners
  document.getElementById("valref-tab-primitive").addEventListener("click", (e) => {
    document.getElementById("valref-tab-primitive").classList.add("active");
    document.getElementById("valref-tab-object").classList.remove("active");
    currentTab = "primitive";
    initSteps();
  });
  
  document.getElementById("valref-tab-object").addEventListener("click", (e) => {
    document.getElementById("valref-tab-object").classList.add("active");
    document.getElementById("valref-tab-primitive").classList.remove("active");
    currentTab = "object";
    initSteps();
  });
  
  // Initial run
  initSteps();
}
