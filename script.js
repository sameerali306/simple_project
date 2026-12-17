/* =========================================
   CAREERPATH AI
   Rule-Based Expert System
========================================= */

/* 1. KNOWLEDGE BASE
   Predefined career information and rules.
*/

const careers = [
  {
    name: "Web Developer",
    icon: "💻",
    interests: ["programming"],
    skills: ["coding", "problem"],
    description: "Build and maintain websites and web applications.",
    reason:
      "Your interest in programming and coding skills match web development.",
  },

  {
    name: "Data Analyst",
    icon: "📊",
    interests: ["data"],
    skills: ["math", "problem"],
    description: "Analyze data to discover useful information and insights.",
    reason: "Your interest in data and analytical skills match data analysis.",
  },

  {
    name: "Graphic Designer",
    icon: "🎨",
    interests: ["design"],
    skills: ["creativity"],
    description: "Create visual content, graphics, and creative designs.",
    reason: "Your design interest and creativity match graphic designing.",
  },

  {
    name: "Network Administrator",
    icon: "🌐",
    interests: ["networking"],
    skills: ["technical", "problem"],
    description: "Manage, maintain, and secure computer networks.",
    reason: "Your networking interest and technical skills match this career.",
  },

  {
    name: "AI/ML Engineer",
    icon: "🤖",
    interests: ["ai", "programming"],
    skills: ["coding", "math", "problem"],
    description:
      "Develop intelligent systems and machine learning applications.",
    reason: "Your AI and programming interests match artificial intelligence.",
  },
];

/* 2. GET HTML ELEMENTS */

const careerForm = document.getElementById("careerForm");
const resultsSection = document.getElementById("results");
const errorMessage = document.getElementById("errorMessage");

/* 3. INFERENCE ENGINE
   Compares user selections with the knowledge base.
*/

function calculateCareerMatches(selectedInterests, selectedSkills) {
  const results = careers.map((career) => {
    let score = 0;
    let matchedItems = [];

    // Interest matching: 2 points each

    career.interests.forEach((interest) => {
      if (selectedInterests.includes(interest)) {
        score += 2;

        matchedItems.push(formatLabel(interest) + " (Interest)");
      }
    });

    // Skill matching: 1 point each

    career.skills.forEach((skill) => {
      if (selectedSkills.includes(skill)) {
        score += 1;

        matchedItems.push(formatLabel(skill) + " (Skill)");
      }
    });

    // Calculate maximum possible score

    const maximumScore = career.interests.length * 2 + career.skills.length;

    // Calculate match percentage

    const percentage = Math.round((score / maximumScore) * 100);

    return {
      ...career,
      score,
      percentage,
      matchedItems,
    };
  });

  // Rank careers from highest to lowest score

  return results
    .filter((career) => career.score > 0)
    .sort((a, b) => {
      return b.score - a.score || b.percentage - a.percentage;
    })
    .slice(0, 3);
}

/* 4. FORMAT LABELS */

function formatLabel(value) {
  const labels = {
    programming: "Programming",
    data: "Data",
    design: "Design",
    networking: "Networking",
    ai: "Artificial Intelligence",
    coding: "Coding",
    math: "Mathematics",
    creativity: "Creativity",
    problem: "Problem Solving",
    technical: "Technical Skills",
  };

  return labels[value] || value;
}

/* 5. DISPLAY RESULTS */

function displayResults(name, recommendations) {
  if (recommendations.length === 0) {
    resultsSection.innerHTML = `
            <div class="empty-result">
                <strong>No matching career found.</strong>
                Try selecting different interests and skills
                to explore more career options.
            </div>
        `;

    return;
  }

  let resultHTML = `
        <div class="results-heading">
            <h2>Your Career Recommendations ✨</h2>
            <p>
                Hello ${escapeHTML(name)}! Based on your profile,
                here are your top matching career paths.
            </p>
        </div>

        <div class="result-list">
    `;

  recommendations.forEach((career, index) => {
    const matchedHTML = career.matchedItems
      .map((item) => {
        return `
                    <span class="match-item">
                        ${escapeHTML(item)}
                    </span>
                `;
      })
      .join("");

    resultHTML += `
            <article class="result-card">

                <div class="result-top">

                    <div class="career-icon">
                        ${career.icon}
                    </div>

                    <span class="match-label">
                        ${career.percentage}% Match
                    </span>

                </div>

                <h3>
                    ${index + 1}. ${escapeHTML(career.name)}
                </h3>

                <p>
                    ${escapeHTML(career.description)}
                </p>

                <div class="progress-track">
                    <div
                        class="progress-fill"
                        style="width: ${career.percentage}%"
                    ></div>
                </div>

                <h4>Why this career?</h4>

                <p>
                    ${escapeHTML(career.reason)}
                </p>

                <h4>Matched Criteria</h4>

                <div class="match-list">
                    ${matchedHTML}
                </div>

            </article>
        `;
  });

  resultHTML += `
        </div>

        <p class="results-note">
            Note: Match percentages show how closely your
            selections match the system's predefined rules.
            They do not guarantee career success.
        </p>
    `;

  resultsSection.innerHTML = resultHTML;

  resultsSection.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

/* 6. BASIC HTML ESCAPING
   Protects user-provided text before displaying it.
*/

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

/* 7. FORM SUBMISSION */

careerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  errorMessage.textContent = "";

  // Get student name

  const studentName = document.getElementById("studentName").value.trim();

  // Get selected interests

  const selectedInterests = Array.from(
    document.querySelectorAll('input[name="interest"]:checked'),
  ).map((input) => input.value);

  // Get selected skills

  const selectedSkills = Array.from(
    document.querySelectorAll('input[name="skill"]:checked'),
  ).map((input) => input.value);

  // Validate user input

  if (!studentName) {
    errorMessage.textContent = "Please enter your name.";

    return;
  }

  if (selectedInterests.length === 0) {
    errorMessage.textContent = "Please select at least one interest.";

    return;
  }

  if (selectedSkills.length === 0) {
    errorMessage.textContent = "Please select at least one skill.";

    return;
  }

  // Run Expert System

  const recommendations = calculateCareerMatches(
    selectedInterests,
    selectedSkills,
  );

  // Display recommendations

  displayResults(studentName, recommendations);
});

/* 8. RESET FORM */

careerForm.addEventListener("reset", function () {
  errorMessage.textContent = "";
  resultsSection.innerHTML = "";
});
