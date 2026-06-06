// Step-by-step Coercion Solver
export function solveCoercion(leftValStr, op, rightValStr) {
  const steps = [];
  
  // Parse string tokens into actual values
  function parseVal(str) {
    if (str === "[]") return [];
    if (str === "![]") return false; // ![] evaluates to false initially
    if (str === "0") return 0;
    if (str === "\"0\"") return "0";
    if (str === "false") return false;
    if (str === "true") return true;
    if (str === "null") return null;
    if (str === "undefined") return undefined;
    return str;
  }
  
  // Format values back to strings for display
  function formatVal(val) {
    if (Array.isArray(val)) return "[]";
    if (typeof val === "string") return `"${val}"`;
    if (val === null) return "null";
    if (val === undefined) return "undefined";
    return String(val);
  }
  
  let left = parseVal(leftValStr);
  let right = parseVal(rightValStr);
  
  // Pre-evaluation detail for ![]
  if (leftValStr === "![]") {
    steps.push({
      expr: `![] ${op} ${rightValStr}`,
      rule: "Evaluate '![]': Since an object/array '[]' is truthy, '![]' evaluates to 'false'.",
      nextExpr: `false ${op} ${rightValStr}`
    });
    left = false;
  }
  
  if (rightValStr === "![]") {
    const currentLeftStr = formatVal(left);
    steps.push({
      expr: `${currentLeftStr} ${op} ![]`,
      rule: "Evaluate '![]': Since an object/array '[]' is truthy, '![]' evaluates to 'false'.",
      nextExpr: `${currentLeftStr} ${op} false`
    });
    right = false;
  }
  
  if (op === "===") {
    // Strict Equality
    const leftType = typeof left;
    const rightType = typeof right;
    const isSameType = (Array.isArray(left) && Array.isArray(right)) || (leftType === rightType);
    
    if (!isSameType) {
      steps.push({
        expr: `${formatVal(left)} === ${formatVal(right)}`,
        rule: `Strict Equality: Types are different (${Array.isArray(left) ? 'object' : leftType} vs ${Array.isArray(right) ? 'object' : rightType}). No conversion allowed.`,
        result: false
      });
    } else {
      let isEq = false;
      if (Array.isArray(left) && Array.isArray(right)) {
        isEq = false; // Different array instances
        steps.push({
          expr: `${formatVal(left)} === ${formatVal(right)}`,
          rule: "Strict Equality: Both are arrays (objects). Their references point to different slots in memory.",
          result: false
        });
      } else {
        isEq = left === right;
        steps.push({
          expr: `${formatVal(left)} === ${formatVal(right)}`,
          rule: `Strict Equality: Types are identical. Comparing values: ${formatVal(left)} === ${formatVal(right)}.`,
          result: isEq
        });
      }
    }
    return steps;
  }
  
  // Loose Equality (==)
  let loopCount = 0;
  while (loopCount < 10) { // Safety break
    loopCount++;
    const currentLeftStr = formatVal(left);
    const currentRightStr = formatVal(right);
    
    const leftType = left === null ? "null" : typeof left;
    const rightType = right === null ? "null" : typeof right;
    
    // 1. Same types
    if (leftType === rightType || (Array.isArray(left) && Array.isArray(right))) {
      let result = false;
      let rule = "";
      if (Array.isArray(left) && Array.isArray(right)) {
        result = false;
        rule = "Loose Equality Rule 1 (Same Types): Both are objects/arrays. Comparing references in memory. Since they are different instances, they are not equal.";
      } else {
        result = left === right;
        rule = `Loose Equality Rule 1 (Same Types): Types are identical (${leftType}). Comparing values directly.`;
      }
      steps.push({
        expr: `${currentLeftStr} == ${currentRightStr}`,
        rule: rule,
        result: result
      });
      break;
    }
    
    // 2. null and undefined
    if ((left === null && right === undefined) || (left === undefined && right === null)) {
      steps.push({
        expr: `${currentLeftStr} == ${currentRightStr}`,
        rule: "Loose Equality Rule 2: null and undefined are loose-equal to each other.",
        result: true
      });
      break;
    }
    
    // 3. Boolean conversion (Rule 4 in notes)
    if (typeof left === "boolean") {
      const nextLeft = left ? 1 : 0;
      steps.push({
        expr: `${currentLeftStr} == ${currentRightStr}`,
        rule: `Loose Equality Rule 4: Left operand is a boolean. Convert to number (${left} -> ${nextLeft}).`,
        nextExpr: `${formatVal(nextLeft)} == ${currentRightStr}`
      });
      left = nextLeft;
      continue;
    }
    
    if (typeof right === "boolean") {
      const nextRight = right ? 1 : 0;
      steps.push({
        expr: `${currentLeftStr} == ${currentRightStr}`,
        rule: `Loose Equality Rule 4: Right operand is a boolean. Convert to number (${right} -> ${nextRight}).`,
        nextExpr: `${currentLeftStr} == ${formatVal(nextRight)}`
      });
      right = nextRight;
      continue;
    }
    
    // 4. String vs Number (Rule 3 in notes)
    if (typeof left === "string" && typeof right === "number") {
      const nextLeft = Number(left);
      steps.push({
        expr: `${currentLeftStr} == ${currentRightStr}`,
        rule: `Loose Equality Rule 3: Compare String and Number. Convert String to Number (Number("${left}") -> ${nextLeft}).`,
        nextExpr: `${formatVal(nextLeft)} == ${currentRightStr}`
      });
      left = nextLeft;
      continue;
    }
    
    if (typeof left === "number" && typeof right === "string") {
      const nextRight = Number(right);
      steps.push({
        expr: `${currentLeftStr} == ${currentRightStr}`,
        rule: `Loose Equality Rule 3: Compare Number and String. Convert String to Number (Number("${right}") -> ${nextRight}).`,
        nextExpr: `${currentLeftStr} == ${formatVal(nextRight)}`
      });
      right = nextRight;
      continue;
    }
    
    // 5. Object vs Primitive (Rule 5 in notes)
    if (Array.isArray(left)) {
      const nextLeft = left.toString(); // e.g. ""
      steps.push({
        expr: `${currentLeftStr} == ${currentRightStr}`,
        rule: `Loose Equality Rule 5: Left operand is an Object. Convert to primitive using valueOf() / toString() -> [].toString() is "${nextLeft}".`,
        nextExpr: `"${nextLeft}" == ${currentRightStr}`
      });
      left = nextLeft;
      continue;
    }
    
    if (Array.isArray(right)) {
      const nextRight = right.toString(); // e.g. ""
      steps.push({
        expr: `${currentLeftStr} == ${currentRightStr}`,
        rule: `Loose Equality Rule 5: Right operand is an Object. Convert to primitive using valueOf() / toString() -> [].toString() is "${nextRight}".`,
        nextExpr: `${currentLeftStr} == "${nextRight}"`
      });
      right = nextRight;
      continue;
    }
    
    // Default fallback
    steps.push({
      expr: `${currentLeftStr} == ${currentRightStr}`,
      rule: "Loose Equality Fallback: No conversion rule applies.",
      result: false
    });
    break;
  }
  
  return steps;
}

export function initCoercionLab() {
  const selectLeft = document.getElementById("coercion-left");
  const selectOp = document.getElementById("coercion-op");
  const selectRight = document.getElementById("coercion-right");
  const btnEval = document.getElementById("btn-eval-coercion");
  const treePanel = document.getElementById("coercion-tree");
  
  if (!btnEval) return;
  
  function evaluate() {
    const left = selectLeft.value;
    const op = selectOp.value;
    const right = selectRight.value;
    
    const steps = solveCoercion(left, op, right);
    
    // Render tree panel
    treePanel.innerHTML = "";
    
    steps.forEach((step, idx) => {
      // Step node
      const node = document.createElement("div");
      node.className = "tree-node";
      node.textContent = step.expr;
      treePanel.appendChild(node);
      
      // Explanation label
      const ruleText = document.createElement("div");
      ruleText.className = "coercion-rule";
      ruleText.innerHTML = step.rule;
      treePanel.appendChild(ruleText);
      
      if (idx < steps.length - 1) {
        // Arrow down
        const arrow = document.createElement("div");
        arrow.className = "tree-arrow";
        arrow.innerHTML = "🠫";
        treePanel.appendChild(arrow);
      } else {
        // Final result badge
        const resNode = document.createElement("div");
        resNode.className = `tree-node ${step.result ? 'success' : 'active'}`;
        resNode.style.marginTop = "12px";
        resNode.innerHTML = `RESULT: <strong>${step.result ? "true" : "false"}</strong>`;
        treePanel.appendChild(resNode);
      }
    });
  }
  
  btnEval.addEventListener("click", evaluate);
  
  // Initial evaluation
  evaluate();
}
