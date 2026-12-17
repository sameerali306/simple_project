// ========================================
// PART 1: KNOWLEDGE BASE
// ========================================

// Each career contains its required interests,
// required skills, and a short explanation.

const careers = [
  {
    name: "Web Developer",
    interests: ["programming"],
    skills: ["coding", "problem"],
    reason:
      "You are interested in programming and have skills useful for building websites.",
  },

  {
    name: "Data Analyst",
    interests: ["data"],
    skills: ["math", "problem"],
    reason:
      "You are interested in data and have skills useful for analyzing information.",
  },

  {
    name: "Graphic Designer",
    interests: ["design"],
    skills: ["creativity"],
    reason: "Your creative interests and skills match visual design work.",
  },

  {
    name: "Network Administrator",
    interests: ["networking"],
    skills: ["technical", "problem"],
    reason: "Your networking interest and technical skills match this career.",
  },

  {
    name: "AI/ML Engineer",
    interests: ["ai", "programming"],
    skills: ["coding", "math", "problem"],
    reason: "Your interest in AI and programming skills match this field.",
  },
];

// ========================================
// PART 2: GET STUDENT ANSWERS
// ========================================

const form = document.getElementById("careerForm");

form.addEventListener("submit", function (event) {
  // Prevent the page from refreshing
  event.preventDefault();

  // Get student's name
  const studentName = document.getElementById("studentName").value.trim();

  // Get selected interests
  const interests = Array.from(
    document.querySelectorAll('input[name="interest"]:checked'),
  ).map((input) => input.value);

  // Get selected skills
  const skills = Array.from(
    document.querySelectorAll('input[name="skill"]:checked'),
  ).map((input) => input.value);

  // ========================================
  // PART 3: INPUT VALIDATION
  // ========================================

  const results = document.getElementById("results");

  if (interests.length === 0 || skills.length === 0) {
    results.innerHTML = `
            <div class="result-card">
                <h3>Incomplete Information</h3>
                <p>Please select at least one interest
                and one skill.</p>
            </div>
        `;

    return;
  }

  // ========================================
  // PART 4: INFERENCE ENGINE
  // ========================================

  const recommendations = careers.map((career) => {
    let score = 0;
    let matchedItems = [];

    // Check career interests
    career.interests.forEach((item) => {
      if (interests.includes(item)) {
        score += 2;

        matchedItems.push("Matching interest: " + item);
      }
    });

    // Check career skills
    career.skills.forEach((item) => {
      if (skills.includes(item)) {
        score += 1;

        matchedItems.push("Matching skill: " + item);
      }
    });

    // Calculate maximum possible score
    const maximumScore = career.interests.length * 2 + career.skills.length;

    // Convert score into percentage
    const percentage = Math.round((score / maximumScore) * 100);

    // Return career with its calculated result
    return {
      ...career,
      score: score,
      percentage: percentage,
      matchedItems: matchedItems,
    };
  });

  // ========================================
  // PART 5: RANK CAREER RECOMMENDATIONS
  // ========================================

  recommendations.sort(function (a, b) {
    return b.score - a.score;
  });

  // Select top three matching careers
  const bestMatches = recommendations
    .filter((career) => career.score > 0)
    .slice(0, 3);

  // ========================================
  // PART 6: DISPLAY RESULTS
  // ========================================

  if (bestMatches.length === 0) {
    results.innerHTML = `
            <div class="result-card">
                <h3>No Matching Career Found</h3>
                <p>Try selecting different interests
                and skills.</p>
            </div>
        `;

    return;
  }

  // Show recommendations
  results.innerHTML = `
        <h2>Career Recommendations for
        ${escapeHTML(studentName)}</h2>

        <p>Based on your selected interests and skills,
        our expert system recommends:</p>

        ${bestMatches
          .map(
            (career, index) => `

            <div class="result-card">

                <h3>
                    ${index + 1}. ${career.name}
                </h3>

                <p class="score">
                    Match Score: ${career.percentage}%
                </p>

                <p>${career.reason}</p>

                <p><strong>Matched criteria:</strong></p>

                <ul>
                    ${career.matchedItems
                      .map(
                        (item) => `
                        <li>${escapeHTML(item)}</li>
                    `,
                      )
                      .join("")}
                </ul>

            </div>

        `,
          )
          .join("")}

        <p>
            <small>
                These recommendations are guidance based on
                your selected answers, not a guaranteed
                career outcome.
            </small>
        </p>
    `;
});

// ========================================
// PART 7: SAFE TEXT DISPLAY
// ========================================

function escapeHTML(value) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

// ========================================
// PART 8: CLEAR OLD RESULTS ON RESET
// ========================================

form.addEventListener("reset", function () {
  document.getElementById("results").innerHTML = "";
});
