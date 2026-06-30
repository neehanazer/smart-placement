// smart_clg/data.js

const INITIAL_JOBS = [
  {
    id: 1,
    company: "Google",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuCYx90i2ZDttVngizwgPjmTja-zqTyi2iW5qnvdGds_d0vnJ0jgCsyZ6_51qNGOPtvwUF51-_fouXqGg_hdUi3zqLwu2E00l7eGYqz6l1szrsZHBlIBV27p1tDZnR1Ugnj9HemYC-SsnaBTv4dQz7TfK6fFBEkjYx69lf1rjmOCr-b4Ci2ObwaglcgyFvTy34DlKmO4cHzMxgaOwlyEV424vM_EF8L6PC330VTtrEjoO6sX_7p8h3ROFpM0AoIk2yNOArv8GCNtVAY",
    title: "Software Engineer (L3)",
    salary: "45.0 LPA",
    salaryNumeric: 45,
    location: "Bangalore / Hyderabad",
    locationsArray: ["Bangalore", "Hyderabad"],
    requirements: "CGPA > 8.5, No Backlogs",
    cgpaCutoff: 8.5,
    branches: ["CSE", "IT", "ECE"],
    type: "Full-Time",
    appliedCount: 1240,
    deadline: "3 days left",
    tag: "Hiring Now",
    tagType: "hiring",
    description: "Join Google's engineering team to build the next generation of products and services. You will work on massive-scale distributed systems, machine learning pipelines, or user interfaces.",
    responsibilities: [
      "Write clean, maintainable, and efficient code in C++, Java, Python, or Go.",
      "Design and implement scalable APIs and backend services.",
      "Collaborate with product managers and other engineers to deliver key user features.",
      "Optimize applications for maximum speed and scalability."
    ]
  },
  {
    id: 2,
    company: "Microsoft",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuDxwm9ot13rK4gxrcr3gg0PzH3wrd1iYikcN524skgQq8wufhtcfFF_vmkGs5xN_KfRl0B1av8CDOo60TnSxquzZoHI0qZnXr0IBMQRNbt8AguhNUn7BAwiA5gZVF5NIhUW-UYygFslmh-jvgtasT_e-DzHeyIMx6Yj1mfsfpfGz3sgIXXFgDZtDVTGJVkAB13AokEtidRjeFWs4NEhhuLO3l8AGiG44zcLU1gV_u5BifrfOXdOGsgGFtx2Ief383-e9mJkd2Xso3g",
    title: "Full Stack Developer",
    salary: "32.5 LPA",
    salaryNumeric: 32.5,
    location: "Redmond / Remote",
    locationsArray: ["Remote", "Bangalore"],
    requirements: "CGPA > 8.0, CSE/IT",
    cgpaCutoff: 8.0,
    branches: ["CSE", "IT"],
    type: "Full-Time",
    appliedCount: 890,
    deadline: "2 days left",
    tag: "Ending Soon",
    tagType: "ending",
    description: "We are looking for a Full Stack Developer to build elegant web interfaces and robust backend architectures. You will contribute to products like Microsoft Teams, Azure Management Portal, or Office 365.",
    responsibilities: [
      "Develop responsive and accessible web UIs using React, TypeScript, and CSS/HTML5.",
      "Implement robust server-side logic and database schemas in Node.js, C#, or Java.",
      "Write unit tests and end-to-end integration tests to ensure software reliability.",
      "Participate in code reviews and agile sprint planning."
    ]
  },
  {
    id: 3,
    company: "Amazon",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuDhP24VUJVfSK4IWzSzdmeLpMQozP3nwxD-XE8QHxeramAZGq7FOTwWSLQwDQxlLEafjcUkdc91WNarv3gpSr0fflZGMHooi8oi36wCZp71XzURlgxVezhzKKzmA7UxwD9mYxoRRCp5L22xoIHB_cE7j_-9_GApyIfQums1ApENuuwrOcyrEGdzAcCC6RlSZJsj5O6gtDUrvh8zxyTWvLWNXK7XmbeLdvy5oTCOPujuRcwQl5Bwe_MahLu4opduv_pU9MiP9Dki7BE",
    title: "Cloud Support Engineer",
    salary: "28.0 LPA",
    salaryNumeric: 28,
    location: "Gurugram / Pune",
    locationsArray: ["Gurugram", "Pune"],
    requirements: "CGPA > 7.5, All Branches",
    cgpaCutoff: 7.5,
    branches: ["CSE", "IT", "ECE", "EEE", "Mech", "Civil"],
    type: "Full-Time",
    appliedCount: 1450,
    deadline: "5 days left",
    tag: "Active",
    tagType: "normal",
    description: "Cloud Support Engineers work closely with AWS customers to help troubleshoot issues, architect highly-available systems, and build automation scripting.",
    responsibilities: [
      "Analyze client architecture and troubleshoot complex cloud networking, database, or system operations issues.",
      "Write automation tools and monitoring scripts using Python, Bash, or PowerShell.",
      "Deliver high-quality technical assistance to cloud customers.",
      "Contribute to internal knowledge bases and product feedback loops."
    ]
  },
  {
    id: 4,
    company: "Meta",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuCKiK6W5KHqSid2ulU8vK8f6p7xRdLKRRFdKEBCk28ujDS58RcrCldguhfPlm1q4Bacl5Oqu1dDbfN-Grw9xgCYLLiKBHwzzvR3C2FQ4DjBQc2C7SIAOnmrtfCQD67Q_bcKp4QcxGvvOWHP00nqeE8xzOrnsi_jkAGx0AgiSFCz2BoUbMzfQ6OqBazXGtb4nUkIAIGyJ09oXZ-UtKCyF3JHImUnoTmn27LKjreJwUWUo8CnrlbZXrR6iyMCRZBIIfOJcYLaW05-ezU",
    title: "Data Scientist Intern",
    salary: "52.0 LPA (Equiv)",
    salaryNumeric: 52,
    location: "Menlo Park / Remote",
    locationsArray: ["Remote", "Bangalore"],
    requirements: "MS/M.Tech preferred, CGPA > 8.5",
    cgpaCutoff: 8.5,
    branches: ["CSE", "IT", "ECE"],
    type: "Internship",
    appliedCount: 520,
    deadline: "7 days left",
    tag: "Elite Tier",
    tagType: "elite",
    description: "Meta Data Scientists drive insights that shape product strategy and development. You will perform deep-dive analysis on billions of user interactions and design quantitative experiments.",
    responsibilities: [
      "Perform exploratory data analysis and build statistical models using Python, R, and SQL.",
      "Design A/B testing frameworks and define metrics to measure product success.",
      "Communicate data-driven recommendations to cross-functional engineering teams.",
      "Build interactive dashboard tools using Tableau, Presto, or internal frameworks."
    ]
  },
  {
    id: 5,
    company: "Apple",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuBjqP57_2AcRCOifPP_9GBfmXcpJQ1hxTy7g7oaJ5lhWTEmZPixcKMC3yqQWnuxx2F7us9Utct0NDbaPTLncDG7uDxn6v6I0HI1RsLunkNDzlRJrmuyBAqlwWYlaAlk-8J800rdAEWHaRygCMQuntAqVi3LHrqOFC9rMVFEQdpfglGgnxj4PyaIq6cjSV822HPqeVwDlw8YxKNdFzKXWYxQmmCFPZUJpn6zYQDI7Ty9d5i2sbCguDqh55QSOxOg7h9hVI4iXmue_9s",
    title: "Embedded Systems Eng.",
    salary: "40.0 LPA",
    salaryNumeric: 40,
    location: "Hyderabad SEZ",
    locationsArray: ["Hyderabad"],
    requirements: "CGPA > 9.0, ECE/CS",
    cgpaCutoff: 9.0,
    branches: ["ECE", "CSE"],
    type: "Full-Time",
    appliedCount: 310,
    deadline: "Invite-only",
    tag: "Invite-only",
    tagType: "elite",
    description: "Work on the cutting edge of device technology. You will write firmware and low-level drivers that power millions of iPhones, Apple Watches, and MacBooks worldwide.",
    responsibilities: [
      "Develop low-level software in C, Assembly, and C++ for embedded microcontrollers.",
      "Analyze and debug firmware issues using logic analyzers, oscilloscopes, and JTAG debuggers.",
      "Optimize firmware for ultra-low power consumption and high processing efficiency.",
      "Collaborate with hardware designers to validate new silicon chips."
    ]
  },
  {
    id: 6,
    company: "Adobe",
    logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuAItk6_1MkMi6tMMA5h7pFHE35q5czEQw5Kr8uR25CVm58k8ryiqjtn8Na_tzdsfR6KGeU__MxNL05f_Z4GNXAegMZfZIM-eT9YOT87RoK8W0iJVTA_vIZ1p52oBU_BHJnposXOPkR6_OR6UzekmgjC59aiuMFiNU8G0Y8y6WuZDZzE3JYkOYuDPLpe8StUwooOMlZs0zTimmpWr-8wMvKvuexqM19pqcyUEqi32K9-scDLnfXQmrUvWhzHhqEuiFFrN7LsOf_ASzw",
    title: "Product Designer",
    salary: "35.0 LPA",
    salaryNumeric: 35,
    location: "Noida / Bangalore",
    locationsArray: ["Noida", "Bangalore"],
    requirements: "Portfolio Required, CGPA > 7.0",
    cgpaCutoff: 7.0,
    branches: ["CSE", "IT", "ECE", "EEE", "Mech", "Civil"],
    type: "Full-Time",
    appliedCount: 450,
    deadline: "9 days left",
    tag: "Creative",
    tagType: "normal",
    description: "Design the future of creative tools. You will shape the UI and UX of products like Figma, Creative Cloud, and Adobe Express, making design accessible to everyone.",
    responsibilities: [
      "Create wireframes, user flows, and high-fidelity mockups using modern design tools.",
      "Conduct user research, usability testing, and translate findings into design refinements.",
      "Maintain and expand Adobe's Spectrum design system guidelines.",
      "Collaborate with frontend developers to ensure pixel-perfect CSS implementation."
    ]
  },
  {
    id: 7,
    company: "Netflix",
    logo: "https://upload.wikimedia.org/wikipedia/commons/f/ff/Netflix-new-icon.png",
    title: "Senior UI Engineer",
    salary: "60.0 LPA",
    salaryNumeric: 60,
    location: "Bangalore / Remote",
    locationsArray: ["Bangalore", "Remote"],
    requirements: "CGPA > 8.0, Extensive JS Skills",
    cgpaCutoff: 8.0,
    branches: ["CSE", "IT"],
    type: "Full-Time",
    appliedCount: 610,
    deadline: "4 days left",
    tag: "FAANG Premium",
    tagType: "elite",
    description: "Build the next-generation streaming experiences. You will design, build, and optimize core UI frameworks that power Netflix on TV, web, and mobile devices.",
    responsibilities: [
      "Write highly optimized rendering logic in React and Vanilla JS.",
      "Build high-performance animations and custom layout structures.",
      "Run extensive profiling tests to optimize memory footprints and page load latency."
    ]
  },
  {
    id: 8,
    company: "Stripe",
    logo: "https://images.ctfassets.net/fzn2n1vfec12/1899131649/bc60d62153cb42da700e1236fd28d11c/stripe-logo-blue.png",
    title: "Backend Engineer (Payments)",
    salary: "38.0 LPA",
    salaryNumeric: 38,
    location: "Bangalore / Remote",
    locationsArray: ["Bangalore", "Remote"],
    requirements: "CGPA > 8.2, API Design Focus",
    cgpaCutoff: 8.2,
    branches: ["CSE", "IT", "ECE"],
    type: "Full-Time",
    appliedCount: 280,
    deadline: "6 days left",
    tag: "High Growth",
    tagType: "normal",
    description: "Help build the financial infrastructure of the internet. Develop API services, fraud detection algorithms, and ledger systems handling billions of transactions.",
    responsibilities: [
      "Design robust, public-facing REST and gRPC API endpoints.",
      "Write secure database migrations and distributed transactions handling.",
      "Collaborate with global security and compliance engineering teams."
    ]
  },
  {
    id: 9,
    company: "NVIDIA",
    logo: "https://w7.pngwing.com/pngs/389/22/png-transparent-nvidia-logo-green-nvidia-logo-brands-and-logos-3d-icon.png",
    title: "AI Infrastructure Intern",
    salary: "42.0 LPA (Equiv)",
    salaryNumeric: 42,
    location: "Bangalore / Pune",
    locationsArray: ["Bangalore", "Pune"],
    requirements: "CGPA > 8.8, PyTorch/CUDA",
    cgpaCutoff: 8.8,
    branches: ["CSE", "ECE"],
    type: "Internship",
    appliedCount: 430,
    deadline: "12 days left",
    tag: "GPU Innovation",
    tagType: "hiring",
    description: "Optimize high-performance deep learning computing frameworks. Build solutions running on top of Kubernetes and TensorRT to accelerate machine learning workloads.",
    responsibilities: [
      "Profile and optimize model training times using CUDA kernels and PyTorch.",
      "Maintain Kubernetes clusters running multi-node, multi-GPU operations.",
      "Build CI/CD pipelines to validate numerical accuracy of quantized networks."
    ]
  }
];

const MOCK_INTERVIEWS = {
  software_engineer: [
    {
      id: "se-1",
      question: "Can you explain the differences between REST APIs and GraphQL, and in what scenarios you would choose one over the other?",
      keyPoints: ["GraphQL requests only needed fields", "REST has multiple endpoints", "GraphQL query complexity", "Caching mechanisms differences"]
    },
    {
      id: "se-2",
      question: "How does JavaScript handle asynchronous code execution under the hood? Explain the Event Loop, Call Stack, and Task Queues.",
      keyPoints: ["Call Stack handles synchronous actions", "Web APIs handle timers/network", "Microtasks (Promises) vs Macrotasks (setTimeout)", "Event Loop moves tasks to Call Stack when empty"]
    },
    {
      id: "se-3",
      question: "Explain what index scanning is in a database, and how a B-Tree index optimizes search, insertion, and deletion queries.",
      keyPoints: ["B-Tree logarithmic search complexity O(log N)", "Index scan avoids full table scan", "Index overhead on write operations", "Node splitting and rebalancing on insert"]
    }
  ],
  full_stack: [
    {
      id: "fs-1",
      question: "What is CORS (Cross-Origin Resource Sharing)? How does the browser enforce it, and how can a developer configure it on the backend?",
      keyPoints: ["Browser security policy", "Preflight OPTIONS request", "Access-Control-Allow-Origin header", "Handling cookies and credentials credentials"]
    },
    {
      id: "fs-2",
      question: "Explain the virtual DOM reconciliation process in React, including key-based rendering optimization.",
      keyPoints: ["Diffing algorithm O(N) complexity with assumptions", "Reconciliation renders changes only", "Keys help track list item identity", "Virtual vs Actual DOM synchronization"]
    }
  ],
  product_designer: [
    {
      id: "pd-1",
      question: "What is your approach to conducting user research when designing a new feature for an existing mobile application under a tight deadline?",
      keyPoints: ["Identify target user personas", "Use quick surveys or guerrilla testing", "Define core success metrics", "Iterate designs based on analytical data"]
    },
    {
      id: "pd-2",
      question: "Explain the concept of 'Accessibility (a11y)' in design. What key components must you keep in mind to meet WCAG AA standards?",
      keyPoints: ["Color contrast ratios (at least 4.5:1)", "Screen reader compatibility (alt tags)", "Keyboard nav support", "Clear focus states and hierarchy"]
    }
  ]
};

const DSA_QUESTIONS = [
  {
    id: "dsa-1",
    title: "Two Sum",
    difficulty: "Easy",
    description: `Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

You can return the answer in any order.

### Example 1:
**Input:** \`nums = [2,7,11,15]\`, \`target = 9\`  
**Output:** \`[0,1]\`  
**Explanation:** Because \`nums[0] + nums[1] == 9\`, we return \`[0, 1]\`.

### Example 2:
**Input:** \`nums = [3,2,4]\`, \`target = 6\`  
**Output:** \`[1,2]\``,
    starterCode: `function twoSum(nums, target) {
    // Write your code here
    
    return [];
}`,
    testCases: [
      { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { input: [[3, 2, 4], 6], expected: [1, 2] },
      { input: [[3, 3], 6], expected: [0, 1] }
    ],
    validator: function(userCodeStr, testCases) {
      try {
        // Create function from user string
        const wrapper = new Function(`
          ${userCodeStr}
          return twoSum;
        `);
        const userFn = wrapper();
        
        let passed = true;
        let logs = [];
        
        testCases.forEach((tc, idx) => {
          // Deep clone inputs to prevent user mutations affecting testing
          const inputClone = JSON.parse(JSON.stringify(tc.input));
          const result = userFn(inputClone[0], inputClone[1]);
          
          // Sort both array outputs to check equivalence regardless of order
          const isCorrect = Array.isArray(result) && 
                            result.length === 2 && 
                            [...result].sort().toString() === [...tc.expected].sort().toString();
          
          logs.push({
            testCaseIndex: idx + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: JSON.stringify(result),
            status: isCorrect ? "Passed" : "Failed"
          });
          
          if (!isCorrect) passed = false;
        });
        
        return { passed, logs };
      } catch (err) {
        return { passed: false, error: err.toString(), logs: [] };
      }
    }
  },
  {
    id: "dsa-2",
    title: "Reverse String",
    difficulty: "Easy",
    description: `Write a function that reverses a string. The input string is given as an array of characters \`s\`.

You must do this by modifying the input array **in-place** with \`O(1)\` extra memory.

### Example 1:
**Input:** \`s = ["h","e","l","l","o"]\`  
**Output:** \`["o","l","l","e","h"]\`

### Example 2:
**Input:** \`s = ["H","a","n","n","a","h"]\`  
**Output:** \`["h","a","n","n","a","H"]\``,
    starterCode: `function reverseString(s) {
    // Modify array s in-place
    
}`,
    testCases: [
      { input: [["h","e","l","l","o"]], expected: ["o","l","l","e","h"] },
      { input: [["H","a","n","n","a","h"]], expected: ["h","a","n","n","a","H"] }
    ],
    validator: function(userCodeStr, testCases) {
      try {
        const wrapper = new Function(`
          ${userCodeStr}
          return reverseString;
        `);
        const userFn = wrapper();
        
        let passed = true;
        let logs = [];
        
        testCases.forEach((tc, idx) => {
          const inputClone = JSON.parse(JSON.stringify(tc.input));
          userFn(inputClone[0]);
          const result = inputClone[0]; // In-place modification check
          
          const isCorrect = JSON.stringify(result) === JSON.stringify(tc.expected);
          
          logs.push({
            testCaseIndex: idx + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: JSON.stringify(result),
            status: isCorrect ? "Passed" : "Failed"
          });
          
          if (!isCorrect) passed = false;
        });
        
        return { passed, logs };
      } catch (err) {
        return { passed: false, error: err.toString(), logs: [] };
      }
    }
  },
  {
    id: "dsa-3",
    title: "Valid Parentheses",
    difficulty: "Medium",
    description: `Given a string \`s\` containing just the characters \`'\('\`, \`'\)'\`, \`'{'\`, \`'}'\`, \`'\['\` and \`'\]'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

### Example 1:
**Input:** \`s = "()"\`  
**Output:** \`true\`

### Example 2:
**Input:** \`s = "()[]{}"\`  
**Output:** \`true\`

### Example 3:
**Input:** \`s = "(]"\`  
**Output:** \`false\``,
    starterCode: `function isValid(s) {
    // Write your code here
    
    return false;
}`,
    testCases: [
      { input: ["()"], expected: true },
      { input: ["()[]{}"], expected: true },
      { input: ["(]"], expected: false },
      { input: ["([)]"], expected: false },
      { input: ["{[]}"], expected: true }
    ],
    validator: function(userCodeStr, testCases) {
      try {
        const wrapper = new Function(`
          ${userCodeStr}
          return isValid;
        `);
        const userFn = wrapper();
        
        let passed = true;
        let logs = [];
        
        testCases.forEach((tc, idx) => {
          const result = userFn(tc.input[0]);
          const isCorrect = result === tc.expected;
          
          logs.push({
            testCaseIndex: idx + 1,
            input: JSON.stringify(tc.input),
            expected: JSON.stringify(tc.expected),
            actual: JSON.stringify(result),
            status: isCorrect ? "Passed" : "Failed"
          });
          
          if (!isCorrect) passed = false;
        });
        
        return { passed, logs };
      } catch (err) {
        return { passed: false, error: err.toString(), logs: [] };
      }
    }
  }
];

const DEFAULT_PROFILE = {
  name: "Alex Rivera",
  email: "alex.rivera@university.edu",
  branch: "CSE",
  batch: "2024",
  cgpa: 8.8,
  skills: ["React", "Node.js", "Python", "SQL", "Tailwind CSS"],
  avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDR1zNjzfajJgfbhyiV-NV496DXFWAI8zDkbc0_lNYtVMz1oESIYU8FK7fsJxvtgh-71T-wl6dhgneEqewb3x476UM3Wbk2vkCkWL_Tvua7ynYF3ElnNfUlIO8j40pn0Xa2WYkbs7ll2WanNwWer1pcwtgGsQRWtDdeZtPGfwldJToiggFY13T4zD1VgQusgCHCQ3SkOZ6qVNjDLa4RMm3zvwHpcCtBl4eUozL3EnDfpk6V0jLeC3XluV_3WM5-BkQsP4tz5Lifq1Q",
  resumeName: "Alex_Rivera_Resume.pdf"
};

// Exporting mock data
window.SmartData = {
  INITIAL_JOBS,
  MOCK_INTERVIEWS,
  DSA_QUESTIONS,
  DEFAULT_PROFILE
};
