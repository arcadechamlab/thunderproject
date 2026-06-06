import './style.css';
import { lectureData, quizData } from "./content-data.js";
import { initIeeeLab } from "./memory-sim.js";
import { initMemoryExplorer } from "./memory-explorer.js";
import { initHoistLab } from "./scope-hoist-sim.js";
import { initCoercionLab } from "./coercion-eval.js";
import { initMathStringLab } from "./math-string-playground.js";

// Page State
let currentView = "lecture-1";

// Mapping of view names to header titles
const viewTitles = {
  "lecture-1": "01. Introduction to JavaScript",
  "lecture-2": "02. Variables & Data Types",
  "lecture-3": "03. Operators & Coercion",
  "lecture-4": "04. Loops, Math & Strings",
  "lab-sandbox": "Visual Lab • Standalone JS Console",
  "lab-ieee754": "Visual Lab • IEEE-754 Floating-Point Converter",
  "lab-valref": "Visual Lab • JavaScript Memory Explorer",
  "lab-coercion": "Visual Lab • Abstract Equality Coercion Tree",
  "lab-hoist": "Visual Lab • Hoisting and Temporal Dead Zone",
  "html-intro": "HTML5: Structuring the Web Basics",
  "html-semantic": "HTML5: Semantic Structure & Accessibility",
  "html-tables": "HTML5: Structured Tables & Lists",
  "html-forms": "HTML5: Interactive Forms & Media",
  "html-tree": "Visual Lab • DOM Node Tree Visualizer",
  "css-basics": "CSS3: Selection & Methods",
  "css-boxmodel": "CSS3: The Box Model & Sizing",
  "css-flexbox": "CSS3: Flexbox Layout Alignment",
  "css-grid": "CSS3: Two-Dimensional Grid Layout",
  "css-animations": "CSS3: Transitions & Animations",
  "css-box": "Visual Lab • Box Model Interactive Lab",
  "css-flexbox-lab": "Visual Lab • Flexbox Sandbox",
  "css-anim-lab": "Visual Lab • Transitions & Animations Lab"
};

// 1. Sidebar Navigation Routing
function initNavigation() {
  const menuItems = document.querySelectorAll(".sidebar .menu-item");
  const sections = document.querySelectorAll(".main-content .view-section");
  const headerTitle = document.getElementById("current-view-title");
  
  menuItems.forEach(item => {
    item.addEventListener("click", () => {
      const targetView = item.getAttribute("data-view");
      if (!targetView) return;
      
      // Sync the tech tab if a sidebar menu item is clicked directly
      let targetTech = "js";
      if (targetView.startsWith("html-")) targetTech = "html";
      else if (targetView.startsWith("css-")) targetTech = "css";
      
      const techTab = document.querySelector(`.tech-tab-btn[data-tech="${targetTech}"]`);
      if (techTab && !techTab.classList.contains("active")) {
        // Switch tech tab active status
        document.querySelectorAll(".tech-tab-btn").forEach(t => t.classList.remove("active"));
        techTab.classList.add("active");
        
        // Swap sidebar menu groups
        document.querySelectorAll(".sidebar-menu-group").forEach(group => {
          group.style.display = "none";
        });
        const targetGroup = document.getElementById(`menu-group-${targetTech}`);
        if (targetGroup) targetGroup.style.display = "block";
      }
      
      // Update sidebar active class
      menuItems.forEach(mi => mi.classList.remove("active"));
      item.classList.add("active");
      
      // Show/hide main sections
      sections.forEach(sec => {
        sec.classList.remove("active");
        if (sec.id === `view-${targetView}`) {
          sec.classList.add("active");
        }
      });
      
      // Update header title
      headerTitle.textContent = viewTitles[targetView] || "DevLabs Academy";
      if (targetTech === "js") {
        currentView = targetView;
      }
      
      // Auto-scroll to top of main content
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

// 2. Load Lecture Content Dynamically
function loadLectures() {
  Object.keys(lectureData).forEach(key => {
    const lecture = lectureData[key];
    const container = document.getElementById(`${key}-text`);
    if (!container) return;
    
    container.innerHTML = "";
    
    // Subtitle / Intro
    const subtitle = document.createElement("p");
    subtitle.className = "lecture-meta";
    subtitle.style.fontSize = "1.1rem";
    subtitle.style.marginBottom = "16px";
    subtitle.innerHTML = `<strong>Focus:</strong> ${lecture.subtitle}`;
    container.appendChild(subtitle);
    
    // Sections
    lecture.sections.forEach(sec => {
      const secDiv = document.createElement("div");
      secDiv.style.marginBottom = "24px";
      secDiv.innerHTML = `
        <h3 style="margin-bottom: 8px; border-left: 3px solid var(--primary); padding-left: 10px;">${sec.heading}</h3>
        <p style="color: var(--text-muted);">${sec.text}</p>
      `;
      container.appendChild(secDiv);
    });
    
    // Load Quiz for this lecture
    loadQuiz(key);
  });
}

// 3. Render Lecture Quizzes
function loadQuiz(lectureKey) {
  const quizContainer = document.getElementById(`quiz-${lectureKey}`);
  const quizzes = quizData[lectureKey];
  
  if (!quizContainer || !quizzes) return;
  
  quizContainer.innerHTML = `
    <h3 style="margin-bottom: 16px; border-bottom: 1px solid var(--border-color); padding-bottom: 8px;">Knowledge Check</h3>
  `;
  
  quizzes.forEach((quiz, quizIdx) => {
    const card = document.createElement("div");
    card.className = "glass-panel quiz-card";
    card.style.marginBottom = "20px";
    
    card.innerHTML = `
      <div class="quiz-question">Q${quizIdx + 1}: ${quiz.question}</div>
      <div class="quiz-options"></div>
      <div class="quiz-explanation"></div>
    `;
    
    const optionsContainer = card.querySelector(".quiz-options");
    const explanationDiv = card.querySelector(".quiz-explanation");
    
    quiz.options.forEach((opt, optIdx) => {
      const optionBtn = document.createElement("div");
      optionBtn.className = "quiz-option";
      optionBtn.innerHTML = `<span>${opt}</span>`;
      
      optionBtn.addEventListener("click", () => {
        // Prevent clicking again if already solved
        if (card.classList.contains("solved")) return;
        
        card.classList.add("solved");
        
        // Highlight selection
        if (optIdx === quiz.correctIndex) {
          optionBtn.classList.add("correct");
          optionBtn.innerHTML += ` <span style="color: var(--accent); font-weight:700;">✓ Correct</span>`;
        } else {
          optionBtn.classList.add("incorrect");
          optionBtn.innerHTML += ` <span style="color: var(--danger); font-weight:700;">✗ Incorrect</span>`;
          
          // Highlight correct answer
          const correctOpt = optionsContainer.children[quiz.correctIndex];
          correctOpt.classList.add("correct");
        }
        
        // Display explanation
        explanationDiv.innerHTML = `
          <strong>Explanation:</strong> ${quiz.explanation}
        `;
        explanationDiv.style.display = "block";
      });
      
      optionsContainer.appendChild(optionBtn);
    });
    
    quizContainer.appendChild(card);
  });
}

// 4. Code Execution Engine (Console Sandbox)
function executeCode(codeTextAreaId, consoleOutputId) {
  const codeArea = document.getElementById(codeTextAreaId);
  const consoleOutput = document.getElementById(consoleOutputId);
  
  if (!codeArea || !consoleOutput) return;
  
  const code = codeArea.value;
  
  // Clear console prompt output
  consoleOutput.innerHTML = "";
  
  const logs = [];
  const originalLog = console.log;
  const originalError = console.error;
  const originalWarn = console.warn;
  
  // Capture console functions
  console.log = (...args) => {
    logs.push({
      type: "log",
      text: args.map(arg => {
        if (arg === null) return "null";
        if (arg === undefined) return "undefined";
        if (typeof arg === "object") return JSON.stringify(arg);
        return String(arg);
      }).join(" ")
    });
    originalLog.apply(console, args);
  };
  
  console.error = (...args) => {
    logs.push({
      type: "error",
      text: args.map(arg => String(arg)).join(" ")
    });
    originalError.apply(console, args);
  };
  
  console.warn = (...args) => {
    logs.push({
      type: "warning",
      text: args.map(arg => String(arg)).join(" ")
    });
    originalWarn.apply(console, args);
  };
  
  try {
    // Run the code
    const result = eval(code);
    if (result !== undefined) {
      logs.push({
        type: "success",
        text: `Returned: ${typeof result === "object" ? JSON.stringify(result) : String(result)}`
      });
    }
  } catch (err) {
    logs.push({
      type: "error",
      text: `${err.name}: ${err.message}`
    });
  }
  
  // Restore original console functions
  console.log = originalLog;
  console.error = originalError;
  console.warn = originalWarn;
  
  // Display logs in our custom UI console
  if (logs.length === 0) {
    consoleOutput.innerHTML = `<div class="console-line system"><span class="console-prefix">></span>Code executed successfully with no output.</div>`;
  } else {
    logs.forEach(log => {
      const line = document.createElement("div");
      line.className = `console-line ${log.type}`;
      line.innerHTML = `<span class="console-prefix">></span>${log.text}`;
      consoleOutput.appendChild(line);
    });
  }
  
  // Auto-scroll output container
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

// 5. Connect Sandbox Buttons
function initSandboxRunners() {
  const lectureKeys = ["1", "2", "3", "4"];
  lectureKeys.forEach(num => {
    const btnRun = document.getElementById(`run-code-${num}`);
    const btnClear = document.getElementById(`clear-console-${num}`);
    const consoleOutput = document.getElementById(`console-lecture-${num}`);
    
    if (btnRun) {
      btnRun.addEventListener("click", () => {
        executeCode(`code-lecture-${num}`, `console-lecture-${num}`);
      });
    }
    
    if (btnClear) {
      btnClear.addEventListener("click", () => {
        if (consoleOutput) {
          consoleOutput.innerHTML = `<div class="console-line system"><span class="console-prefix">></span>Console cleared.</div>`;
        }
      });
    }
  });
  
  // Full standalone sandbox runners
  const runLabSandbox = document.getElementById("run-lab-sandbox");
  const clearLabConsole = document.getElementById("sandbox-clear-all");
  const consoleLabOutput = document.getElementById("console-lab-sandbox");
  
  if (runLabSandbox) {
    runLabSandbox.addEventListener("click", () => {
      executeCode("code-lab-sandbox", "console-lab-sandbox");
    });
  }
  
  if (clearLabConsole) {
    clearLabConsole.addEventListener("click", () => {
      if (consoleLabOutput) {
        consoleLabOutput.innerHTML = `<div class="console-line system"><span class="console-prefix">></span>Console cleared.</div>`;
      }
    });
  }
  
  // Global Reset button in header
  const resetBtn = document.getElementById("reset-sandbox-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      const activeSection = document.querySelector(".view-section.active");
      if (!activeSection) return;

      if (activeSection.id === "view-lab-valref") {
        const memoryResetBtn = document.getElementById("btn-memory-reset");
        if (memoryResetBtn) memoryResetBtn.click();
        return;
      }

      const activeTextarea = activeSection.querySelector("textarea.code-editor");
      const activeConsole = activeSection.querySelector(".console-output");

      if (activeTextarea) {
        // Reset code editor to its default markup/code
        activeTextarea.value = activeTextarea.defaultValue;
        
        if (activeConsole) {
          if (activeConsole.classList.contains("html-preview-output")) {
            // Reset HTML preview content
            activeConsole.innerHTML = activeTextarea.defaultValue;
          } else if (activeConsole.classList.contains("css-preview-output")) {
            // Apply original CSS values
            const applyBtn = activeSection.querySelector(".css-run-btn");
            if (applyBtn) applyBtn.click();
          } else {
            // Reset Javascript console and re-execute default code
            activeConsole.innerHTML = `<div class="console-line system"><span class="console-prefix">></span>Code reset. Console ready.</div>`;
            const runBtn = activeSection.querySelector(".btn-primary");
            if (runBtn) runBtn.click();
          }
        }
      } else {
        // Handle visual labs without standard code editor textareas
        if (activeSection.id === "view-css-flexbox-lab") {
          const dirSelect = document.getElementById("flex-direction-select");
          const justifySelect = document.getElementById("justify-content-select");
          const alignSelect = document.getElementById("align-items-select");
          const wrapSelect = document.getElementById("flex-wrap-select");
          const gapRange = document.getElementById("flex-gap-range");
          if (dirSelect) dirSelect.value = "row";
          if (justifySelect) justifySelect.value = "flex-start";
          if (alignSelect) alignSelect.value = "center";
          if (wrapSelect) wrapSelect.value = "nowrap";
          if (gapRange) gapRange.value = "16";
          
          const event = new Event("change");
          if (dirSelect) dirSelect.dispatchEvent(event);
          if (gapRange) gapRange.dispatchEvent(new Event("input"));
        } else if (activeSection.id === "view-css-anim-lab") {
          const easingSelect = document.getElementById("anim-easing-select");
          const durationRange = document.getElementById("anim-duration-range");
          const keyframeSelect = document.getElementById("anim-keyframe-select");
          if (easingSelect) easingSelect.value = "ease";
          if (durationRange) durationRange.value = "0.8";
          if (keyframeSelect) keyframeSelect.value = "bounce";
          
          const ball = document.getElementById("anim-target-element");
          if (ball) {
            ball.className = "";
            ball.style.transform = "translate(0, 0)";
          }
          const stopBtn = document.getElementById("btn-toggle-animation");
          if (stopBtn) {
            stopBtn.textContent = "Toggle Keyframe loop";
            stopBtn.classList.remove("btn-danger");
            stopBtn.classList.add("btn-secondary");
          }
          
          if (easingSelect) easingSelect.dispatchEvent(new Event("change"));
          if (durationRange) durationRange.dispatchEvent(new Event("input"));
        }
      }
    });
  }
}

// 6. Extensible Tech Tabs Navigation
function initTechTabs() {
  const techTabs = document.querySelectorAll(".tech-tab-btn");
  const sections = document.querySelectorAll(".main-content .view-section");
  const headerTitle = document.getElementById("current-view-title");
  
  techTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const tech = tab.getAttribute("data-tech");
      if (!tech) return;
      
      techTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      
      // Swap visible sidebar groups
      document.querySelectorAll(".sidebar-menu-group").forEach(group => {
        group.style.display = "none";
      });
      
      const activeGroup = document.getElementById(`menu-group-${tech}`);
      if (activeGroup) {
        activeGroup.style.display = "block";
      }
      
      // Select the first item in the newly activated group and trigger its view
      if (activeGroup) {
        const firstItem = activeGroup.querySelector(".menu-item");
        if (firstItem) {
          // De-highlight all items
          document.querySelectorAll(".sidebar .menu-item").forEach(mi => mi.classList.remove("active"));
          firstItem.classList.add("active");
          
          const targetView = firstItem.getAttribute("data-view");
          sections.forEach(sec => {
            sec.classList.remove("active");
            if (sec.id === `view-${targetView}`) {
              sec.classList.add("active");
            }
          });
          
          headerTitle.textContent = viewTitles[targetView] || "DevLabs Academy";
          if (tech === "js") {
            currentView = targetView;
          }
        }
      }
      
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

// 7. Light/Dark Theme Switching
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle-btn");
  const themeIcon = toggleBtn ? toggleBtn.querySelector(".theme-icon") : null;
  
  if (!toggleBtn) return;
  
  const savedTheme = localStorage.getItem("theme");
  const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const defaultTheme = savedTheme || (systemPrefersLight ? "light" : "dark");
  
  document.body.setAttribute("data-theme", defaultTheme);
  if (themeIcon) {
    themeIcon.textContent = defaultTheme === "light" ? "☀️" : "🌙";
  }
  
  toggleBtn.addEventListener("click", () => {
    const currentTheme = document.body.getAttribute("data-theme") || "dark";
    const newTheme = currentTheme === "light" ? "dark" : "light";
    
    document.body.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    
    if (themeIcon) {
      themeIcon.textContent = newTheme === "light" ? "☀️" : "🌙";
    }
  });
}

// 8. HTML DOM Tree Interaction
function initHtmlLab() {
  const domBtns = document.querySelectorAll(".dom-node-btn");
  const domConsole = document.getElementById("dom-console");
  
  const domMap = {
    "dom-page": { id: "dom-layout-preview", desc: "Selected: &lt;div class=\"page\"&gt; wrapper. Grid container styling for the layout." },
    "dom-header": { id: "preview-header", desc: "Selected: &lt;header&gt; block. Flexbox alignment, background, and padding." },
    "dom-logo": { id: "preview-logo", desc: "Selected: &lt;span class=\"logo\"&gt; tag. Bold inline styling." },
    "dom-main": { id: "preview-main", desc: "Selected: &lt;main&gt; body. Holds primary content vertical layout." },
    "dom-heading": { id: "preview-heading", desc: "Selected: &lt;h1&gt; title. Large typographic font-size weight." },
    "dom-text": { id: "preview-text", desc: "Selected: &lt;p&gt; paragraph. Margins and text wrapping bounds." }
  };
  
  domBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const targetKey = btn.getAttribute("data-target");
      const mapping = domMap[targetKey];
      if (!mapping) return;
      
      // Clear previous highlights
      Object.values(domMap).forEach(val => {
        const el = document.getElementById(val.id);
        if (el) el.classList.remove("highlight-dom-node");
      });
      domBtns.forEach(b => b.style.color = "");
      
      // Add highlight to target
      const targetEl = document.getElementById(mapping.id);
      if (targetEl) {
        targetEl.classList.add("highlight-dom-node");
      }
      btn.style.color = "var(--primary)";
      
      // Print description
      if (domConsole) {
        domConsole.innerHTML = `<div class="console-line log"><span class="console-prefix">></span>${mapping.desc}</div>`;
      }
    });
  });
}

// 9. CSS Box Model Interaction
function initCssLab() {
  const marginInput = document.getElementById("box-margin");
  const borderInput = document.getElementById("box-border");
  const paddingInput = document.getElementById("box-padding");
  
  const lblMargin = document.getElementById("lbl-box-margin");
  const lblBorder = document.getElementById("lbl-box-border");
  const lblPadding = document.getElementById("lbl-box-padding");
  
  const modelMargin = document.getElementById("model-margin");
  const modelBorder = document.getElementById("model-border");
  const modelPadding = document.getElementById("model-padding");
  
  if (!marginInput) return;
  
  function updateBoxModel() {
    const margin = marginInput.value;
    const border = borderInput.value;
    const padding = paddingInput.value;
    
    // Update labels
    if (lblMargin) lblMargin.textContent = `${margin}px`;
    if (lblBorder) lblBorder.textContent = `${border}px`;
    if (lblPadding) lblPadding.textContent = `${padding}px`;
    
    // Update boxes style
    if (modelMargin) modelMargin.style.padding = `${margin}px`;
    if (modelBorder) {
      modelBorder.style.borderWidth = `${border}px`;
    }
    if (modelPadding) modelPadding.style.padding = `${padding}px`;
  }
  
  marginInput.addEventListener("input", updateBoxModel);
  borderInput.addEventListener("input", updateBoxModel);
  paddingInput.addEventListener("input", updateBoxModel);
  
  // Initialize
  updateBoxModel();
}

// 10. Sidebar Collapsing Toggle
function initSidebarToggle() {
  const toggleBtn = document.getElementById("sidebar-toggle-btn");
  if (!toggleBtn) return;
  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("sidebar-collapsed");
  });
}

// 11. DevLabs Doubts Assistant Chatbot
function initChatbot() {
  const triggerBtn = document.getElementById("chat-trigger");
  const chatWindow = document.getElementById("chat-window");
  const closeBtn = document.getElementById("chat-close-btn");
  const sendBtn = document.getElementById("chat-send-btn");
  const chatInput = document.getElementById("chat-input");
  const chatMessages = document.getElementById("chat-messages");
  
  if (!triggerBtn || !chatWindow || !closeBtn || !sendBtn || !chatInput || !chatMessages) return;
  
  // Toggle chat window with animation
  triggerBtn.addEventListener("click", () => {
    if (chatWindow.style.display === "none") {
      chatWindow.style.display = "flex";
      chatWindow.classList.remove("closing");
      // Remove pulsing notification dot when chat is opened
      const triggerDot = triggerBtn.querySelector(".chat-trigger-dot");
      if (triggerDot) triggerDot.style.display = "none";
      chatInput.focus();
    } else {
      closeChat();
    }
  });
  
  closeBtn.addEventListener("click", closeChat);
  
  function closeChat() {
    chatWindow.classList.add("closing");
    chatWindow.addEventListener("animationend", function handler() {
      chatWindow.style.display = "none";
      chatWindow.classList.remove("closing");
      chatWindow.removeEventListener("animationend", handler);
    });
  }
  
  // Keyboard responder Q&A map
  const responses = {
    "box model": `The <strong>CSS Box Model</strong> is a container that wraps every HTML element. It consists of four areas:
      <br>1. <strong>Content:</strong> The text, image, or media.
      <br>2. <strong>Padding:</strong> Transparent area *inside* the border, around the content.
      <br>3. <strong>Border:</strong> The line wrapping the padding and content.
      <br>4. <strong>Margin:</strong> Space *outside* the border, separating it from other elements.
      <br><em>Tip:</em> Use <code>box-sizing: border-box</code> so that padding and border are included in the element's total width and height!`,
      
    "hoisting": `<strong>Hoisting</strong> is JavaScript's default behavior of moving all declarations (variables and functions) to the top of their current scope during the compile phase before code execution.
      <br>• Functions declared with the <code>function</code> keyword are fully hoisted and can be called before their definition.
      <br>• Variables declared with <code>var</code> are hoisted and initialized as <code>undefined</code>.
      <br>• Variables declared with <code>let</code> and <code>const</code> are hoisted but NOT initialized. They remain in the Temporal Dead Zone (TDZ).`,
      
    "let const var": `Here is the difference between <strong>let</strong>, <strong>const</strong>, and <strong>var</strong>:
      <br>• <strong>var:</strong> Function-scoped, can be redeclared and reassigned, hoisted with <code>undefined</code>.
      <br>• <strong>let:</strong> Block-scoped, cannot be redeclared, can be reassigned, hoisted to TDZ.
      <br>• <strong>const:</strong> Block-scoped, cannot be redeclared, cannot be reassigned (must be initialized immediately), hoisted to TDZ.
      <br>Always prefer <code>const</code> unless you know the variable will change, in which case use <code>let</code>. Avoid <code>var</code>!`,
      
    "semantic tags": `<strong>Semantic HTML tags</strong> are elements that clearly describe their meaning to both the browser and the developer.
      <br>• Examples: <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;section&gt;</code>, and <code>&lt;footer&gt;</code>.
      <br>• Benefits: Unlike non-semantic <code>&lt;div&gt;</code> and <code>&lt;span&gt;</code>, semantic tags improve **SEO** (helping search engines crawl your site) and **Accessibility** (for screen readers used by visually impaired users).`,
      
    "coercion": `<strong>Type Coercion</strong> is the automatic conversion of values from one data type to another (e.g. string to number) by JavaScript.
      <br>• <strong>Implicit Coercion:</strong> Done automatically. E.g., <code>5 + '5'</code> yields <code>'55'</code>, but <code>5 - '5'</code> yields <code>0</code>.
      <br>• <strong>Explicit Coercion:</strong> Done manually by developer. E.g., <code>Number('5')</code>.
      <br>• <em>Rule of Thumb:</em> Use strict equality <code>===</code> (which checks both value and type without coercion) instead of loose equality <code>==</code>.`,
      
    "tdz": `The <strong>Temporal Dead Zone (TDZ)</strong> is the period between variable creation (hoisting) and its formal declaration/initialization.
      <br>• It affects variables declared with <code>let</code> and <code>const</code>.
      <br>• If you attempt to access a variable while it is in the TDZ, JavaScript will throw a <code>ReferenceError</code>.
      <br>• This helps catch bugs by preventing variables from being used before they are assigned values.`,
      
    "float errors": `Why does <code>0.1 + 0.2 === 0.30000000000000004</code>?
      <br>• JavaScript represents all numbers using double-precision 64-bit binary floating-point format (IEEE-754).
      <br>• Decimals like <code>0.1</code> and <code>0.2</code> cannot be represented perfectly in base-2 (binary) and result in repeating fractions.
      <br>• When added, the rounding error results in a small value discrepancy at the 17th decimal place.
      <br>• <em>Fix:</em> Use <code>(0.1 + 0.2).toFixed(1)</code> or multiply and divide: <code>(0.1*10 + 0.2*10)/10</code>.`
  };
  
  // Custom response for general questions
  function getResponseText(query) {
    const q = query.toLowerCase().trim();
    if (q.includes("box model") || q.includes("margin") || q.includes("padding") || q.includes("border")) {
      return responses["box model"];
    } else if (q.includes("hoisting") || q.includes("hoist")) {
      return responses["hoisting"];
    } else if (q.includes("let") || q.includes("const") || q.includes("var")) {
      return responses["let const var"];
    } else if (q.includes("semantic") || q.includes("tag") || q.includes("seo") || q.includes("accessibility")) {
      return responses["semantic tags"];
    } else if (q.includes("coercion") || q.includes("double equal") || q.includes("triple equal") || q.includes("==")) {
      return responses["coercion"];
    } else if (q.includes("tdz") || q.includes("temporal dead zone")) {
      return responses["tdz"];
    } else if (q.includes("0.1") || q.includes("0.2") || q.includes("float") || q.includes("precision") || q.includes("binary") || q.includes("ieee")) {
      return responses["float errors"];
    } else if (q.includes("hello") || q.includes("hi") || q.includes("hey")) {
      return "Hello! How can I help you today with HTML, CSS, or JavaScript concepts?";
    } else if (q.includes("help") || q.includes("doubt")) {
      return "Sure! Ask me about scope (let/const/var), the CSS box model, semantic HTML, type coercion, or IEEE-754 floating point arithmetic.";
    } else {
      return "I'm a frontend assistant, so I specialize in HTML, CSS, and basic JavaScript. Try asking about the Box Model, Hoisting, let/const/var, or Type Coercion!";
    }
  }
  
  // Suggestion chips event listener
  chatMessages.addEventListener("click", (e) => {
    if (e.target.classList.contains("chip-btn")) {
      const query = e.target.getAttribute("data-query");
      const text = e.target.textContent;
      sendUserMessage(text, query);
    }
  });
  
  sendBtn.addEventListener("click", () => {
    const text = chatInput.value.trim();
    if (text) {
      sendUserMessage(text);
      chatInput.value = "";
    }
  });
  
  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const text = chatInput.value.trim();
      if (text) {
        sendUserMessage(text);
        chatInput.value = "";
      }
    }
  });
  
  function sendUserMessage(text, queryKey = null) {
    // 1. Render User Message
    const userMsg = document.createElement("div");
    userMsg.className = "chat-msg user";
    userMsg.innerHTML = `<div class="msg-bubble">${text}</div>`;
    chatMessages.appendChild(userMsg);
    scrollChat();
    
    // 2. Render Typing Indicator
    const typingIndicator = document.createElement("div");
    typingIndicator.className = "typing-indicator";
    typingIndicator.innerHTML = `
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    `;
    chatMessages.appendChild(typingIndicator);
    scrollChat();
    
    // 3. Simulate Assistant Response with Delay
    const query = queryKey || text;
    const responseText = getResponseText(query);
    
    setTimeout(() => {
      // Remove typing indicator
      typingIndicator.remove();
      
      const assistantMsg = document.createElement("div");
      assistantMsg.className = "chat-msg assistant";
      assistantMsg.innerHTML = `<div class="msg-bubble">${responseText}</div>`;
      chatMessages.appendChild(assistantMsg);
      scrollChat();
    }, 1000);
  }
  
  function scrollChat() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

// Scoping and runner helpers for HTML/CSS Lecture Sandboxes
function scopeCss(cssText, scopeSelector) {
  return cssText
    .split('}')
    .map(block => {
      const parts = block.split('{');
      if (parts.length === 2) {
        const selectorPart = parts[0].trim();
        const rulesPart = parts[1];
        if (!selectorPart) return block;
        const scopedSelector = selectorPart
          .split(',')
          .map(sel => {
            const trimmed = sel.trim();
            if (!trimmed) return '';
            if (trimmed === 'body' || trimmed === 'html') {
              return scopeSelector;
            }
            return `${scopeSelector} ${trimmed}`;
          })
          .join(', ');
        return `${scopedSelector} { ${rulesPart} }`;
      }
      return block;
    })
    .join('\n');
}

function initHtmlCssSandboxes() {
  const htmlRunBtns = document.querySelectorAll(".html-run-btn");
  htmlRunBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const editorId = btn.getAttribute("data-editor");
      const textarea = document.querySelector(`textarea[data-target="${editorId}"]`);
      const preview = document.getElementById(editorId);
      if (textarea && preview) {
        preview.innerHTML = textarea.value;
      }
    });
  });

  const cssRunBtns = document.querySelectorAll(".css-run-btn");
  cssRunBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const editorId = btn.getAttribute("data-editor");
      const textarea = document.querySelector(`textarea[data-target="${editorId}"]`);
      const preview = document.getElementById(editorId);
      if (textarea && preview) {
        let styleBlock = preview.querySelector(".dynamic-style-block");
        if (!styleBlock) {
          styleBlock = document.createElement("style");
          styleBlock.className = "dynamic-style-block";
          preview.insertBefore(styleBlock, preview.firstChild);
        }
        const scopedCss = scopeCss(textarea.value, `#${editorId}`);
        styleBlock.innerHTML = scopedCss;
      }
    });
  });

  // Trigger initial rendering of default HTML and CSS markup
  htmlRunBtns.forEach(btn => btn.click());
  cssRunBtns.forEach(btn => btn.click());
}

// Flexbox Lab Controller
function initFlexboxLab() {
  const dirSelect = document.getElementById("flex-direction-select");
  const justifySelect = document.getElementById("justify-content-select");
  const alignSelect = document.getElementById("align-items-select");
  const wrapSelect = document.getElementById("flex-wrap-select");
  const gapRange = document.getElementById("flex-gap-range");
  const gapLabel = document.getElementById("lbl-flex-gap");
  const container = document.getElementById("flex-canvas-container");
  const codeDisplay = document.getElementById("flex-generated-code");

  if (!dirSelect || !justifySelect || !alignSelect || !wrapSelect || !gapRange || !gapLabel || !container || !codeDisplay) return;

  function updateFlexbox() {
    const dir = dirSelect.value;
    const justify = justifySelect.value;
    const align = alignSelect.value;
    const wrap = wrapSelect.value;
    const gap = gapRange.value;

    gapLabel.textContent = `${gap}px`;

    container.style.flexDirection = dir;
    container.style.justifyContent = justify;
    container.style.alignItems = align;
    container.style.flexWrap = wrap;
    container.style.gap = `${gap}px`;

    codeDisplay.textContent = `.container {
  display: flex;
  flex-direction: ${dir};
  justify-content: ${justify};
  align-items: ${align};
  flex-wrap: ${wrap};
  gap: ${gap}px;
}`;
  }

  dirSelect.addEventListener("change", updateFlexbox);
  justifySelect.addEventListener("change", updateFlexbox);
  alignSelect.addEventListener("change", updateFlexbox);
  wrapSelect.addEventListener("change", updateFlexbox);
  gapRange.addEventListener("input", updateFlexbox);

  updateFlexbox();
}

// Transitions & Animations Lab Controller
function initAnimationsLab() {
  const easingSelect = document.getElementById("anim-easing-select");
  const durationRange = document.getElementById("anim-duration-range");
  const durationLabel = document.getElementById("lbl-anim-duration");
  const keyframeSelect = document.getElementById("anim-keyframe-select");
  const ball = document.getElementById("anim-target-element");
  const btnTransition = document.getElementById("btn-trigger-transition");
  const btnToggleAnim = document.getElementById("btn-toggle-animation");
  const codeDisplay = document.getElementById("anim-generated-code");

  if (!easingSelect || !durationRange || !durationLabel || !keyframeSelect || !ball || !btnTransition || !btnToggleAnim || !codeDisplay) return;

  let isMoved = false;
  let isLooping = false;

  const keyframeCodes = {
    bounce: `@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-80px); }
}`,
    pulse: `@keyframes pulse {
  0%, 100% { transform: scale(1); box-shadow: var(--shadow-glow); }
  50% { transform: scale(1.2); box-shadow: 0 0 25px var(--secondary), 0 0 40px var(--primary); }
}`,
    spin: `@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}`,
    float: `@keyframes float {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(15px, -20px); }
}`
  };

  function updateStyles() {
    const easingVal = easingSelect.value;
    const easingCss = easingVal === "bounce-back" ? "cubic-bezier(0.68, -0.6, 0.32, 1.6)" : easingVal;
    const duration = durationRange.value;

    durationLabel.textContent = `${duration}s`;
    ball.style.setProperty("--anim-duration", `${duration}s`);
    ball.style.transition = `all ${duration}s ${easingCss}`;

    let cssText = `.element {
  transition: all ${duration}s ${easingVal === "bounce-back" ? "cubic-bezier(0.68, -0.6, 0.32, 1.6)" : easingVal};
}`;

    if (isLooping) {
      const selectedAnim = keyframeSelect.value;
      cssText += `\n\n.element.anim-loop-${selectedAnim} {
  animation: anim-loop-${selectedAnim} ${duration}s infinite ${easingVal === "bounce-back" ? "cubic-bezier(0.68, -0.6, 0.32, 1.6)" : easingVal};
}\n\n${keyframeCodes[selectedAnim]}`;
    }

    codeDisplay.textContent = cssText;
  }

  btnTransition.addEventListener("click", () => {
    if (isLooping) {
      stopKeyframeLoop();
    }
    isMoved = !isMoved;
    if (isMoved) {
      ball.style.transform = "translate(150px, 0)";
    } else {
      ball.style.transform = "translate(0, 0)";
    }
  });

  function startKeyframeLoop() {
    isMoved = false;
    ball.style.transform = "";
    ball.className = "";
    
    const selectedAnim = keyframeSelect.value;
    ball.classList.add(`anim-loop-${selectedAnim}`);
    
    isLooping = true;
    btnToggleAnim.textContent = "Stop Loop";
    btnToggleAnim.classList.remove("btn-secondary");
    btnToggleAnim.classList.add("btn-danger");

    updateStyles();
  }

  function stopKeyframeLoop() {
    ball.className = "";
    ball.style.transform = "translate(0, 0)";
    isLooping = false;
    btnToggleAnim.textContent = "Toggle Keyframe loop";
    btnToggleAnim.classList.remove("btn-danger");
    btnToggleAnim.classList.add("btn-secondary");

    updateStyles();
  }

  btnToggleAnim.addEventListener("click", () => {
    if (isLooping) {
      stopKeyframeLoop();
    } else {
      startKeyframeLoop();
    }
  });

  keyframeSelect.addEventListener("change", () => {
    if (isLooping) {
      startKeyframeLoop();
    } else {
      updateStyles();
    }
  });

  easingSelect.addEventListener("change", updateStyles);
  durationRange.addEventListener("input", updateStyles);

  updateStyles();
}

// 12. Application Initializer
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  loadLectures();
  initSandboxRunners();
  
  // Initialize Visual Labs
  initIeeeLab();
  initMemoryExplorer();
  initCoercionLab();
  initHoistLab();
  initMathStringLab();
  
  // Initialize Extended Features
  initTechTabs();
  initThemeToggle();
  initHtmlLab();
  initCssLab();
  initSidebarToggle();
  initChatbot();

  // Initialize new HTML/CSS Sandboxes and Visual Labs
  initHtmlCssSandboxes();
  initFlexboxLab();
  initAnimationsLab();
});
