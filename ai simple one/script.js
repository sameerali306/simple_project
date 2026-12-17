const careers = [
  {
    name: "Web Developer",
    interests: ["programming"],
    skills: ["coding", "problem"],
    reason: "You selected programming and skills useful for building websites.",
  },
  {
    name: "Data Analyst",
    interests: ["data"],
    skills: ["math", "problem"],
    reason: "Your interest in data and analytical skills match this career.",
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

document
  .getElementById("careerForm")
  .addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();

    const interests = [
      ...document.querySelectorAll('input[name="interest"]:checked'),
    ].map((input) => input.value);

    const skills = [
      ...document.querySelectorAll('input[name="skill"]:checked'),
    ].map((input) => input.value);

    if (interests.length === 0 || skills.length === 0) {
      document.getElementById("results").innerHTML =
        "<p>Please select at least one interest and one skill.</p>";
      return;
    }

    const recommendations = careers.map((career) => {
      let score = 0;

      career.interests.forEach((item) => {
        if (interests.includes(item)) score += 2;
      });

      career.skills.forEach((item) => {
        if (skills.includes(item)) score += 1;
      });

      const maximum = career.interests.length * 2 + career.skills.length;

      const percentage = Math.round((score / maximum) * 100);

      return { ...career, score, percentage };
    });

    recommendations.sort((a, b) => b.score - a.score);

    const bestMatches = recommendations
      .filter((career) => career.score > 0)
      .slice(0, 3);

    const results = document.getElementById("results");

    if (bestMatches.length === 0) {
      results.innerHTML = "<h3>No matching career found.</h3>";
      return;
    }

    results.innerHTML = `
      <h2>Recommendations for ${escapeHTML(name)}</h2>
      ${bestMatches
        .map(
          (career) => `
        <div class="result-card">
          <h3>${career.name}</h3>
          <p>Match score: ${career.percentage}%</p>
          <p>${career.reason}</p>
        </div>
      `,
        )
        .join("")}
      <p><small>These are guidance suggestions based on your selected
      answers, not a guaranteed career outcome.</small></p>
    `;
  });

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
