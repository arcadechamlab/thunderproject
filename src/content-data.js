export const lectureData = {
  "lecture-1": {
    title: "Introduction to JavaScript",
    subtitle: "Why JavaScript Exists & How it Works",
    sections: [
      {
        heading: "The Web Was Born Static",
        text: `In the early 1990s, web pages were completely static. A page could show text and images, but that was it. There was no way to check if a form input was correct before submitting it. You had to send your data to a remote server, wait, and load a whole new page just to see a message like <em>"username is already taken"</em>.
        Netscape (the leading browser maker at the time) realized the web needed to come alive. It needed to react to user actions instantly, right inside the page.`
      },
      {
        heading: "The Secret War Against Microsoft",
        text: `In 1995, Sun Microsystems created <strong>Java</strong>, with the promise of <em>"write once, run anywhere"</em>. Netscape partnered with Sun to integrate Java into the browser. 
        Behind this was a plan to break Microsoft’s monopoly: if all software ran inside the browser using Java, Windows would become irrelevant. Microsoft feared this, leading to the infamous "browser wars".`
      },
      {
        heading: "Why Do We Need JavaScript if Java Existed?",
        text: `Java was powerful but it was too heavyweight. Starting the Java engine to check a form input was like starting a truck just to open a garage door. Netscape needed two languages:
        <ul>
          <li><strong>Java (The Component Language):</strong> For heavy lifting like graphs, charts, and games.</li>
          <li><strong>JavaScript (The Glue Language):</strong> For simple touches like button clicks, form validation, and animations.</li>
        </ul>
        Netscape hired Brendan Eich, who wrote the first prototype of JavaScript in <strong>just 10 days in May 1995</strong>. Marketing demanded it "look like Java", which is why it got the name JavaScript, despite the two being as related as <em>"car"</em> and <em>"carpet"</em>.`
      },
      {
        heading: "Why We Can't Put C++ in the Browser",
        text: `C++ is the foundation of operating systems, but putting it in a browser would be a <strong>massive security nightmare</strong>:
        <ol>
          <li><strong>Direct Memory Access:</strong> C++ pointers can access physical RAM addresses, allowing hackers to steal password bytes.</li>
          <li><strong>System Calls:</strong> Raw C++ can execute OS commands like <code>system("format C:")</code> to wipe hard drives.</li>
          <li><strong>Automatic Memory Management:</strong> C++ requires developers to manually allocate and free memory, leading to memory leaks and crashes. JavaScript handles this automatically via <strong>Garbage Collection</strong>.</li>
        </ol>
        Furthermore, in 1995, typical home computers only had 4–8MB of RAM and 200–500MB of hard drive space. Running a heavy, sandboxed C++ engine was physically impossible.`
      }
    ]
  },
  "lecture-2": {
    title: "Variables & Data Types",
    subtitle: "How Computers Store Information",
    sections: [
      {
        heading: "The Core Problem: Bytes in Memory",
        text: `Computer memory (RAM) is just a massive list of 0s and 1s. The bit sequence <code>01001000</code> could represent the number <strong>72</strong>, the character <strong>'H'</strong>, a memory pointer, or the boolean <strong>true</strong>.
        A <strong>Data Type</strong> is a label that tells the computer how many bytes to read and what operations are valid (e.g., you can capitalize a string but not a number).`
      },
      {
        heading: "Variables: let, const, and var",
        text: `JavaScript offers three keywords to store values, but their behavior differs significantly:
        <ul>
          <li><strong>const:</strong> Block-scoped. Cannot be reassigned. You must initialize it immediately. If it holds an object or array, the contents are still mutable, but the memory reference cannot change.</li>
          <li><strong>let:</strong> Block-scoped. Can be reassigned. Defaults to <code>undefined</code> if declared without value.</li>
          <li><strong>var:</strong> Function-scoped. Can be redeclared and reassigned. It is **hoisted** and initialized as <code>undefined</code>. Avoid using var in modern JS.</li>
        </ul>`
      },
      {
        heading: "The Primitive Types",
        text: `JavaScript has 7 primitive types. Primitives are **immutable** and passed **by value**:
        <ol>
          <li><strong>string:</strong> Textual data, e.g. <code>"hello"</code> or template literals <code>\`User: \${name}\`</code>.</li>
          <li><strong>number:</strong> Floating-point decimals, e.g. <code>42</code> or <code>3.14</code>. Includes special values like <code>Infinity</code> and <code>NaN</code> (Not a Number).</li>
          <li><strong>boolean:</strong> <code>true</code> or <code>false</code>.</li>
          <li><strong>undefined:</strong> The unintentional absence of value (default for unassigned variables).</li>
          <li><strong>null:</strong> The intentional absence of value (assigned explicitly).</li>
          <li><strong>bigint:</strong> Extremely large integers ending with 'n', e.g. <code>9007199254740991n</code>.</li>
          <li><strong>symbol:</strong> Unique, anonymous identifiers used for object keys.</li>
        </ol>`
      },
      {
        heading: "The Object Type (Reference)",
        text: `Anything that isn't a primitive is an **Object** (arrays, functions, plain objects, dates). Objects are mutable and stored **by reference** (pointers in the Heap memory). 
        If you copy an object, both variables point to the same memory slot. Modifying one affects the other.`
      }
    ]
  },
  "lecture-3": {
    title: "Operators & Coercion",
    subtitle: "Performing Calculations & Comparisons",
    sections: [
      {
        heading: "The IEEE-754 Rounding Error",
        text: `Why does <code>0.1 + 0.2 === 0.30000000000000004</code>?
        Computers think in binary (base-2), but humans write in decimal (base-10). Fractions like 0.1, 0.2, and 0.3 have infinitely repeating binary representations (like 1/3 in decimal is 0.33333...).
        Since JS uses 64-bit float numbers, it must cut off the binary sequence. These tiny rounding errors accumulate when you add 0.1 and 0.2, making the sum slightly different from 0.3.`
      },
      {
        heading: "Equality: strict vs loose",
        text: `JavaScript has two equality operators:
        <ul>
          <li><strong>Strict Equality (===):</strong> Compares value AND type. No conversion. <code>7 === "7"</code> is <strong>false</strong>. Always prefer this.</li>
          <li><strong>Loose Equality (==):</strong> Performs automatic **type coercion** before comparing. <code>7 == "7"</code> is <strong>true</strong> because the string "7" is converted to the number 7. Avoid this as its rules are confusing and error-prone.</li>
        </ul>`
      },
      {
        heading: "Logical Operators & Short-Circuiting",
        text: `Logical operators evaluate conditions, but they also use **short-circuiting** for efficiency:
        <ul>
          <li><strong>AND (&&):</strong> If the left side is falsy, it stops immediately and returns the left side. It never evaluates the right side (useful to prevent errors like <code>user && user.name</code>).</li>
          <li><strong>OR (||):</strong> If the left side is truthy, it stops and returns it. Otherwise, it evaluates the right side (great for default values like <code>name || "Guest"</code>).</li>
        </ul>
        <strong>The 6 Falsy Values:</strong> <code>false</code>, <code>0</code>, <code>""</code>, <code>null</code>, <code>undefined</code>, and <code>NaN</code>. Everything else is truthy!`
      }
    ]
  },
  "lecture-4": {
    title: "Loops, Math, and Strings",
    subtitle: "Flow Control & Built-in Objects",
    sections: [
      {
        heading: "Control Flow: if-else chains",
        text: `Conditionals let JavaScript execute code blocks selectively. The <code>if...else if...else</code> chain is evaluated from top to bottom. The **first** condition that evaluates to truthy runs, and the rest of the chain is skipped entirely.`
      },
      {
        heading: "Loops: for, while, do-while",
        text: `Loops repeat actions:
        <ul>
          <li><strong>for:</strong> Best when you know exactly how many times to repeat. Has initialization, condition, and increment.</li>
          <li><strong>while:</strong> Repeats as long as a condition is true. Be careful to increment or change variables inside, or you will cause an **infinite loop** that crashes the browser!</li>
          <li><strong>do-while:</strong> Similar to while, but the block is **guaranteed to run at least once** because the condition is checked at the end.</li>
        </ul>`
      },
      {
        heading: "The Math Object & Randomness",
        text: `The Math object provides helper functions. The only source of randomness is <code>Math.random()</code>, which returns a float between 0 (inclusive) and 1 (exclusive): <code>[0, 1)</code>.
        To get a random integer between min and max (inclusive), we use this formula:
        <pre><code>Math.floor(Math.random() * (max - min + 1)) + min</code></pre>
        <strong>Step-by-step logic:</strong>
        <ol>
          <li><code>(max - min + 1)</code> counts the number of possible outcomes.</li>
          <li>Multiplying scales <code>[0, 1)</code> to the range of outcomes.</li>
          <li><code>Math.floor()</code> rounds down to get integers starting at 0.</li>
          <li>Adding <code>min</code> shifts the start point to our desired minimum.</li>
        </ol>`
      },
      {
        heading: "String Methods & Immutability",
        text: `Strings are primitive sequences of characters. They are **immutable**; no string method can modify a string in-place. Methods like <code>toUpperCase()</code> or <code>slice()</code> return a **new** string, leaving the original untouched.
        <strong>Template Literals (\`...\`):</strong> Allow variable interpolation with <code>\${expression}</code> and respect multi-line formatting directly.`
      }
    ]
  },
  "html-intro": {
    title: "HTML5 Basics",
    subtitle: "Nesting, Tags & Nesting Rules",
    sections: [
      {
        heading: "What is HTML?",
        text: `HTML (HyperText Markup Language) is the standard markup language used to structure pages on the web. It is not a programming language; it is a markup system. HTML tells the browser how content should be laid out, grouped, and styled.`
      },
      {
        heading: "Tags vs Elements",
        text: `It is common to confuse tags and elements:
        <ul>
          <li><strong>Tag:</strong> An HTML tag is the raw syntax, starting with <code>&lt;</code> and ending with <code>&gt;</code>. E.g., <code>&lt;p&gt;</code> is the opening tag, and <code>&lt;/p&gt;</code> is the closing tag.</li>
          <li><strong>Element:</strong> An HTML element is the entire block consisting of the opening tag, attributes, inner content, and the closing tag. E.g., <code>&lt;p class="txt"&gt;Hello World&lt;/p&gt;</code>.</li>
        </ul>`
      },
      {
        heading: "HTML Nesting Rules",
        text: `HTML elements are nested in a parent-child structure. You must close elements in the reverse order they were opened (LIFO: Last In, First Out). E.g., <code>&lt;p&gt;&lt;strong&gt;Bold Text&lt;/strong&gt;&lt;/p&gt;</code> is correct, but <code>&lt;p&gt;&lt;strong&gt;Bold Text&lt;/p&gt;&lt;/strong&gt;</code> is invalid.`
      }
    ]
  },
  "html-semantic": {
    title: "Semantic HTML",
    subtitle: "Writing Meaningful Structures for SEO & Accessibility",
    sections: [
      {
        heading: "What is Semantic HTML?",
        text: `Semantic HTML elements clearly describe their meaning to both the browser and the developer. For example, <code>&lt;form&gt;</code>, <code>&lt;table&gt;</code>, and <code>&lt;article&gt;</code> tell the browser exactly what content they hold, whereas <code>&lt;div&gt;</code> and <code>&lt;span&gt;</code> hold zero semantic meaning.`
      },
      {
        heading: "Why Semantics Matter",
        text: `Using semantic tags is critical for two reasons:
        <ol>
          <li><strong>Accessibility (A11y):</strong> Screen readers use semantic structures to help visually impaired users navigate.</li>
          <li><strong>SEO (Search Engine Optimization):</strong> Search engine crawlers prioritize semantic page structures to understand and index your site content.</li>
        </ol>`
      },
      {
        heading: "Core Layout Elements",
        text: `Standard semantic structures:
        <ul>
          <li><code>&lt;header&gt;</code>: Top navigation bar and introductory branding.</li>
          <li><code>&lt;nav&gt;</code>: Navigation links block.</li>
          <li><code>&lt;main&gt;</code>: The unique, primary content of the document.</li>
          <li><code>&lt;article&gt;</code>: Self-contained article block (e.g. blog posts).</li>
          <li><code>&lt;section&gt;</code>: Generic thematic group.</li>
          <li><code>&lt;aside&gt;</code>: Sidebars or auxiliary content.</li>
          <li><code>&lt;footer&gt;</code>: Bottom content block, copyrights, and contact info.</li>
        </ul>`
      }
    ]
  },
  "html-tables": {
    title: "Tables & Lists",
    subtitle: "Structuring Grid Data & Enumerations",
    sections: [
      {
        heading: "Ordered & Unordered Lists",
        text: `Lists represent bullet points or sequences:
        <ul>
          <li><strong>Unordered List (<code>&lt;ul&gt;</code>):</strong> Bulleted list. E.g., shopping lists.</li>
          <li><strong>Ordered List (<code>&lt;ol&gt;</code>):</strong> Numbered/sequential list. E.g., recipe instructions.</li>
          <li><strong>List Item (<code>&lt;li&gt;</code>):</strong> Represents individual entries in either list.</li>
        </ul>`
      },
      {
        heading: "HTML Tables",
        text: `Tables display grid data. The basic structure is:
        <pre style="background: rgba(0,0,0,0.2); padding: 8px; border-radius: var(--border-radius-sm); font-family: var(--font-mono); font-size: 0.85rem; margin: 8px 0; color: var(--secondary);"><code>&lt;table&gt;
  &lt;tr&gt;
    &lt;th&gt;Header 1&lt;/th&gt;
    &lt;th&gt;Header 2&lt;/th&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;td&gt;Data 1&lt;/td&gt;
    &lt;td&gt;Data 2&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;</code></pre>
        <ul>
          <li><code>&lt;tr&gt;</code>: Table Row.</li>
          <li><code>&lt;th&gt;</code>: Table Header (bold, centered by default).</li>
          <li><code>&lt;td&gt;</code>: Table Data cell.</li>
        </ul>`
      }
    ]
  },
  "html-forms": {
    title: "Forms & Media",
    subtitle: "User Input and Embedded Media",
    sections: [
      {
        heading: "HTML Forms",
        text: `Forms collect user inputs. The <code>&lt;form&gt;</code> element wraps input elements and manages submissions:
        <ul>
          <li><code>&lt;input type="text"&gt;</code>: Text field.</li>
          <li><code>&lt;input type="email"&gt;</code>: Validates email format automatically.</li>
          <li><code>&lt;input type="password"&gt;</code>: Conceals input characters.</li>
          <li><code>&lt;textarea&gt;</code>: Multi-line text inputs.</li>
          <li><code>&lt;button type="submit"&gt;</code>: Submits form data.</li>
        </ul>`
      },
      {
        heading: "Audio, Video, and Image Tags",
        text: `HTML5 introduced native media tags:
        <ul>
          <li><code>&lt;img src="image.png" alt="Description"&gt;</code>: Embeds images. <code>alt</code> is vital for screen readers.</li>
          <li><code>&lt;video src="clip.mp4" controls&gt;&lt;/video&gt;</code>: Embeds native video player with controls.</li>
          <li><code>&lt;audio src="song.mp3" controls&gt;&lt;/audio&gt;</code>: Native audio player widget.</li>
        </ul>`
      }
    ]
  },
  "css-basics": {
    title: "CSS Basics",
    subtitle: "CSS Selectors & Methods",
    sections: [
      {
        heading: "What is CSS?",
        text: `CSS (Cascading Style Sheets) controls how HTML elements look on screen. It is responsible for colors, padding, typography, grids, layout structures, and fluid responsive behaviors.`
      },
      {
        heading: "Three Ways to Write CSS",
        text: `<ol>
          <li><strong>Inline CSS:</strong> Stored directly inside the HTML tag using the <code>style</code> attribute. Hard to maintain.</li>
          <li><strong>Internal CSS:</strong> Written inside a <code>&lt;style&gt;</code> tag in the HTML head. Good for single-page files.</li>
          <li><strong>External CSS:</strong> Written in a separate <code>.css</code> stylesheet file and loaded using <code>&lt;link rel="stylesheet" href="style.css"&gt;</code>. Best practice for codebase cleanliness.</li>
        </ol>`
      },
      {
        heading: "CSS Selector Hierarchy",
        text: `Selectors specify which HTML element receives styling:
        <ul>
          <li><strong>Element Selector:</strong> Targets tags, e.g. <code>p { color: white; }</code>.</li>
          <li><strong>Class Selector:</strong> Targets elements with class, e.g. <code>.title { font-size: 2rem; }</code> (prefixed with a dot).</li>
          <li><strong>ID Selector:</strong> Targets unique elements, e.g. <code>#root { display: flex; }</code> (prefixed with a hash). IDs must be unique!</li>
        </ul>`
      }
    ]
  },
  "css-boxmodel": {
    title: "The CSS Box Model",
    subtitle: "Sizing, Padding, Borders, and Margins",
    sections: [
      {
        heading: "Every Element is a Rectangular Box",
        text: `In CSS, all HTML elements are treated as nested boxes:
        <ul>
          <li><strong>Content:</strong> The text or media.</li>
          <li><strong>Padding:</strong> Clear area around content, inside the border.</li>
          <li><strong>Border:</strong> Line surrounding padding and content.</li>
          <li><strong>Margin:</strong> Outer clear area separating it from other elements.</li>
        </ul>`
      },
      {
        heading: "box-sizing: content-box vs border-box",
        text: `By default, browsers use <code>box-sizing: content-box</code>, which calculates total width as:
        <pre style="background: rgba(0,0,0,0.2); padding: 8px; border-radius: var(--border-radius-sm); font-family: var(--font-mono); font-size: 0.85rem; margin: 8px 0; color: var(--secondary);"><code>Total Width = width + padding + border</code></pre>
        If an element has width 100px, padding 20px, and border 5px, it will actually measure 150px wide!
        <br>To make layouts easy, we use <code>box-sizing: border-box</code>, where the border and padding are absorbed into the width, so a 100px wide element measures exactly 100px.`
      }
    ]
  },
  "css-flexbox": {
    title: "CSS Flexbox Layout",
    subtitle: "1-Dimensional Alignment Sandbox",
    sections: [
      {
        heading: "Flex Container & Axes",
        text: `Flexbox is a one-dimensional layout system that arranges elements in columns or rows:
        <ul>
          <li><strong>Main Axis:</strong> Primary direction along which flex items align (controlled by <code>flex-direction</code>: <code>row</code> or <code>column</code>).</li>
          <li><strong>Cross Axis:</strong> Perpendicular axis to the main axis.</li>
        </ul>`
      },
      {
        heading: "Core Alignment Properties",
        text: `<ul>
          <li><code>justify-content:</code> Aligns items along the **Main Axis** (options: <code>flex-start</code>, <code>center</code>, <code>flex-end</code>, <code>space-between</code>, <code>space-around</code>, <code>space-evenly</code>).</li>
          <li><code>align-items:</code> Aligns items along the **Cross Axis** (options: <code>flex-start</code>, <code>center</code>, <code>flex-end</code>, <code>stretch</code>).</li>
          <li><code>flex-wrap:</code> Allows items to wrap onto new rows (options: <code>nowrap</code>, <code>wrap</code>).</li>
        </ul>`
      }
    ]
  },
  "css-grid": {
    title: "CSS Grid Layout",
    subtitle: "2-Dimensional Layout System",
    sections: [
      {
        heading: "Why Grid?",
        text: `Flexbox is ideal for single-dimensional items (rows or columns). CSS Grid is a powerful two-dimensional layout system, allowing you to control both columns and rows simultaneously.`
      },
      {
        heading: "Declaring Columns & Rows",
        text: `We define a grid by setting <code>display: grid</code>, and defining track counts:
        <pre style="background: rgba(0,0,0,0.2); padding: 8px; border-radius: var(--border-radius-sm); font-family: var(--font-mono); font-size: 0.85rem; margin: 8px 0; color: var(--secondary);"><code>.container {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  grid-template-rows: 100px auto;
  gap: 16px;
}</code></pre>
        Here, <code>1fr</code> represents 1 fractional unit of the free space. <code>gap</code> defines grid channel spacing.`
      }
    ]
  },
  "css-animations": {
    title: "CSS Transitions & Animations",
    subtitle: "Smooth Visual Scaling & Keyframes",
    sections: [
      {
        heading: "CSS Transitions",
        text: `Transitions allow CSS properties to change smoothly over a set duration when an element state changes (e.g. on hover):
        <pre style="background: rgba(0,0,0,0.2); padding: 8px; border-radius: var(--border-radius-sm); font-family: var(--font-mono); font-size: 0.85rem; margin: 8px 0; color: var(--secondary);"><code>.btn {
  background-color: blue;
  transition: background-color 0.3s ease-in-out;
}
.btn:hover {
  background-color: purple;
}</code></pre>`
      },
      {
        heading: "CSS Animations & @keyframes",
        text: `Animations allow elements to change states continuously without relying on hover triggers.
        They require two steps:
        <ol>
          <li>Declare the animation steps using <code>@keyframes</code>:
            <pre style="background: rgba(0,0,0,0.2); padding: 8px; border-radius: var(--border-radius-sm); font-family: var(--font-mono); font-size: 0.85rem; margin: 8px 0; color: var(--secondary);"><code>@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}</code></pre>
          </li>
          <li>Bind the keyframes to an element:
            <pre style="background: rgba(0,0,0,0.2); padding: 8px; border-radius: var(--border-radius-sm); font-family: var(--font-mono); font-size: 0.85rem; margin: 8px 0; color: var(--secondary);"><code>.ball {
  animation: bounce 1s infinite ease;
}</code></pre>
          </li>
        </ol>`
      }
    ]
  }
};

export const quizData = {
  "lecture-1": [
    {
      question: "Why did Netscape decide to build JavaScript if they were already putting Java in the browser?",
      options: [
        "Java was owned by Microsoft, and they wanted an open-source version.",
        "Java was too heavy and couldn't easily access page elements; they needed a lightweight 'glue' language.",
        "JavaScript was faster than Java and could run heavy 3D games directly.",
        "Brendan Eich was ordered to replace Java entirely."
      ],
      correctIndex: 1,
      explanation: "Java ran in a sealed 'applet' box and couldn't easily touch HTML buttons or text. Netscape needed a lightweight 'glue language' for web designers to tie page components together."
    },
    {
      question: "Which of the following is a security reason why raw C++ is NOT allowed to run directly in the browser?",
      options: [
        "C++ does not support functions.",
        "C++ is an interpreted language and takes too long to start.",
        "C++ allows direct pointer memory access and system calls that could format the hard drive.",
        "C++ cannot run on Windows systems."
      ],
      correctIndex: 2,
      explanation: "C++ allows raw pointers and direct memory access, meaning a website could read any address on your RAM, access files, or execute program commands via system calls."
    }
  ],
  "lecture-2": [
    {
      question: "What error occurs if you attempt to access a 'let' or 'const' variable before it is declared in the code?",
      options: [
        "It returns undefined.",
        "It throws a ReferenceError because the variable is in the Temporal Dead Zone (TDZ).",
        "It throws a SyntaxError because let and const cannot be hoisted.",
        "It fails silently and does nothing."
      ],
      correctIndex: 1,
      explanation: "let and const are hoisted but not initialized. They are in the Temporal Dead Zone (TDZ) from the beginning of the block until the declaration line, throwing a ReferenceError if accessed."
    },
    {
      question: "If we assign an object to a new variable (e.g., let b = a), what is actually copied?",
      options: [
        "A deep copy of all values inside the object.",
        "The string representation of the object.",
        "The reference pointer (memory address) of the object.",
        "Nothing, it throws a TypeError."
      ],
      correctIndex: 2,
      explanation: "Objects are assigned and passed by reference. The variable does not store the object itself, but a pointer to its address in the Heap memory. Both variables will point to the same object."
    }
  ],
  "lecture-3": [
    {
      question: "Why does 0.1 + 0.2 === 0.3 evaluate to false in JavaScript?",
      options: [
        "JavaScript uses 32-bit integers for math operations.",
        "IEEE-754 float representation causes tiny rounding errors because 0.1 and 0.2 cannot be represented perfectly in binary.",
        "JavaScript does not support addition of decimal numbers.",
        "Strict equality (===) fails because the values have different data types."
      ],
      correctIndex: 1,
      explanation: "Fractions like 0.1 and 0.2 have infinite repeating binary representations. Storing them in 64-bit IEEE-754 format requires rounding, creating tiny errors that accumulate when added, resulting in 0.30000000000000004."
    },
    {
      question: "What is returned by the expression: '' || 'Guest' ?",
      options: [
        "\"\"",
        "\"Guest\"",
        "true",
        "undefined"
      ],
      correctIndex: 1,
      explanation: "The OR (||) operator short-circuits. It evaluates the left operand. Since an empty string '' is falsy, it moves to the right operand and returns 'Guest'."
    }
  ],
  "lecture-4": [
    {
      question: "Which loop is guaranteed to run its code block at least once, even if the condition is false?",
      options: [
        "for loop",
        "while loop",
        "do-while loop",
        "for-in loop"
      ],
      correctIndex: 2,
      explanation: "A do-while loop executes the code block first, and then checks the condition at the end. Thus, it always executes at least once."
    },
    {
      question: "Why does name[0] = 'A' fail to change the first letter of name = 'alex'?",
      options: [
        "Arrays in JavaScript are read-only.",
        "Strings in JavaScript are primitive and immutable; their characters cannot be modified in-place.",
        "You must use double quotes for strings to make them mutable.",
        "The index 0 is reserved for variables."
      ],
      correctIndex: 1,
      explanation: "Strings are primitive types, which are immutable. Any operations that appear to change a string return a new string. Modifying a character by index fails silently."
    }
  ],
  "html-intro": [
    {
      question: "Which of the following is the correct LIFO nesting order in HTML?",
      options: [
        "&lt;p&gt;&lt;em&gt;Hello World&lt;/p&gt;&lt;/em&gt;",
        "&lt;p&gt;&lt;em&gt;Hello World&lt;/em&gt;&lt;/p&gt;",
        "&lt;em&gt;&lt;p&gt;Hello World&lt;/em&gt;&lt;/p&gt;",
        "&lt;p&gt;Hello World&lt;em&gt;&lt;/p&gt;&lt;/em&gt;"
      ],
      correctIndex: 1,
      explanation: "Elements must be closed in the exact reverse order they were opened. Since &lt;em&gt; was opened last, it must be closed first."
    }
  ],
  "html-semantic": [
    {
      question: "Why should you use semantic tags like &lt;article&gt; or &lt;nav&gt; instead of standard &lt;div&gt; tags?",
      options: [
        "Semantic tags automatically apply colors to the text.",
        "Semantic tags are processed faster by the JavaScript engine.",
        "They provide structural meaning to search engine crawlers (SEO) and screen readers (Accessibility).",
        "Semantic tags make the web page load with less bandwidth."
      ],
      correctIndex: 2,
      explanation: "Semantic tags describe their contents clearly, helping assistive technologies (for accessibility) and search bots (for SEO) comprehend the layout."
    }
  ],
  "html-tables": [
    {
      question: "Which HTML tag is used to define a row inside a table element?",
      options: [
        "&lt;td&gt;",
        "&lt;th&gt;",
        "&lt;tr&gt;",
        "&lt;row&gt;"
      ],
      correctIndex: 2,
      explanation: "&lt;tr&gt; stands for Table Row. Cells (&lt;td&gt; and &lt;th&gt;) reside inside it."
    }
  ],
  "html-forms": [
    {
      question: "Which attribute is vital on an &lt;img&gt; tag to explain the picture contents for screen readers?",
      options: [
        "src",
        "alt",
        "href",
        "controls"
      ],
      correctIndex: 1,
      explanation: "The alt (alternative text) attribute holds text describing the image. If the image fails to load or if a screen reader is active, this text is read."
    }
  ],
  "css-basics": [
    {
      question: "Which selector format targets elements with a specific class in CSS?",
      options: [
        "#classname",
        ".classname",
        "classname",
        "*classname"
      ],
      correctIndex: 1,
      explanation: "Class selectors are prefixed with a dot (.) in CSS, e.g. .classname. ID selectors use hashes (#)."
    }
  ],
  "css-boxmodel": [
    {
      question: "If an element has width 100px, padding 15px, and border 5px, what is its actual layout width in standard content-box sizing?",
      options: [
        "100px",
        "120px",
        "140px",
        "115px"
      ],
      correctIndex: 2,
      explanation: "In content-box: Total Width = width + 2*(padding) + 2*(border) = 100 + 2*15 + 2*5 = 140px. Using border-box resolves this confusion."
    }
  ],
  "css-flexbox": [
    {
      question: "Which property controls how flex items are aligned along the MAIN axis?",
      options: [
        "align-items",
        "justify-content",
        "flex-direction",
        "flex-wrap"
      ],
      correctIndex: 1,
      explanation: "justify-content aligns items along the main axis. align-items is used for alignment on the cross axis."
    }
  ],
  "css-grid": [
    {
      question: "What does the 'fr' unit stand for in a CSS Grid track definition?",
      options: [
        "Frame Rate",
        "Fractional Unit (of free space)",
        "Fixed Rows",
        "Free Representation"
      ],
      correctIndex: 1,
      explanation: "The fr unit represents a fraction of the available free space inside the grid container."
    }
  ],
  "css-animations": [
    {
      question: "Which keyword is used to declare multi-step animations in CSS?",
      options: [
        "transition",
        "keyframes (prefixed with @)",
        "transform",
        "animate"
      ],
      correctIndex: 1,
      explanation: "The @keyframes rule is used to define the animation sequence steps (e.g. from 0% to 100%)."
    }
  ]
};
